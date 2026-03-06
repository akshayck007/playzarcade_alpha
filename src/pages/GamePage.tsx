import { useState, useEffect } from "react";
import { useParams, Link } from "react-router-dom";
import { useAuth } from "../contexts/AuthContext";
import { Helmet } from "react-helmet-async";
import { Heart, Maximize2, Trophy, Info, Gamepad2, Share2, Loader2 } from "lucide-react";
import { motion, AnimatePresence } from "motion/react";
import { clsx, type ClassValue } from "clsx";
import { twMerge } from "tailwind-merge";

function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs));
}

interface Score {
  value: number;
  user: { username: string };
}

interface Game {
  id: string;
  title: string;
  slug: string;
  description: string;
  iframeUrl: string;
  category: string;
  tags: string[];
  scores: Score[];
  playCount: number;
  isLiked: boolean;
  _count: { likes: number };
  relatedGames: {
    id: string;
    title: string;
    slug: string;
    thumbnail: string;
    category: string;
  }[];
}

export function GamePage() {
  const { slug } = useParams();
  const { user } = useAuth();
  const [game, setGame] = useState<Game | null>(null);
  const [loading, setLoading] = useState(true);
  const [showLoginPrompt, setShowLoginPrompt] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [liking, setLiking] = useState(false);

  useEffect(() => {
    const handleMessage = async (event: MessageEvent) => {
      if (event.data?.type === 'SUBMIT_SCORE' && game) {
        if (!user) {
          setShowLoginPrompt(true);
          return;
        }

        setSubmitting(true);
        try {
          const res = await fetch("/api/submit-score", {
            method: "POST",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify({ gameId: game.id, value: event.data.score }),
          });
          if (res.ok) {
            // Refresh game data to show new score
            const updatedRes = await fetch(`/api/games/${slug}`);
            if (updatedRes.ok) setGame(await updatedRes.json());
          }
        } catch (error) {
          console.error("Failed to submit score", error);
        } finally {
          setSubmitting(false);
        }
      }
    };

    window.addEventListener('message', handleMessage);
    return () => window.removeEventListener('message', handleMessage);
  }, [game, user, slug]);

  useEffect(() => {
    const fetchGame = async () => {
      setLoading(true);
      try {
        const res = await fetch(`/api/games/${slug}`);
        if (res.ok) {
          const data = await res.json();
          setGame(data);
          fetch(`/api/games/${data.id}/play`, { method: "POST" });
        }
      } catch (error) {
        console.error("Failed to fetch game", error);
      } finally {
        setLoading(false);
      }
    };
    fetchGame();
  }, [slug]);

  const handleLike = async () => {
    if (!user) {
      setShowLoginPrompt(true);
      return;
    }
    if (!game || liking) return;

    setLiking(true);
    try {
      const method = game.isLiked ? "DELETE" : "POST";
      const res = await fetch(`/api/games/${game.id}/like`, { method });
      if (res.ok) {
        setGame({
          ...game,
          isLiked: !game.isLiked,
          _count: {
            likes: game._count.likes + (game.isLiked ? -1 : 1)
          }
        });
      }
    } catch (error) {
      console.error("Failed to toggle like", error);
    } finally {
      setLiking(false);
    }
  };

  const handleFullscreen = () => {
    const iframe = document.getElementById("game-iframe");
    if (iframe?.requestFullscreen) {
      iframe.requestFullscreen();
    }
  };

  if (loading) return <div className="h-[60vh] flex items-center justify-center text-slate-500 dark:text-slate-400">Loading...</div>;
  if (!game) return <div className="text-center py-20 text-slate-500 dark:text-slate-400">Game not found.</div>;

  return (
    <div className="space-y-8">
      <Helmet>
        <title>{game.title} - Play Online Free | PlayZ Arcade</title>
        <meta name="description" content={`Play ${game.title} online for free on PlayZ Arcade. ${game.description.substring(0, 150)}...`} />
        <meta name="keywords" content={`${game.title}, play ${game.title} online, free browser games, ${game.category} games, playz arcade`} />
        <link rel="canonical" href={window.location.href} />
        <script type="application/ld+json">
          {JSON.stringify({
            "@context": "https://schema.org",
            "@type": "VideoGame",
            "name": game.title,
            "description": game.description,
            "genre": game.category,
            "url": window.location.href,
            "image": game.relatedGames?.[0]?.thumbnail, // Fallback to a related thumbnail if needed, or better use game.thumbnail if available
            "author": {
              "@type": "Organization",
              "name": "PlayZ Arcade"
            }
          })}
        </script>
      </Helmet>

      <div className="flex flex-col lg:flex-row gap-8">
        {/* Main Game Area */}
        <div className="flex-1 space-y-6">
          <div className="flex items-center justify-between">
            <h1 className="text-3xl font-extrabold text-slate-900 dark:text-white tracking-tight">{game.title}</h1>
            <div className="flex items-center gap-2">
              <button 
                onClick={handleLike}
                disabled={liking}
                className={cn(
                  "flex items-center gap-2 px-4 py-2.5 rounded-xl font-bold transition-all",
                  game.isLiked 
                    ? "bg-rose-500 text-white shadow-lg shadow-rose-500/20" 
                    : "bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-400 hover:bg-rose-50 dark:hover:bg-rose-500/10 hover:text-rose-500"
                )}
              >
                {liking ? <Loader2 size={20} className="animate-spin" /> : <Heart size={20} fill={game.isLiked ? "currentColor" : "none"} />}
                <span>{game._count.likes}</span>
              </button>
              <button 
                onClick={handleFullscreen}
                className="p-2.5 rounded-xl bg-slate-100 dark:bg-slate-800 hover:bg-slate-200 dark:hover:bg-slate-700 text-slate-600 dark:text-slate-400 transition-colors"
                title="Fullscreen"
              >
                <Maximize2 size={20} />
              </button>
              <button className="p-2.5 rounded-xl bg-slate-100 dark:bg-slate-800 hover:bg-slate-200 dark:hover:bg-slate-700 text-slate-600 dark:text-slate-400 transition-colors">
                <Share2 size={20} />
              </button>
            </div>
          </div>

          {/* Iframe Container */}
          <div className="relative aspect-video bg-slate-900 rounded-3xl overflow-hidden shadow-2xl shadow-slate-200 dark:shadow-none border border-slate-200 dark:border-slate-700">
            <iframe
              id="game-iframe"
              src={game.iframeUrl}
              className="w-full h-full border-none"
              sandbox="allow-scripts allow-same-origin allow-pointer-lock allow-fullscreen allow-forms allow-popups"
              title={game.title}
            />
          </div>

            {/* Game Info */}
            <div className="bg-white dark:bg-slate-800/50 rounded-3xl p-8 border border-slate-100 dark:border-slate-700 shadow-sm space-y-6">
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-2 text-sky-600 dark:text-sky-400 font-bold uppercase tracking-widest text-xs">
                  <Info size={14} />
                  About the game
                </div>
                <div className="flex flex-wrap gap-2">
                  {game.tags.map((tag) => (
                    <span key={tag} className="px-2 py-1 rounded-lg bg-slate-100 dark:bg-slate-900 text-[10px] font-bold text-slate-500 dark:text-slate-400 uppercase tracking-tight">
                      #{tag}
                    </span>
                  ))}
                </div>
              </div>
              <p className="text-slate-600 dark:text-slate-400 leading-relaxed text-lg">
                {game.description}
              </p>
              
              <div className="pt-6 border-t border-slate-50 dark:border-slate-700/50">
                <h3 className="font-bold text-slate-800 dark:text-white mb-4">How to play</h3>
                <p className="text-slate-500 dark:text-slate-500">
                  Use your keyboard or mouse to interact with the game. Most games use arrow keys or WASD for movement.
                </p>
              </div>
            </div>

            {/* Related Games */}
            {game.relatedGames && game.relatedGames.length > 0 && (
              <div className="space-y-6">
                <div className="flex items-center gap-2">
                  <Gamepad2 className="text-sky-500" size={20} />
                  <h2 className="text-xl font-bold text-slate-900 dark:text-white tracking-tight uppercase">Related Games</h2>
                </div>
                <div className="grid grid-cols-2 md:grid-cols-3 gap-4">
                  {game.relatedGames.map((related) => (
                    <Link 
                      key={related.id} 
                      to={`/game/${related.slug}`}
                      className="group relative aspect-video rounded-2xl overflow-hidden border border-slate-200 dark:border-slate-700 bg-slate-100 dark:bg-slate-800 transition-all hover:scale-[1.02] hover:shadow-xl hover:shadow-sky-500/10"
                    >
                      <img 
                        src={related.thumbnail} 
                        alt={related.title}
                        className="w-full h-full object-cover transition-transform duration-500 group-hover:scale-110"
                        referrerPolicy="no-referrer"
                      />
                      <div className="absolute inset-0 bg-gradient-to-t from-slate-900/90 via-slate-900/20 to-transparent opacity-0 group-hover:opacity-100 transition-opacity duration-300 flex flex-col justify-end p-4">
                        <h3 className="text-white font-bold text-sm truncate">{related.title}</h3>
                        <p className="text-sky-400 text-[10px] font-bold uppercase">{related.category}</p>
                      </div>
                    </Link>
                  ))}
                </div>
              </div>
            )}
          </div>

        {/* Sidebar */}
        <aside className="w-full lg:w-80 space-y-6">
          {/* Score Submission Prompt */}
          {!user && (
            <motion.div 
              initial={{ opacity: 0, scale: 0.95 }}
              animate={{ opacity: 1, scale: 1 }}
              className="bg-sky-50 dark:bg-sky-500/10 rounded-3xl p-6 border border-sky-100 dark:border-sky-500/20"
            >
              <h3 className="font-bold text-sky-900 dark:text-sky-400 mb-2">Save your progress</h3>
              <p className="text-sm text-sky-700 dark:text-sky-500/80 mb-4">
                Sign in to save your score and appear on Global Scores.
              </p>
              <Link
                to="/login"
                className="block w-full py-3 bg-sky-500 hover:bg-sky-600 text-white text-center rounded-xl font-bold transition-all"
              >
                Sign In
              </Link>
            </motion.div>
          )}

          {/* Leaderboard */}
          <div className="bg-white dark:bg-slate-800/50 rounded-3xl p-6 border border-slate-100 dark:border-slate-700 shadow-sm">
            <div className="flex items-center gap-2 mb-6">
              <Trophy size={18} className="text-orange-500" />
              <h3 className="font-bold text-slate-800 dark:text-white">Global Scores</h3>
            </div>
            <div className="space-y-4">
              {game.scores.length > 0 ? (
                game.scores.map((score, i) => (
                  <div key={i} className="flex items-center justify-between">
                    <div className="flex items-center gap-3">
                      <span className="text-xs font-bold text-slate-300 dark:text-slate-600 w-4">{i + 1}</span>
                      <span className="text-sm font-medium text-slate-700 dark:text-slate-300">{score.user.username}</span>
                    </div>
                    <span className="text-sm font-bold text-sky-600 dark:text-sky-400">{score.value.toLocaleString()}</span>
                  </div>
                ))
              ) : (
                <p className="text-sm text-slate-400 dark:text-slate-500 text-center py-4 italic">No scores yet. Be the first!</p>
              )}
            </div>
          </div>

          {/* Ad Slot Placeholder */}
          <div className="aspect-[4/5] bg-slate-50 dark:bg-slate-900/50 rounded-3xl border border-dashed border-slate-200 dark:border-slate-700 flex items-center justify-center p-8 text-center">
            <span className="text-xs font-bold text-slate-300 dark:text-slate-600 uppercase tracking-widest">Advertisement</span>
          </div>
        </aside>
      </div>
    </div>
  );
}
