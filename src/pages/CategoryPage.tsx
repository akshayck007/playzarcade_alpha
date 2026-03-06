import { useState, useEffect } from "react";
import { useParams } from "react-router-dom";
import { GameCard } from "../components/GameCard";
import { Gamepad2, Sparkles, TrendingUp, Heart } from "lucide-react";

import { Game } from "../types";

export function CategoryPage() {
  const { slug } = useParams();
  const [games, setGames] = useState<Game[]>([]);
  const [loading, setLoading] = useState(true);
  const [sortBy, setSortBy] = useState("latest");

  useEffect(() => {
    const fetchGames = async () => {
      setLoading(true);
      try {
        const res = await fetch(`/api/categories/${slug}?sort=${sortBy}`);
        setGames(await res.json());
      } catch (error) {
        console.error(error);
      } finally {
        setLoading(false);
      }
    };
    fetchGames();
  }, [slug, sortBy]);

  return (
    <div className="space-y-12 py-8">
      <div className="flex flex-col md:flex-row items-center justify-between gap-8">
        <div className="flex items-center gap-6">
          <div className="w-20 h-20 bg-sky-500/10 dark:bg-sky-500/20 rounded-[32px] flex items-center justify-center text-sky-500 shadow-xl shadow-sky-500/10">
            <Gamepad2 size={40} />
          </div>
          <div className="space-y-1">
            <h1 className="text-4xl font-black text-slate-900 dark:text-white tracking-tight capitalize italic uppercase">
              {slug} Games
            </h1>
            <p className="text-slate-500 dark:text-slate-400 font-bold">
              Browse our collection of {slug} games. Play instantly.
            </p>
          </div>
        </div>

        <div className="flex items-center gap-2 bg-white dark:bg-slate-800 rounded-2xl p-1 border border-slate-200 dark:border-slate-700 shadow-sm">
          <button 
            onClick={() => setSortBy("latest")}
            className={`px-6 py-3 rounded-xl text-xs font-black uppercase tracking-tight transition-all flex items-center gap-2 ${sortBy === "latest" ? "bg-sky-500 text-white shadow-lg shadow-sky-500/20" : "text-slate-500 hover:text-slate-900 dark:hover:text-white"}`}
          >
            <Sparkles size={14} />
            Latest
          </button>
          <button 
            onClick={() => setSortBy("popular")}
            className={`px-6 py-3 rounded-xl text-xs font-black uppercase tracking-tight transition-all flex items-center gap-2 ${sortBy === "popular" ? "bg-sky-500 text-white shadow-lg shadow-sky-500/20" : "text-slate-500 hover:text-slate-900 dark:hover:text-white"}`}
          >
            <TrendingUp size={14} />
            Popular
          </button>
          <button 
            onClick={() => setSortBy("favorite")}
            className={`px-6 py-3 rounded-xl text-xs font-black uppercase tracking-tight transition-all flex items-center gap-2 ${sortBy === "favorite" ? "bg-sky-500 text-white shadow-lg shadow-sky-500/20" : "text-slate-500 hover:text-slate-900 dark:hover:text-white"}`}
          >
            <Heart size={14} />
            Favorite
          </button>
        </div>
      </div>

      {loading ? (
        <div className="h-[40vh] flex items-center justify-center">
          <div className="w-12 h-12 border-4 border-slate-200 dark:border-slate-800 border-t-sky-500 rounded-full animate-spin"></div>
        </div>
      ) : games.length > 0 ? (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-8">
          {games.map((game) => (
            <GameCard key={game.id} game={game} />
          ))}
        </div>
      ) : (
        <div className="bg-white dark:bg-slate-800/50 rounded-[40px] p-20 text-center border border-dashed border-slate-200 dark:border-slate-700">
          <Gamepad2 size={48} className="mx-auto text-slate-300 mb-4 opacity-20" />
          <p className="text-slate-400 dark:text-slate-500 font-black uppercase tracking-widest">No games found in this category yet.</p>
        </div>
      )}
    </div>
  );
}
