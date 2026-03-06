import { useState, useEffect } from "react";
import { Link } from "react-router-dom";
import { motion, AnimatePresence } from "motion/react";
import { Play, TrendingUp, Sparkles, Gamepad2, Zap, Globe, Joystick, Puzzle, Rocket, Activity, Brain, Coffee, Filter, ChevronDown, Heart, Eye } from "lucide-react";
import { Helmet } from "react-helmet-async";
import { GameCard } from "../components/GameCard";

import { Game } from "../types";

export function Home() {
  const [featuredGames, setFeaturedGames] = useState<Game[]>([]);
  const [trendingGames, setTrendingGames] = useState<Game[]>([]);
  const [loading, setLoading] = useState(true);
  const [currentFeatured, setCurrentFeatured] = useState(0);
  
  // All Games Grid State
  const [allGames, setAllGames] = useState<Game[]>([]);
  const [selectedCategory, setSelectedCategory] = useState("all");
  const [sortBy, setSortBy] = useState("latest");
  const [page, setPage] = useState(1);
  const [totalGames, setTotalGames] = useState(0);
  const [gridLoading, setGridLoading] = useState(false);

  useEffect(() => {
    const fetchData = async () => {
      try {
        const res = await fetch("/api/games/trending");
        const data = await res.json();
        console.log("Trending data received:", data);
        setFeaturedGames(data.featured || []);
        setTrendingGames(data.trending || []);
      } catch (error) {
        console.error("Failed to fetch games", error);
      } finally {
        setLoading(false);
      }
    };
    fetchData();
  }, []);

  useEffect(() => {
    const fetchAllGames = async () => {
      setGridLoading(true);
      try {
        const res = await fetch(`/api/games?category=${selectedCategory}&sort=${sortBy}&page=${page}&limit=12`);
        const data = await res.json();
        if (data && Array.isArray(data.games)) {
          setAllGames(data.games);
          setTotalGames(data.total || 0);
        } else if (Array.isArray(data)) {
          // Fallback if API returns flat array
          setAllGames(data);
          setTotalGames(data.length);
        } else {
          setAllGames([]);
          setTotalGames(0);
        }
      } catch (error) {
        console.error("Failed to fetch all games", error);
      } finally {
        setGridLoading(false);
      }
    };
    fetchAllGames();
  }, [selectedCategory, sortBy, page]);

  useEffect(() => {
    if (featuredGames.length > 1) {
      const timer = setInterval(() => {
        setCurrentFeatured((prev) => (prev + 1) % featuredGames.length);
      }, 5000);
      return () => clearInterval(timer);
    }
  }, [featuredGames]);

  if (loading) {
    return (
      <div className="flex items-center justify-center min-h-[60vh]">
        <div className="w-12 h-12 border-4 border-slate-200 dark:border-slate-800 border-t-sky-500 rounded-full animate-spin"></div>
      </div>
    );
  }

  const SectionHeader = ({ title, subtext, link, icon: Icon }: { title: string; subtext?: string; link?: string; icon?: any }) => (
    <div className="flex items-end justify-between mb-8">
      <div className="space-y-1">
        <div className="flex items-center gap-3">
          <div className="w-8 h-8 rounded-xl bg-sky-500/10 cyberpunk:bg-fuchsia-500/20 candy:bg-pink-500/20 flex items-center justify-center">
            {Icon && <Icon className="text-sky-500 cyberpunk:text-fuchsia-400 candy:text-pink-500" size={20} />}
          </div>
          <h2 className="text-2xl font-black text-slate-900 dark:text-white cyberpunk:text-fuchsia-100 candy:text-pink-900 tracking-tight uppercase italic">{title}</h2>
        </div>
        {subtext && <p className="text-sm text-slate-500 dark:text-slate-400 cyberpunk:text-fuchsia-400 candy:text-pink-400 font-bold ml-11">{subtext}</p>}
      </div>
      {link && (
        <Link to={link} className="px-5 py-2 rounded-2xl bg-white dark:bg-slate-800 cyberpunk:bg-fuchsia-900/30 candy:bg-white border border-slate-200 dark:border-slate-700 cyberpunk:border-fuchsia-500/30 candy:border-pink-200 text-xs font-black text-sky-500 cyberpunk:text-fuchsia-400 candy:text-pink-500 hover:bg-sky-500 cyberpunk:hover:bg-fuchsia-500 candy:hover:bg-pink-500 hover:text-white transition-all shadow-sm">
          BROWSE ALL
        </Link>
      )}
    </div>
  );

  const mainCategories = [
    { name: "All", id: "all", icon: Gamepad2, color: "text-slate-500", bg: "bg-slate-50" },
    { name: "Action", id: "action", icon: Zap, color: "text-orange-500", bg: "bg-orange-50" },
    { name: "Adventure", id: "adventure", icon: Globe, color: "text-emerald-500", bg: "bg-emerald-50" },
    { name: "Arcade", id: "arcade", icon: Joystick, color: "text-purple-500", bg: "bg-purple-50" },
    { name: "Puzzle", id: "puzzle", icon: Puzzle, color: "text-blue-500", bg: "bg-blue-50" },
    { name: "Racing", id: "racing", icon: Rocket, color: "text-red-500", bg: "bg-red-50" },
    { name: "Sports", id: "sports", icon: Activity, color: "text-green-500", bg: "bg-green-50" },
    { name: "Strategy", id: "strategy", icon: Brain, color: "text-indigo-500", bg: "bg-indigo-50" },
    { name: "Casual", id: "casual", icon: Coffee, color: "text-amber-500", bg: "bg-amber-50" },
  ];

  return (
    <div className="space-y-16 pb-24 relative overflow-hidden">
      <Helmet>
        <title>PlayZ Arcade | Play Best Free Online Games Instantly</title>
        <meta name="description" content="Discover thousands of free online games on PlayZ Arcade. Play action, puzzle, sports, and multiplayer games instantly in your browser with no downloads." />
        <link rel="canonical" href="https://playz-arcade.run.app/" />
      </Helmet>
      
      {/* Dynamic Background */}
      <div className="absolute inset-0 -z-10 pointer-events-none">
        <div className="absolute top-0 left-0 w-full h-full bg-slate-50 dark:bg-[#0a0a0f] cyberpunk:bg-[#1a0b2e] candy:bg-[#fff5f8]" />
        <div className="absolute top-0 left-0 w-full h-[800px] bg-gradient-to-b from-sky-500/10 via-transparent to-transparent dark:from-sky-500/5 cyberpunk:from-fuchsia-500/10 candy:from-pink-500/10" />
        
        {/* Animated Blobs */}
        <div className="absolute top-[-10%] left-[-10%] w-[40%] h-[40%] bg-sky-500/10 cyberpunk:bg-fuchsia-500/20 candy:bg-pink-500/20 blur-[120px] rounded-full animate-pulse" />
        <div className="absolute bottom-[20%] right-[-10%] w-[30%] h-[30%] bg-indigo-500/10 cyberpunk:bg-purple-500/20 candy:bg-blue-500/20 blur-[120px] rounded-full animate-pulse delay-700" />
        
        {/* Grid Pattern */}
        <div className="absolute inset-0 opacity-[0.03] dark:opacity-[0.05] cyberpunk:opacity-[0.1] candy:opacity-[0.05]" 
          style={{ backgroundImage: `radial-gradient(circle at 2px 2px, currentColor 1px, transparent 0)`, backgroundSize: '40px 40px' }} 
        />
      </div>

      {/* Trending Section - Custom Matrix Grid */}
      <section className="relative pt-2">
        <SectionHeader 
          title="Trending Now" 
          subtext="Most played games this week"
          icon={TrendingUp}
        />
        
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
          {/* Large Featured Carousel (2x2 on desktop) */}
          <div className="md:col-span-2 md:row-span-2 relative group rounded-3xl overflow-hidden shadow-2xl shadow-sky-500/10 border border-slate-200 dark:border-slate-700 cyberpunk:border-fuchsia-500/30 candy:border-pink-200 bg-slate-100 dark:bg-slate-800 cyberpunk:bg-fuchsia-950/30 candy:bg-white aspect-square md:aspect-auto">
            <AnimatePresence mode="wait">
              {featuredGames.length > 0 ? (
                <motion.div
                  key={featuredGames[currentFeatured].id}
                  initial={{ opacity: 0, x: 20 }}
                  animate={{ opacity: 1, x: 0 }}
                  exit={{ opacity: 0, x: -20 }}
                  className="absolute inset-0"
                >
                  <Link to={`/game/${featuredGames[currentFeatured].slug}`} className="block h-full relative">
                    <img 
                      src={featuredGames[currentFeatured].thumbnail} 
                      alt={featuredGames[currentFeatured].title}
                      className="w-full h-full object-cover transition-transform duration-700 group-hover:scale-110"
                      referrerPolicy="no-referrer"
                    />
                    <div className="absolute inset-0 bg-gradient-to-t from-slate-900 via-slate-900/40 to-transparent flex flex-col justify-end p-8">
                      <div className="flex items-center gap-2 mb-3">
                        <span className="px-3 py-1 rounded-full bg-sky-500 text-[10px] font-extrabold text-white uppercase tracking-widest">Featured</span>
                        <span className="px-3 py-1 rounded-full bg-white/10 backdrop-blur-md text-[10px] font-extrabold text-white uppercase tracking-widest">{featuredGames[currentFeatured].category}</span>
                      </div>
                      <h3 className="text-3xl md:text-4xl font-black text-white mb-2 tracking-tight leading-none">{featuredGames[currentFeatured].title}</h3>
                      <p className="text-slate-300 text-sm line-clamp-2 max-w-md mb-6">{featuredGames[currentFeatured].description}</p>
                      <div className="flex items-center gap-4">
                        <div className="flex items-center gap-2 px-6 py-3 bg-white text-slate-900 rounded-2xl font-black text-sm transition-all hover:bg-sky-500 hover:text-white group/btn">
                          <Play size={16} className="fill-current" />
                          PLAY NOW
                        </div>
                      </div>
                    </div>
                  </Link>
                </motion.div>
              ) : (
                <div className="absolute inset-0 flex items-center justify-center text-slate-400">
                  <Gamepad2 size={48} className="opacity-20" />
                </div>
              )}
            </AnimatePresence>
            
            {/* Carousel Dots */}
            {featuredGames.length > 1 && (
              <div className="absolute bottom-8 right-8 flex gap-2 z-10">
                {featuredGames.map((_, i) => (
                  <button
                    key={i}
                    onClick={() => setCurrentFeatured(i)}
                    className={`w-2 h-2 rounded-full transition-all ${i === currentFeatured ? "bg-sky-500 w-6" : "bg-white/30 hover:bg-white/50"}`}
                  />
                ))}
              </div>
            )}
          </div>
          
          {/* Trending Thumbnails */}
          {trendingGames.slice(0, 8).map((game) => (
            <div key={game.id} className="col-span-1">
              <GameCard game={game} />
            </div>
          ))}
        </div>
      </section>

      {/* All Games Section with Filters */}
      <section className="relative space-y-8">
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-6">
          <SectionHeader 
            title="Explore Games" 
            subtext="Find your next favorite game"
            icon={Sparkles}
          />
          
          <div className="flex items-center gap-4 self-end md:self-auto">
            <div className="flex items-center gap-2 bg-white dark:bg-slate-800 rounded-2xl p-1 border border-slate-200 dark:border-slate-700 shadow-sm">
              <button 
                onClick={() => setSortBy("latest")}
                className={`px-4 py-2 rounded-xl text-xs font-black uppercase tracking-tight transition-all ${sortBy === "latest" ? "bg-sky-500 text-white shadow-lg shadow-sky-500/20" : "text-slate-500 hover:text-slate-900 dark:hover:text-white"}`}
              >
                Latest
              </button>
              <button 
                onClick={() => setSortBy("popular")}
                className={`px-4 py-2 rounded-xl text-xs font-black uppercase tracking-tight transition-all ${sortBy === "popular" ? "bg-sky-500 text-white shadow-lg shadow-sky-500/20" : "text-slate-500 hover:text-slate-900 dark:hover:text-white"}`}
              >
                Popular
              </button>
              <button 
                onClick={() => setSortBy("favorite")}
                className={`px-4 py-2 rounded-xl text-xs font-black uppercase tracking-tight transition-all ${sortBy === "favorite" ? "bg-sky-500 text-white shadow-lg shadow-sky-500/20" : "text-slate-500 hover:text-slate-900 dark:hover:text-white"}`}
              >
                Favorite
              </button>
            </div>
          </div>
        </div>

        {/* Categories Bar */}
        <div className="flex items-center gap-3 overflow-x-auto pb-4 no-scrollbar">
          {mainCategories.map((cat) => (
            <button
              key={cat.id}
              onClick={() => {
                setSelectedCategory(cat.id);
                setPage(1);
              }}
              className={`flex-shrink-0 flex items-center gap-3 px-6 py-3 rounded-2xl border transition-all group shadow-sm ${
                selectedCategory === cat.id 
                ? "bg-sky-500 border-sky-500 text-white shadow-lg shadow-sky-500/20" 
                : "bg-white dark:bg-slate-800/50 border-slate-200 dark:border-slate-700 hover:border-sky-500 text-slate-700 dark:text-slate-200"
              }`}
            >
              <div className={`w-8 h-8 rounded-xl flex items-center justify-center transition-transform group-hover:scale-110 ${
                selectedCategory === cat.id ? "bg-white/20 text-white" : `${cat.bg} dark:bg-slate-700 ${cat.color}`
              }`}>
                <cat.icon size={16} />
              </div>
              <span className="text-sm font-black uppercase tracking-tight">{cat.name}</span>
            </button>
          ))}
        </div>

        {/* Games Grid */}
        <div className={`grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-8 transition-opacity duration-300 ${gridLoading ? "opacity-50" : "opacity-100"}`}>
          {allGames.map((game) => (
            <GameCard key={game.id} game={game} />
          ))}
        </div>

        {/* Empty State */}
        {!gridLoading && allGames.length === 0 && (
          <div className="bg-white dark:bg-slate-800/50 rounded-[40px] p-20 text-center border border-dashed border-slate-200 dark:border-slate-700">
            <Gamepad2 size={48} className="mx-auto text-slate-300 mb-4 opacity-20" />
            <p className="text-slate-400 dark:text-slate-500 font-black uppercase tracking-widest">No games found in this category</p>
          </div>
        )}

        {/* Pagination */}
        {totalGames > 12 && (
          <div className="flex justify-center gap-4 pt-8">
            <button 
              disabled={page === 1}
              onClick={() => setPage(p => p - 1)}
              className="px-6 py-3 rounded-2xl bg-white dark:bg-slate-800 border border-slate-200 dark:border-slate-700 font-black text-sm disabled:opacity-50 hover:border-sky-500 transition-all"
            >
              PREVIOUS
            </button>
            <button 
              disabled={page * 12 >= totalGames}
              onClick={() => setPage(p => p + 1)}
              className="px-6 py-3 rounded-2xl bg-white dark:bg-slate-800 border border-slate-200 dark:border-slate-700 font-black text-sm disabled:opacity-50 hover:border-sky-500 transition-all"
            >
              NEXT
            </button>
          </div>
        )}
      </section>
    </div>
  );
}
