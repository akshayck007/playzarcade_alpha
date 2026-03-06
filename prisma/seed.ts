import { PrismaClient } from "@prisma/client";

const prisma = new PrismaClient();

async function main() {
  // Seed Settings
  await prisma.settings.upsert({
    where: { id: "global" },
    update: {
      siteName: "PlayZ Arcade",
    },
    create: {
      id: "global",
      siteName: "PlayZ Arcade",
      defaultTheme: "dark",
    },
  });

  // Seed Default Sections
  const sections = [
    { name: "Trending Now", slug: "trending-now", order: 1 },
    { name: "New Releases", slug: "new-releases", order: 2 },
    { name: "Editor's Choice", slug: "editors-choice", order: 3 },
  ];

  for (const section of sections) {
    await prisma.section.upsert({
      where: { slug: section.slug },
      update: { name: section.name, order: section.order },
      create: { name: section.name, slug: section.slug, order: section.order },
    });
  }

  await prisma.game.upsert({
    where: { slug: "2048" },
    update: {},
    create: {
      title: "2048",
      slug: "2048",
      description: "A classic puzzle game where you slide numbered tiles on a grid to combine them and create a tile with the number 2048.",
      category: "puzzle",
      trending: true,
      thumbnail: "https://picsum.photos/seed/2048/800/600",
      iframeUrl: "/games/2048/index.html",
    },
  });
  console.log("Seeded database");
}

main()
  .catch((e) => {
    console.error(e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
