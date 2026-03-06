import express from "express";
import { createServer as createViteServer } from "vite";
import path from "path";
import { fileURLToPath } from "url";
import cookieSession from "cookie-session";
import bcrypt from "bcryptjs";
import { PrismaClient } from "@prisma/client";
import multer from "multer";
import AdmZip from "adm-zip";
import fs from "fs";
import csv from "csv-parser";
import { Readable } from "stream";
import fetch from "node-fetch";

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const prisma = new PrismaClient();
const app = express();
const PORT = 3000;

const isAdmin = async (req: any, res: any, next: any) => {
  if (!req.session?.userId) return res.status(401).json({ error: "Login required" });
  const user = await prisma.user.findUnique({ where: { id: req.session.userId } });
  if (!user?.isAdmin) return res.status(403).json({ error: "Unauthorized" });
  next();
};

app.use(express.json());
app.use(express.urlencoded({ extended: true }));
app.use(express.static(path.join(__dirname, "public")));

app.use(
  cookieSession({
    name: "session",
    keys: [process.env.SESSION_SECRET || "default-secret"],
    maxAge: 24 * 60 * 60 * 1000, // 24 hours
    secure: process.env.NODE_ENV === "production",
    sameSite: "lax",
  })
);

app.get("/ads.txt", async (req, res) => {
  const settings = await prisma.settings.findUnique({ where: { id: "global" } });
  const content = settings?.adsTxt || "gamepix.com, ZA727, DIRECT, f08c47fec0942fa0";
  res.header("Content-Type", "text/plain");
  res.send(content);
});

// --- Auth Routes ---

app.post("/api/auth/register", async (req, res) => {
  const { email, password, username } = req.body;
  try {
    const hashedPassword = await bcrypt.hash(password, 10);
    const user = await prisma.user.create({
      data: { email, password: hashedPassword, username },
    });
    req.session!.userId = user.id;
    res.json({ user: { id: user.id, email: user.email, username: user.username, isAdmin: user.isAdmin } });
  } catch (error: any) {
    res.status(400).json({ error: "User already exists or invalid data" });
  }
});

app.post("/api/auth/login", async (req, res) => {
  const { email, password } = req.body;
  const user = await prisma.user.findUnique({ where: { email } });
  if (user && (await bcrypt.compare(password, user.password))) {
    req.session!.userId = user.id;
    res.json({ user: { id: user.id, email: user.email, username: user.username, isAdmin: user.isAdmin } });
  } else {
    res.status(401).json({ error: "Invalid credentials" });
  }
});

app.post("/api/auth/logout", (req, res) => {
  req.session = null;
  res.json({ success: true });
});

app.get("/api/auth/me", async (req, res) => {
  if (!req.session?.userId) return res.json({ user: null });
  const user = await prisma.user.findUnique({
    where: { id: req.session.userId },
    select: { id: true, email: true, username: true, xp: true, isAdmin: true },
  });
  res.json({ user });
});

app.get("/api/users/me/likes", async (req, res) => {
  if (!req.session?.userId) return res.status(401).json({ error: "Login required" });
  const likes = await prisma.like.findMany({
    where: { userId: req.session.userId },
    include: { game: { include: { _count: { select: { likes: true } } } } },
    orderBy: { createdAt: "desc" }
  });
  res.json(likes.map(l => ({ ...l.game, isLiked: true })));
});

// --- Like & Play Routes ---

app.post("/api/games/:id/like", async (req, res) => {
  if (!req.session?.userId) return res.status(401).json({ error: "Login required" });
  try {
    await prisma.like.create({
      data: {
        userId: req.session.userId,
        gameId: req.params.id,
      },
    });
    res.json({ success: true });
  } catch (error) {
    res.status(400).json({ error: "Already liked or error" });
  }
});

app.delete("/api/games/:id/like", async (req, res) => {
  if (!req.session?.userId) return res.status(401).json({ error: "Login required" });
  try {
    await prisma.like.delete({
      where: {
        userId_gameId: {
          userId: req.session.userId,
          gameId: req.params.id,
        },
      },
    });
    res.json({ success: true });
  } catch (error) {
    res.status(400).json({ error: "Error unliking" });
  }
});

app.post("/api/games/:id/play", async (req, res) => {
  try {
    await prisma.game.update({
      where: { id: req.params.id },
      data: { playCount: { increment: 1 } },
    });
    res.json({ success: true });
  } catch (error) {
    res.status(400).json({ error: "Error updating play count" });
  }
});

// --- Game Routes ---

app.get("/api/admin/sync-now", async (req, res) => {
  try {
    const sid = "ZA727";
    const url = `https://feeds.gamepix.com/v2/json?sid=${sid}&pagination=96&page=1`;
    const response = await fetch(url, {
      headers: {
        'Accept': 'application/json',
        'User-Agent': 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/120.0.0.0 Safari/537.36'
      }
    });

    if (response.ok) {
      const data: any = await response.json();
      let items = [];
      if (Array.isArray(data)) {
        items = data;
      } else if (data && typeof data === 'object') {
        items = data.data || data.items || [];
      }

      let syncedCount = 0;
      for (const gp of items) {
        try {
          const slug = gp.namespace || gp.id || gp.slug || gp.namespace_id;
          if (!slug) continue;

          const title = gp.title || gp.name || "Untitled Game";
          const description = gp.description || gp.desc || "No description available.";
          const category = gp.category || gp.genre || "Casual";
          const thumbnail = gp.banner_image || gp.image || gp.thumbnailUrl || gp.thumbnail || "https://picsum.photos/seed/game/800/600";
          const iframeUrl = gp.url || gp.iframeUrl || gp.link || gp.game_url;

          if (!iframeUrl) continue;

          await prisma.game.upsert({
            where: { slug: String(slug) },
            update: {},
            create: {
              title: String(title),
              slug: String(slug),
              description: String(description),
              category: String(category),
              thumbnail: String(thumbnail),
              iframeUrl: String(iframeUrl),
              tags: [String(category).toLowerCase(), "gamepix"],
              trending: Math.random() > 0.8,
              playCount: Math.floor(Math.random() * 1000),
            },
          });
          syncedCount++;
        } catch (err) {
          console.error("Manual sync item error", err);
        }
      }
      res.json({ success: true, count: syncedCount, totalFetched: items.length });
    } else {
      const errorText = await response.text();
      res.status(500).json({ error: "Failed to fetch from GamePix", status: response.status, details: errorText.substring(0, 200) });
    }
  } catch (err: any) {
    res.status(500).json({ error: err.message });
  }
});

app.get("/api/admin/test-gamepix", isAdmin, async (req, res) => {
  const sid = "ZA727";
  const url = `https://feeds.gamepix.com/v2/json?sid=${sid}&pagination=12&page=1`;
  try {
    const response = await fetch(url, {
      headers: {
        'Accept': 'application/json',
        'User-Agent': 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/120.0.0.0 Safari/537.36'
      }
    });
    const data = await response.json();
    res.json({ 
      status: response.status, 
      isOk: response.ok,
      type: Array.isArray(data) ? "array" : typeof data,
      keys: data && typeof data === 'object' ? Object.keys(data) : null,
      sample: Array.isArray(data) ? data.slice(0, 1) : data 
    });
  } catch (err: any) {
    res.status(500).json({ error: err.message });
  }
});

app.get("/api/games/trending", async (req, res) => {
  const featured = await prisma.game.findMany({
    where: { isFeatured: true },
    orderBy: { createdAt: "desc" },
    include: { _count: { select: { likes: true } } },
    take: 5
  });

  // If no featured games, take top 5 by play count
  const finalFeatured = featured.length > 0 ? featured : await prisma.game.findMany({
    orderBy: { playCount: "desc" },
    include: { _count: { select: { likes: true } } },
    take: 5
  });

  const trending = await prisma.game.findMany({
    where: { trending: true },
    orderBy: [
      { playCount: "desc" },
      { createdAt: "desc" }
    ],
    include: { _count: { select: { likes: true } } },
    take: 12
  });

  // If not enough trending, fill with most played
  const finalTrending = trending.length >= 8 ? trending : await prisma.game.findMany({
    orderBy: { playCount: "desc" },
    include: { _count: { select: { likes: true } } },
    take: 12
  });

  // Fetch dynamic sections
  const sections = await prisma.section.findMany({
    where: { isActive: true },
    orderBy: { order: "asc" },
    include: {
      items: {
        orderBy: { order: "asc" },
        include: { 
          game: {
            include: { _count: { select: { likes: true } } }
          } 
        }
      }
    }
  });

  res.json({ featured: finalFeatured, trending: finalTrending, sections });
});

app.get("/api/games/:slug", async (req, res) => {
  const game = await prisma.game.findUnique({
    where: { slug: req.params.slug },
    include: {
      scores: {
        take: 10,
        orderBy: { value: "desc" },
        include: { user: { select: { username: true } } },
      },
      _count: { select: { likes: true } },
      likes: req.session?.userId ? { where: { userId: req.session.userId } } : false
    },
  });
  if (!game) return res.status(404).json({ error: "Game not found" });

  const isLiked = game.likes && game.likes.length > 0;

  // Fetch related games based on category or tags
  const relatedGames = await prisma.game.findMany({
    where: {
      OR: [
        { category: game.category },
        { tags: { hasSome: game.tags } }
      ],
      NOT: { id: game.id }
    },
    include: { _count: { select: { likes: true } } },
    take: 6
  });

  res.json({ ...game, isLiked, relatedGames });
});

app.get("/api/search", async (req, res) => {
  const { q } = req.query;
  if (!q || typeof q !== "string") return res.json([]);

  const games = await prisma.game.findMany({
    where: {
      OR: [
        { title: { contains: q, mode: "insensitive" } },
        { description: { contains: q, mode: "insensitive" } },
        { category: { contains: q, mode: "insensitive" } },
        { tags: { hasSome: [q.toLowerCase()] } }
      ]
    },
    include: { _count: { select: { likes: true } } },
    take: 20
  });
  res.json(games);
});

app.get("/api/games", async (req, res) => {
  const { category, sort, limit = "24", page = "1" } = req.query;
  console.log(`Fetching games: category=${category}, sort=${sort}, page=${page}`);
  
  const take = parseInt(limit as string);
  const skip = (parseInt(page as string) - 1) * take;

  const where: any = {};
  if (category && category !== "all") {
    where.category = { equals: category as string, mode: "insensitive" };
  }

  const orderBy: any = [];
  if (sort === "popular") {
    orderBy.push({ playCount: "desc" });
  } else if (sort === "favorite") {
    orderBy.push({ likes: { _count: "desc" } });
  } else {
    orderBy.push({ createdAt: "desc" });
  }

  const [games, total] = await Promise.all([
    prisma.game.findMany({
      where,
      orderBy,
      take,
      skip,
      include: { _count: { select: { likes: true } } }
    }),
    prisma.game.count({ where })
  ]);

  res.json({ games, total });
});

app.get("/api/categories/:category", async (req, res) => {
  const { category } = req.params;
  const { sort } = req.query;

  const orderBy: any = [];
  if (sort === "popular") {
    orderBy.push({ playCount: "desc" });
  } else if (sort === "favorite") {
    orderBy.push({ likes: { _count: "desc" } });
  } else {
    orderBy.push({ createdAt: "desc" });
  }

  const games = await prisma.game.findMany({
    where: {
      category: {
        equals: category,
        mode: "insensitive",
      },
    },
    orderBy,
    include: {
      _count: {
        select: { likes: true },
      },
    },
  });
  res.json(games);
});

// --- GamePix Proxy Route ---

app.get("/api/gamepix/games", async (req, res) => {
  const { category, page = "1", pagination = "24" } = req.query;
  const sid = "ZA727";
  
  let url = `https://feeds.gamepix.com/v2/json?sid=${sid}&pagination=${pagination}&page=${page}`;
  
  if (category && category !== "All") {
    // Convert "Battle Royale" to "battle-royale" for the API
    const formattedCategory = (category as string).toLowerCase().replace(/\s+/g, "-");
    url += `&category=${formattedCategory}`;
  }

  try {
    const response = await fetch(url);
    if (!response.ok) throw new Error("GamePix API error");
    const data = await response.json();
    res.json(data);
  } catch (error) {
    console.error("GamePix fetch error:", error);
    res.status(500).json({ error: "Failed to fetch games from GamePix" });
  }
});

// --- Score Routes ---

app.post("/api/submit-score", async (req, res) => {
  if (!req.session?.userId) return res.status(401).json({ error: "Login required" });
  const { gameId, value } = req.body;
  
  try {
    const score = await prisma.score.create({
      data: {
        value: parseInt(value),
        userId: req.session.userId,
        gameId,
      },
    });
    
    // Update XP
    await prisma.user.update({
      where: { id: req.session.userId },
      data: { xp: { increment: 10 } },
    });
    
    res.json(score);
  } catch (error) {
    res.status(400).json({ error: "Failed to submit score" });
  }
});

app.get("/api/global-scores", async (req, res) => {
  const scores = await prisma.score.findMany({
    take: 50,
    orderBy: { value: "desc" },
    include: {
      user: { select: { username: true } },
      game: { select: { title: true, slug: true } },
    },
  });
  res.json(scores);
});

// --- Settings Routes ---

app.get("/api/settings", async (req, res) => {
  const settings = await prisma.settings.findUnique({ where: { id: "global" } });
  res.json(settings || { siteName: "PlayZ Arcade", defaultTheme: "dark" });
});

// --- Admin Routes ---

const storage = multer.diskStorage({
  destination: (req, file, cb) => {
    const dir = path.join(__dirname, "public/temp");
    if (!fs.existsSync(dir)) fs.mkdirSync(dir, { recursive: true });
    cb(null, dir);
  },
  filename: (req, file, cb) => {
    cb(null, Date.now() + "-" + file.originalname);
  },
});

const upload = multer({ storage });

app.post("/api/admin/assets", isAdmin, upload.fields([
  { name: "thumbnail", maxCount: 1 },
  { name: "previewVideo", maxCount: 1 }
]), async (req, res) => {
  const { slug } = req.body;
  const files = req.files as { [fieldname: string]: Express.Multer.File[] };
  const response: { thumbnail?: string; previewVideo?: string } = {};

  try {
    if (files.thumbnail) {
      const oldPath = files.thumbnail[0].path;
      const filename = `${slug || Date.now()}-thumb${path.extname(oldPath)}`;
      const newPath = path.join(__dirname, "public/thumbnails", filename);
      if (!fs.existsSync(path.dirname(newPath))) fs.mkdirSync(path.dirname(newPath), { recursive: true });
      fs.renameSync(oldPath, newPath);
      response.thumbnail = `/thumbnails/${filename}`;
    }

    if (files.previewVideo) {
      const oldPath = files.previewVideo[0].path;
      const filename = `${slug || Date.now()}-preview${path.extname(oldPath)}`;
      const newPath = path.join(__dirname, "public/previews", filename);
      if (!fs.existsSync(path.dirname(newPath))) fs.mkdirSync(path.dirname(newPath), { recursive: true });
      fs.renameSync(oldPath, newPath);
      response.previewVideo = `/previews/${filename}`;
    }

    res.json(response);
  } catch (error) {
    console.error(error);
    res.status(500).json({ error: "Failed to upload assets" });
  }
});

app.post("/api/admin/upload-game", isAdmin, upload.fields([
  { name: "gameZip", maxCount: 1 },
  { name: "thumbnail", maxCount: 1 },
  { name: "previewVideo", maxCount: 1 }
]), async (req, res) => {
  const { title, slug, description, category, tags, trending, isFeatured, uploadType, externalIframeUrl } = req.body;
  const files = req.files as { [fieldname: string]: Express.Multer.File[] };
  
  try {
    let finalIframeUrl = "";
    const parsedTags = tags ? tags.split(",").map((t: string) => t.trim().toLowerCase()) : [];

    if (uploadType === "iframe") {
      finalIframeUrl = externalIframeUrl;
    } else if (files.gameZip) {
      // Extract Game ZIP
      const zipPath = files.gameZip[0].path;
      const extractPath = path.join(__dirname, "public/games", slug);
      const zip = new AdmZip(zipPath);
      zip.extractAllTo(extractPath, true);
      fs.unlinkSync(zipPath);
      finalIframeUrl = `/games/${slug}/index.html`;
    }

    // Move Thumbnail
    let thumbnailPath = req.body.thumbnailUrl || "";
    if (files.thumbnail) {
      const oldPath = files.thumbnail[0].path;
      const newPath = path.join(__dirname, "public/thumbnails", `${slug}${path.extname(oldPath)}`);
      if (!fs.existsSync(path.dirname(newPath))) fs.mkdirSync(path.dirname(newPath), { recursive: true });
      fs.renameSync(oldPath, newPath);
      thumbnailPath = `/thumbnails/${slug}${path.extname(oldPath)}`;
    }

    // Move Video
    let videoPath = req.body.previewVideoUrl || "";
    if (files.previewVideo) {
      const oldPath = files.previewVideo[0].path;
      const newPath = path.join(__dirname, "public/previews", `${slug}${path.extname(oldPath)}`);
      if (!fs.existsSync(path.dirname(newPath))) fs.mkdirSync(path.dirname(newPath), { recursive: true });
      fs.renameSync(oldPath, newPath);
      videoPath = `/previews/${slug}${path.extname(oldPath)}`;
    }

    const game = await prisma.game.create({
      data: {
        title,
        slug,
        description,
        category,
        trending: trending === "true" || trending === true,
        isFeatured: isFeatured === "true" || isFeatured === true,
        thumbnail: thumbnailPath,
        previewVideo: videoPath,
        iframeUrl: finalIframeUrl,
        tags: parsedTags,
      },
    });

    res.json(game);
  } catch (error) {
    console.error(error);
    res.status(500).json({ error: "Failed to upload game" });
  }
});

app.post("/api/admin/bulk-upload", isAdmin, upload.single("csvFile"), async (req, res) => {
  if (!req.file) return res.status(400).json({ error: "CSV file required" });

  const results: any[] = [];
  const csvContent = fs.readFileSync(req.file.path, "utf-8");
  fs.unlinkSync(req.file.path); // Clean up temp file

  const stream = Readable.from(csvContent);

  stream
    .pipe(csv())
    .on("data", (data) => results.push(data))
    .on("end", async () => {
      try {
        const games = await Promise.all(
          results.map((row) => {
            const tags = row.tags ? row.tags.split(",").map((t: string) => t.trim().toLowerCase()) : [];
            const slug = row.slug || row.title.toLowerCase().replace(/[^a-z0-9]+/g, "-");
            return prisma.game.upsert({
              where: { slug },
              update: {
                title: row.title,
                description: row.description,
                category: row.category,
                thumbnail: row.thumbnail,
                previewVideo: row.previewVideo,
                iframeUrl: row.iframeUrl,
                tags,
                trending: row.trending === "true",
                isFeatured: row.isFeatured === "true",
              },
              create: {
                title: row.title,
                slug,
                description: row.description,
                category: row.category,
                thumbnail: row.thumbnail,
                previewVideo: row.previewVideo,
                iframeUrl: row.iframeUrl,
                tags,
                trending: row.trending === "true",
                isFeatured: row.isFeatured === "true",
              },
            });
          })
        );
        res.json({ success: true, count: games.length });
      } catch (error: any) {
        console.error(error);
        res.status(500).json({ error: error.message });
      }
    });
});

// --- Advanced Admin Management ---

app.get("/api/admin/games", isAdmin, async (req, res) => {
  const games = await prisma.game.findMany({ orderBy: { createdAt: "desc" } });
  res.json(games);
});

app.put("/api/admin/games/:id", isAdmin, async (req, res) => {
  const data = req.body;
  
  // Sanitize data for Prisma update
  const { id, createdAt, updatedAt, scores, ...updateData } = data as any;

  const game = await prisma.game.update({
    where: { id: req.params.id },
    data: {
      ...updateData,
      tags: typeof updateData.tags === "string" ? updateData.tags.split(",").map((t: string) => t.trim().toLowerCase()) : updateData.tags,
      trending: updateData.trending === "true" || updateData.trending === true,
      isFeatured: updateData.isFeatured === "true" || updateData.isFeatured === true,
    }
  });
  res.json(game);
});

app.delete("/api/admin/games/:id", isAdmin, async (req, res) => {
  await prisma.game.delete({ where: { id: req.params.id } });
  res.json({ success: true });
});

app.get("/api/admin/sections", isAdmin, async (req, res) => {
  const sections = await prisma.section.findMany({
    orderBy: { order: "asc" },
    include: { items: { include: { game: true }, orderBy: { order: "asc" } } }
  });
  res.json(sections);
});

app.post("/api/admin/sections", isAdmin, async (req, res) => {
  const { name, slug, order, isActive } = req.body;
  
  const section = await prisma.section.create({
    data: { name, slug, order: parseInt(order), isActive: isActive === true || isActive === "true" }
  });
  res.json(section);
});

app.put("/api/admin/sections/:id", isAdmin, async (req, res) => {
  const data = req.body;
  
  const section = await prisma.section.update({
    where: { id: req.params.id },
    data: {
      ...data,
      order: data.order !== undefined ? parseInt(data.order) : undefined,
      isActive: data.isActive !== undefined ? (data.isActive === true || data.isActive === "true") : undefined
    }
  });
  res.json(section);
});

app.delete("/api/admin/sections/:id", isAdmin, async (req, res) => {
  await prisma.section.delete({ where: { id: req.params.id } });
  res.json({ success: true });
});

app.post("/api/admin/sections/:id/items", isAdmin, async (req, res) => {
  const { gameId, order } = req.body;
  
  const item = await prisma.sectionItem.upsert({
    where: { sectionId_gameId: { sectionId: req.params.id, gameId } },
    update: { order: parseInt(order) },
    create: { sectionId: req.params.id, gameId, order: parseInt(order) }
  });
  res.json(item);
});

app.delete("/api/admin/sections/:id/items/:gameId", isAdmin, async (req, res) => {
  await prisma.sectionItem.delete({
    where: { sectionId_gameId: { sectionId: req.params.id, gameId: req.params.gameId } }
  });
  res.json({ success: true });
});

app.put("/api/admin/settings", isAdmin, async (req, res) => {
  const { siteName, defaultTheme, adsTxt } = req.body;
  
  const settings = await prisma.settings.upsert({
    where: { id: "global" },
    update: { siteName, defaultTheme, adsTxt },
    create: { id: "global", siteName, defaultTheme, adsTxt }
  });
  res.json(settings);
});

// --- Admin Stats & User Management ---

app.get("/api/admin/stats", isAdmin, async (req, res) => {
  const totalGames = await prisma.game.count();
  const totalUsers = await prisma.user.count();
  const totalLikes = await prisma.like.count();
  const totalScores = await prisma.score.count();
  
  const topGames = await prisma.game.findMany({
    take: 5,
    orderBy: { playCount: "desc" },
    select: { title: true, playCount: true, _count: { select: { likes: true } } }
  });

  res.json({ totalGames, totalUsers, totalLikes, totalScores, topGames });
});

app.get("/api/admin/users", isAdmin, async (req, res) => {
  const users = await prisma.user.findMany({
    orderBy: { createdAt: "desc" },
    select: { id: true, email: true, username: true, xp: true, isAdmin: true, createdAt: true }
  });
  res.json(users);
});

app.post("/api/admin/users/:id/toggle-admin", isAdmin, async (req, res) => {
  const user = await prisma.user.findUnique({ where: { id: req.params.id } });
  if (!user) return res.status(404).json({ error: "User not found" });
  
  const updatedUser = await prisma.user.update({
    where: { id: req.params.id },
    data: { isAdmin: !user.isAdmin }
  });
  res.json(updatedUser);
});

app.get("/api/admin/scores", isAdmin, async (req, res) => {
  const scores = await prisma.score.findMany({
    orderBy: { createdAt: "desc" },
    include: {
      user: { select: { username: true, email: true } },
      game: { select: { title: true } }
    }
  });
  res.json(scores);
});

app.delete("/api/admin/scores/:id", isAdmin, async (req, res) => {
  await prisma.score.delete({ where: { id: req.params.id } });
  res.json({ success: true });
});

// --- GamePix Sync Route ---

app.post("/api/admin/sync-gamepix", isAdmin, async (req, res) => {
  const sid = "ZA727";
  const { category = "All", count = 50 } = req.body;
  
  let url = `https://feeds.gamepix.com/v2/json?sid=${sid}&pagination=${count}&page=1`;
  if (category !== "All") {
    const formattedCategory = (category as string).toLowerCase().replace(/\s+/g, "-");
    url += `&category=${formattedCategory}`;
  }

  try {
    const response = await fetch(url);
    if (!response.ok) throw new Error("GamePix API error");
    const data = await response.json();
    
    const games = data.items || [];
    const syncedGames = [];

    for (const gp of games) {
      const game = await prisma.game.upsert({
        where: { slug: gp.namespace },
        update: {
          title: gp.title,
          description: gp.description,
          category: gp.category,
          thumbnail: gp.banner_image || gp.image,
          iframeUrl: gp.url,
          tags: [gp.category, "gamepix"],
        },
        create: {
          title: gp.title,
          slug: gp.namespace,
          description: gp.description,
          category: gp.category,
          thumbnail: gp.banner_image || gp.image,
          iframeUrl: gp.url,
          tags: [gp.category, "gamepix"],
        },
      });
      syncedGames.push(game);
    }

    res.json({ success: true, count: syncedGames.length });
  } catch (error) {
    console.error("GamePix sync error:", error);
    res.status(500).json({ error: "Failed to sync games from GamePix" });
  }
});

// --- Vite Middleware ---

async function startServer() {
  // Sync some GamePix games on startup if DB is empty
  try {
    const gameCount = await prisma.game.count();
    console.log(`[SYNC] Current game count in DB: ${gameCount}`);
    
    if (gameCount < 50) { // Lowered threshold to trigger more easily if needed
      console.log("[SYNC] DB has fewer than 50 games, syncing initial GamePix games...");
      const sid = "ZA727";
      const url = `https://feeds.gamepix.com/v2/json?sid=${sid}&pagination=96&page=1`;
      console.log(`[SYNC] Fetching from: ${url}`);
      
      const response = await fetch(url, {
        headers: {
          'Accept': 'application/json',
          'User-Agent': 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/120.0.0.0 Safari/537.36'
        }
      });

      if (response.ok) {
        const data: any = await response.json();
        // GamePix response can be a flat array or { data: [...] } or { items: [...] }
        let items = [];
        if (Array.isArray(data)) {
          items = data;
        } else if (data && typeof data === 'object') {
          items = data.data || data.items || [];
        }

        console.log(`[SYNC] Fetched ${items.length} games from GamePix.`);
        
        if (items.length === 0) {
          console.warn("[SYNC] No games found in GamePix response. Response keys:", Object.keys(data || {}));
        }

        let syncedCount = 0;
        for (const gp of items) {
          try {
            // GamePix fields can vary
            const slug = gp.namespace || gp.id || gp.slug || gp.namespace_id;
            if (!slug) continue;

            const title = gp.title || gp.name || "Untitled Game";
            const description = gp.description || gp.desc || "No description available.";
            const category = gp.category || gp.genre || "Casual";
            const thumbnail = gp.banner_image || gp.image || gp.thumbnailUrl || gp.thumbnail || "https://picsum.photos/seed/game/800/600";
            const iframeUrl = gp.url || gp.iframeUrl || gp.link || gp.game_url;

            if (!iframeUrl) continue;

            await prisma.game.upsert({
              where: { slug: String(slug) },
              update: {},
              create: {
                title: String(title),
                slug: String(slug),
                description: String(description),
                category: String(category),
                thumbnail: String(thumbnail),
                iframeUrl: String(iframeUrl),
                tags: [String(category).toLowerCase(), "gamepix"],
                trending: Math.random() > 0.8,
                playCount: Math.floor(Math.random() * 1000),
              },
            });
            syncedCount++;
          } catch (upsertErr) {
            console.error(`[SYNC] Failed to upsert game: ${gp.title}`, upsertErr);
          }
        }
        console.log(`[SYNC] Initial sync complete. Successfully synced ${syncedCount} games.`);
      } else {
        const errorText = await response.text();
        console.error(`[SYNC] GamePix feed returned status: ${response.status}. Body: ${errorText.substring(0, 200)}`);
      }
    }
  } catch (err) {
    console.error("[SYNC] Startup sync failed with error:", err);
  }

  if (process.env.NODE_ENV !== "production") {
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: "spa",
    });
    app.use(vite.middlewares);
  } else {
    app.use(express.static(path.join(__dirname, "dist")));
    app.get("*", (req, res) => {
      res.sendFile(path.join(__dirname, "dist/index.html"));
    });
  }

  app.listen(PORT, "0.0.0.0", () => {
    console.log(`Server running on http://localhost:${PORT}`);
  });
}

startServer();
