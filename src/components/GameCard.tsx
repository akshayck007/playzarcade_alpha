import React, { useState, useRef } from "react";
import { Link, useNavigate } from "react-router-dom";
import { motion, AnimatePresence } from "motion/react";
import { Play, Heart, Loader2 } from "lucide-react";
import { clsx, type ClassValue } from "clsx";
import { twMerge } from "tailwind-merge";
import { useAuth } from "../contexts/AuthContext";
import { Game } from "../types";

function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs));
}

export const GameCard: React.FC<{ game: Game; size?: "small" | "medium" | "large" }> = ({ game: initialGame, size = "small" }) => {
  const [game, setGame] = useState(initialGame);
  const [isHovered, setIsHovered] = useState(false);
  const [liking, setLiking] = useState(false);
  const videoRef = useRef<HTMLVideoElement>(null);
  const { user } = useAuth();
  const navigate = useNavigate();

  const handleLike = async (e: React.MouseEvent) => {
    e.preventDefault();
    e.stopPropagation();
    
    if (!user) {
      navigate("/login");
      return;
    }
    if (liking) return;

    setLiking(true);
    try {
      const method = game.isLiked ? "DELETE" : "POST";
      const res = await fetch(`/api/games/${game.id}/like`, { method });
      if (res.ok) {
        setGame({
          ...game,
          isLiked: !game.isLiked,
          _count: {
            likes: (game._count?.likes || 0) + (game.isLiked ? -1 : 1)
          }
        });
      }
    } catch (error) {
      console.error("Failed to toggle like", error);
    } finally {
      setLiking(false);
    }
  };

  const sizeClasses = {
    small: "aspect-[4/3]",
    medium: "aspect-[4/5] md:aspect-square",
    large: "aspect-square md:aspect-[16/10]"
  };

  return (
    <Link
      to={`/game/${game.slug}`}
      className={cn(
        "group relative block h-full",
      )}
      onMouseEnter={() => setIsHovered(true)}
      onMouseLeave={() => setIsHovered(false)}
    >
      <motion.div
        whileHover={{ 
          scale: 1.03,
          y: -5
        }}
        transition={{ type: "spring", stiffness: 300, damping: 20 }}
        className={cn(
          "relative rounded-[24px] overflow-hidden bg-white dark:bg-slate-800 cyberpunk:bg-fuchsia-950/40 candy:bg-white shadow-lg group-hover:shadow-sky-500/40 cyberpunk:group-hover:shadow-fuchsia-500/40 candy:group-hover:shadow-pink-400/40 transition-all border-2 border-slate-200 dark:border-slate-700/50 cyberpunk:border-fuchsia-500/30 candy:border-pink-100 group-hover:border-sky-500/50 cyberpunk:group-hover:border-fuchsia-400 candy:group-hover:border-pink-400 h-full",
          sizeClasses[size]
        )}
      >
        {/* Glow on Hover */}
        <div className="absolute inset-0 z-10 opacity-0 group-hover:opacity-100 transition-opacity duration-300 pointer-events-none bg-gradient-to-br from-sky-500/10 to-transparent cyberpunk:from-fuchsia-500/20 candy:from-pink-500/20" />

        {/* Thumbnail */}
        <img
          src={game.thumbnail || `https://picsum.photos/seed/${game.slug}/800/600`}
          alt={game.title}
          className={cn(
            "w-full h-full object-cover transition-all duration-300 group-hover:brightness-110",
            isHovered && game.previewVideo ? "opacity-0" : "opacity-100"
          )}
          referrerPolicy="no-referrer"
          loading="lazy"
        />

        {/* Video Preview */}
        <AnimatePresence>
          {isHovered && (
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              transition={{ duration: 0.3 }}
              className="absolute inset-0 hidden md:block z-0"
            >
              <video
                ref={videoRef}
                src={game.previewVideo || `/previews/${game.slug}.mp4`}
                autoPlay
                muted
                loop
                playsInline
                preload="none"
                className="w-full h-full object-cover"
                onLoadedData={() => {
                  if (videoRef.current) videoRef.current.play();
                }}
              />
            </motion.div>
          )}
        </AnimatePresence>

        {/* Overlay */}
        <div className="absolute inset-0 bg-gradient-to-t from-slate-900/80 via-transparent to-transparent opacity-0 group-hover:opacity-100 transition-opacity flex items-end p-4 z-20">
          <div className="w-full flex items-center justify-between">
            <span className={cn("text-white font-bold truncate pr-2", size === "large" ? "text-xl" : "text-sm")}>
              {game.title}
            </span>
            <div className="flex-shrink-0 w-8 h-8 bg-sky-500 cyberpunk:bg-fuchsia-500 candy:bg-pink-500 rounded-xl flex items-center justify-center text-white shadow-lg">
              <Play size={14} fill="currentColor" />
            </div>
          </div>
        </div>
      </motion.div>
      
      {/* Supportive Typography */}
      <div className="mt-2 px-1 flex justify-between items-center">
        <div className="flex-1 min-w-0">
          <h3 className={cn("font-bold text-slate-700 dark:text-slate-300 cyberpunk:text-fuchsia-200 candy:text-pink-700 group-hover:text-sky-400 cyberpunk:group-hover:text-fuchsia-400 candy:group-hover:text-pink-500 transition-colors truncate", size === "large" ? "text-lg" : "text-xs")}>
            {game.title}
          </h3>
          <div className="flex items-center gap-2 mt-0.5">
            <span className="text-[10px] font-bold text-slate-500 dark:text-slate-400 cyberpunk:text-fuchsia-500 candy:text-pink-400 uppercase tracking-wider">
              {game.category}
            </span>
            <span className="text-[10px] text-slate-300 dark:text-slate-600">•</span>
            <span className="text-[10px] font-bold text-slate-400 dark:text-slate-500 flex items-center gap-1">
              <Play size={8} fill="currentColor" /> {game.playCount || 0}
            </span>
          </div>
        </div>
        <button 
          onClick={handleLike}
          disabled={liking}
          className="flex items-center gap-1 text-slate-400 dark:text-slate-500 group-hover:text-rose-500 transition-colors z-30"
        >
          {liking ? <Loader2 size={12} className="animate-spin" /> : <Heart size={12} className={game.isLiked ? "fill-rose-500 text-rose-500" : ""} />}
          <span className="text-[10px] font-bold">{game._count?.likes || 0}</span>
        </button>
      </div>
    </Link>
  );
};
