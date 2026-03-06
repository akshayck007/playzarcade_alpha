import { Link, useNavigate } from "react-router-dom";
import { useAuth } from "../contexts/AuthContext";
import { Gamepad2, Trophy, User, LogIn, Menu, X, Sun, Moon, ChevronDown, Rocket, Target, Puzzle, Sword, Joystick, Layout, Brain, Coffee, Users, Search, Activity, Globe, Loader2, Palette, Zap, Heart, Settings } from "lucide-react";
import { useState, useEffect, useRef } from "react";
import { motion, AnimatePresence } from "motion/react";

export function Navbar({ theme, toggleTheme }: { theme: string; toggleTheme: (t: string) => void }) {
  const { user } = useAuth();
  const navigate = useNavigate();
  const [isOpen, setIsOpen] = useState(false);
  const [isMegaMenuOpen, setIsMegaMenuOpen] = useState(false);
  const [isThemeMenuOpen, setIsThemeMenuOpen] = useState(false);
  const [searchQuery, setSearchQuery] = useState("");
  const [searchResults, setSearchResults] = useState<any[]>([]);
  const [isSearching, setIsSearching] = useState(false);
  const [showResults, setShowResults] = useState(false);
  const [siteName, setSiteName] = useState("PlayZ Arcade");
  const searchRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const fetchSettings = async () => {
      try {
        const res = await fetch("/api/settings");
        if (res.ok) {
          const data = await res.json();
          if (data.siteName) setSiteName(data.siteName);
        }
      } catch (err) {
        console.error("Failed to fetch settings", err);
      }
    };
    fetchSettings();
  }, []);

  useEffect(() => {
    const handleClickOutside = (event: MouseEvent) => {
      if (searchRef.current && !searchRef.current.contains(event.target as Node)) {
        setShowResults(false);
      }
    };
    document.addEventListener("mousedown", handleClickOutside);
    return () => document.removeEventListener("mousedown", handleClickOutside);
  }, []);

  useEffect(() => {
    const delayDebounceFn = setTimeout(async () => {
      if (searchQuery.length > 1) {
        setIsSearching(true);
        try {
          const res = await fetch(`/api/search?q=${encodeURIComponent(searchQuery)}`);
          if (res.ok) {
            const data = await res.json();
            setSearchResults(data);
            setShowResults(true);
          }
        } catch (error) {
          console.error("Search failed", error);
        } finally {
          setIsSearching(false);
        }
      } else {
        setSearchResults([]);
        setShowResults(false);
      }
    }, 300);

    return () => clearTimeout(delayDebounceFn);
  }, [searchQuery]);

  const mainCategories = [
    { name: "Action", path: "/category/action", icon: Zap, color: "text-orange-500", bg: "bg-orange-50" },
    { name: "Adventure", path: "/category/adventure", icon: Globe, color: "text-emerald-500", bg: "bg-emerald-50" },
    { name: "Arcade", path: "/category/arcade", icon: Joystick, color: "text-purple-500", bg: "bg-purple-50" },
    { name: "Puzzle", path: "/category/puzzle", icon: Puzzle, color: "text-blue-500", bg: "bg-blue-50" },
    { name: "Racing", path: "/category/racing", icon: Rocket, color: "text-red-500", bg: "bg-red-50" },
    { name: "Sports", path: "/category/sports", icon: Activity, color: "text-green-500", bg: "bg-green-50" },
    { name: "Strategy", path: "/category/strategy", icon: Brain, color: "text-indigo-500", bg: "bg-indigo-50" },
    { name: "Casual", path: "/category/casual", icon: Coffee, color: "text-amber-500", bg: "bg-amber-50" },
  ];

  const moreCategories = [
    "2048", "Airplane", "Animal", "Anime", "Archery", "Baby", "Ball", "Barbie", "Baseball", "Basketball", 
    "Battle", "Bike", "Block", "Board", "Bowling", "Boxing", "Building", "Car", "Card", "Cats", 
    "Checkers", "Chess", "Christmas", "Clicker", "Cooking", "Cricket", "Dinosaur", "Drawing", "Dress Up", 
    "Driving", "Educational", "Escape", "Family", "Farming", "Fashion", "Fighting", "Fishing", "Flight", 
    "Golf", "Gun", "Halloween", "Horror", "Horse", "Hunting", "Idle", "Io", "Jewel", "Jumping", 
    "Kids", "Mahjong", "Makeup", "Management", "Mario", "Match 3", "Math", "Memory", "Minecraft", 
    "Mining", "Multiplayer", "Music", "Ninja", "Parking", "Parkour", "Piano", "Pirates", "Pixel", 
    "Police", "Pool", "Princess", "Retro", "Robots", "Runner", "Scary", "Sharks", "Shooter", 
    "Simulation", "Skateboard", "Skill", "Snake", "Sniper", "Soccer", "Solitaire", "Stickman", 
    "Survival", "Sword", "Tanks", "Trivia", "Truck", "War", "Word", "Zombie"
  ];

  return (
    <nav className="bg-white/80 dark:bg-[#0a0a0f]/80 cyberpunk:bg-[#1a0b2e]/80 candy:bg-[#fff5f8]/80 backdrop-blur-xl sticky top-0 z-50 border-b border-slate-200 dark:border-slate-800/50 cyberpunk:border-fuchsia-500/20 candy:border-pink-200 transition-colors duration-300">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex justify-between h-16 items-center gap-4">
          {/* Left: Logo */}
          <div className="flex-shrink-0 flex items-center">
            <Link to="/" className="flex items-center gap-3 group logo-hover">
              <div className="w-10 h-10 bg-sky-500 cyberpunk:bg-fuchsia-600 candy:bg-pink-500 rounded-2xl flex items-center justify-center text-white shadow-lg shadow-sky-500/20 cyberpunk:shadow-fuchsia-500/20 candy:shadow-pink-500/20 transition-transform duration-300">
                <Gamepad2 size={22} />
              </div>
              <span className="text-xl font-bold tracking-tight text-slate-900 dark:text-white cyberpunk:text-fuchsia-100 candy:text-pink-900">{siteName}</span>
            </Link>
          </div>
          
          {/* Center: Search Bar */}
          <div className="hidden md:flex flex-1 max-w-md relative" ref={searchRef}>
            <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
              {isSearching ? <Loader2 className="h-4 w-4 text-sky-500 animate-spin" /> : <Search className="h-4 w-4 text-slate-400" />}
            </div>
            <input
              type="text"
              className="block w-full pl-10 pr-3 py-2 border border-slate-200 dark:border-slate-700/50 cyberpunk:border-fuchsia-500/30 candy:border-pink-200 rounded-2xl leading-5 bg-slate-50 dark:bg-slate-800/50 cyberpunk:bg-fuchsia-950/30 candy:bg-white text-slate-900 dark:text-slate-200 cyberpunk:text-fuchsia-100 candy:text-pink-900 placeholder-slate-400 focus:outline-none focus:ring-2 focus:ring-sky-500 focus:border-sky-500 sm:text-sm transition-all"
              placeholder="Search games or categories..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              onFocus={() => searchQuery.length > 1 && setShowResults(true)}
            />

            <AnimatePresence>
              {showResults && (
                <motion.div
                  initial={{ opacity: 0, y: 10 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, y: 10 }}
                  className="absolute top-full left-0 right-0 mt-2 bg-white dark:bg-[#1e293b] rounded-2xl shadow-2xl border border-slate-200 dark:border-slate-700 overflow-hidden z-50"
                >
                  {searchResults.length > 0 ? (
                    <div className="max-h-80 overflow-y-auto p-2 space-y-1">
                      {searchResults.map((game) => (
                        <Link
                          key={game.id}
                          to={`/game/${game.slug}`}
                          onClick={() => {
                            setShowResults(false);
                            setSearchQuery("");
                          }}
                          className="flex items-center gap-3 p-2 rounded-xl hover:bg-slate-50 dark:hover:bg-slate-800 transition-colors group"
                        >
                          <img 
                            src={game.thumbnail} 
                            alt={game.title} 
                            className="w-12 h-8 object-cover rounded-lg border border-slate-200 dark:border-slate-700"
                            referrerPolicy="no-referrer"
                          />
                          <div className="flex-1 min-w-0">
                            <p className="text-sm font-bold text-slate-900 dark:text-white truncate">{game.title}</p>
                            <p className="text-[10px] font-bold text-sky-500 uppercase">{game.category}</p>
                          </div>
                        </Link>
                      ))}
                    </div>
                  ) : (
                    <div className="p-8 text-center">
                      <p className="text-sm text-slate-500 dark:text-slate-400">No results found for "{searchQuery}"</p>
                    </div>
                  )}
                </motion.div>
              )}
            </AnimatePresence>
          </div>

          {/* Right: Navigation */}
          <div className="hidden md:flex items-center gap-2">
            <div 
              className="relative"
              onMouseEnter={() => setIsMegaMenuOpen(true)}
              onMouseLeave={() => setIsMegaMenuOpen(false)}
            >
              <button className="flex items-center gap-1 px-4 py-2 text-sm font-semibold text-slate-600 dark:text-slate-300 cyberpunk:text-fuchsia-300 candy:text-pink-700 hover:text-sky-500 dark:hover:text-sky-400 cyberpunk:hover:text-fuchsia-400 candy:hover:text-pink-500 transition-colors">
                Categories <ChevronDown size={14} className={`transition-transform duration-200 ${isMegaMenuOpen ? 'rotate-180' : ''}`} />
              </button>
              
              <AnimatePresence>
                {isMegaMenuOpen && (
                  <motion.div
                    initial={{ opacity: 0, y: 10 }}
                    animate={{ opacity: 1, y: 0 }}
                    exit={{ opacity: 0, y: 10 }}
                    className="absolute top-full right-0 pt-2 w-[800px]"
                  >
                    <div className="bg-white dark:bg-[#1e293b] cyberpunk:bg-[#2d1b4d] candy:bg-white rounded-3xl shadow-2xl border border-slate-200 dark:border-slate-700 cyberpunk:border-fuchsia-500/30 candy:border-pink-100 p-8">
                      <div className="grid grid-cols-4 gap-6 mb-8">
                        {mainCategories.map((cat) => (
                          <Link
                            key={cat.name}
                            to={cat.path}
                            className="flex flex-col items-center gap-3 p-4 rounded-2xl hover:bg-slate-50 dark:hover:bg-slate-800 cyberpunk:hover:bg-fuchsia-500/10 candy:hover:bg-pink-50 transition-all group"
                          >
                            <div className={`w-12 h-12 ${cat.bg} dark:bg-slate-700 cyberpunk:bg-fuchsia-900/50 candy:bg-pink-50 rounded-2xl flex items-center justify-center ${cat.color} group-hover:scale-110 group-hover:shadow-lg transition-all`}>
                              <cat.icon size={24} />
                            </div>
                            <span className="text-sm font-black text-slate-700 dark:text-slate-200 cyberpunk:text-fuchsia-100 candy:text-pink-900 uppercase tracking-tight">{cat.name}</span>
                          </Link>
                        ))}
                      </div>
                      
                      <div className="border-t border-slate-100 dark:border-slate-700/50 pt-6">
                        <p className="text-[10px] font-black text-slate-400 dark:text-slate-500 uppercase tracking-[0.2em] mb-4">More Categories</p>
                        <div className="grid grid-cols-6 gap-x-4 gap-y-2">
                          {moreCategories.map((cat) => (
                            <Link
                              key={cat}
                              to={`/category/${cat.toLowerCase().replace(/\s+/g, "-")}`}
                              className="text-xs font-bold text-slate-500 dark:text-slate-400 hover:text-sky-500 dark:hover:text-sky-400 transition-colors"
                            >
                              {cat}
                            </Link>
                          ))}
                        </div>
                      </div>
                    </div>
                  </motion.div>
                )}
              </AnimatePresence>
            </div>

            <Link to="/online" className="px-4 py-2 text-sm font-semibold text-slate-600 dark:text-slate-300 cyberpunk:text-fuchsia-300 candy:text-pink-700 hover:text-sky-500 dark:hover:text-sky-400 cyberpunk:hover:text-fuchsia-400 candy:hover:text-pink-500 transition-colors">
              Online
            </Link>

            <div className="w-px h-6 bg-slate-200 dark:bg-slate-700/50 mx-2" />

            <div className="relative">
              <button
                onClick={() => setIsThemeMenuOpen(!isThemeMenuOpen)}
                className="p-2.5 rounded-2xl text-slate-500 dark:text-slate-400 cyberpunk:text-fuchsia-400 candy:text-pink-400 hover:bg-slate-50 dark:hover:bg-slate-800 transition-all active:scale-90"
              >
                <Palette size={20} />
              </button>

              <AnimatePresence>
                {isThemeMenuOpen && (
                  <motion.div
                    initial={{ opacity: 0, y: 10, scale: 0.95 }}
                    animate={{ opacity: 1, y: 0, scale: 1 }}
                    exit={{ opacity: 0, y: 10, scale: 0.95 }}
                    className="absolute top-full right-0 mt-2 w-48 bg-white dark:bg-[#1e293b] cyberpunk:bg-[#2d1b4d] candy:bg-white rounded-2xl shadow-2xl border border-slate-200 dark:border-slate-700 cyberpunk:border-fuchsia-500/30 candy:border-pink-100 p-2 z-50"
                  >
                    {[
                      { id: "light", name: "Light", icon: Sun, color: "text-amber-500" },
                      { id: "dark", name: "Midnight", icon: Moon, color: "text-sky-500" },
                      { id: "cyberpunk", name: "Cyberpunk", icon: Zap, color: "text-fuchsia-500" },
                      { id: "candy", name: "Candy", icon: Heart, color: "text-pink-500" },
                    ].map((t) => (
                      <button
                        key={t.id}
                        onClick={() => {
                          toggleTheme(t.id);
                          setIsThemeMenuOpen(false);
                        }}
                        className={`w-full flex items-center gap-3 px-3 py-2.5 rounded-xl text-sm font-bold transition-colors ${
                          theme === t.id 
                            ? "bg-slate-100 dark:bg-slate-800 cyberpunk:bg-fuchsia-500/20 candy:bg-pink-50 text-slate-900 dark:text-white" 
                            : "text-slate-500 dark:text-slate-400 hover:bg-slate-50 dark:hover:bg-slate-800"
                        }`}
                      >
                        <t.icon size={16} className={t.color} />
                        {t.name}
                      </button>
                    ))}
                  </motion.div>
                )}
              </AnimatePresence>
            </div>

            {user ? (
              <div className="flex items-center gap-2">
                <Link
                  to="/profile"
                  className="flex items-center gap-2 px-4 py-2 rounded-2xl text-slate-700 dark:text-slate-200 hover:bg-slate-50 dark:hover:bg-slate-800 transition-all border border-transparent active:scale-95"
                >
                  <User size={16} className="text-sky-400" />
                  <span className="text-sm font-bold">{user.username}</span>
                </Link>
              </div>
            ) : (
              <Link
                to="/login"
                className="px-6 py-2.5 text-sm font-bold text-sky-400 hover:bg-sky-400/10 rounded-2xl transition-all active:scale-95"
              >
                Login
              </Link>
            )}
          </div>

          {/* Mobile Menu Button */}
          <div className="flex items-center gap-2 md:hidden">
            <button
              onClick={() => setIsThemeMenuOpen(!isThemeMenuOpen)}
              className="p-2 text-slate-500 dark:text-slate-400 cyberpunk:text-fuchsia-400 candy:text-pink-400"
            >
              <Palette size={20} />
            </button>
            <button
              onClick={() => setIsOpen(!isOpen)}
              className="p-2 text-slate-500 dark:text-slate-400"
            >
              {isOpen ? <X size={24} /> : <Menu size={24} />}
            </button>
          </div>
        </div>
      </div>

      <AnimatePresence>
        {isOpen && (
          <motion.div
            initial={{ opacity: 0, height: 0 }}
            animate={{ opacity: 1, height: "auto" }}
            exit={{ opacity: 0, height: 0 }}
            className="md:hidden border-t border-slate-200 dark:border-slate-800 cyberpunk:border-fuchsia-500/20 candy:border-pink-100 bg-white dark:bg-[#0a0a0f] cyberpunk:bg-[#1a0b2e] candy:bg-[#fff5f8]"
          >
            <div className="px-4 pt-2 pb-6 space-y-1">
              <Link to="/" onClick={() => setIsOpen(false)} className="block px-3 py-3 text-base font-bold text-slate-600 dark:text-slate-300 cyberpunk:text-fuchsia-300 candy:text-pink-700">Home</Link>
              
              <div className="py-2">
                <p className="px-3 text-xs font-bold text-slate-500 dark:text-slate-400 cyberpunk:text-fuchsia-500 candy:text-pink-400 uppercase tracking-widest mb-2">Categories</p>
                <div className="grid grid-cols-2 gap-1">
                  {mainCategories.map((cat) => (
                    <Link
                      key={cat.name}
                      to={cat.path}
                      onClick={() => setIsOpen(false)}
                      className="flex items-center gap-3 p-3 rounded-2xl hover:bg-slate-50 dark:hover:bg-slate-800 cyberpunk:hover:bg-fuchsia-500/10 candy:hover:bg-pink-50"
                    >
                      <cat.icon size={16} className={cat.color} />
                      <span className="text-sm font-bold text-slate-600 dark:text-slate-300 cyberpunk:text-fuchsia-200 candy:text-pink-600">{cat.name}</span>
                    </Link>
                  ))}
                </div>
              </div>

              <Link to="/online" onClick={() => setIsOpen(false)} className="block px-3 py-3 text-base font-bold text-slate-600 dark:text-slate-300 cyberpunk:text-fuchsia-300 candy:text-pink-700">Online</Link>
              
              <div className="pt-4 border-t border-slate-200 dark:border-slate-800 cyberpunk:border-fuchsia-500/20 candy:border-pink-100 mt-4">
                {user ? (
                  <Link to="/profile" onClick={() => setIsOpen(false)} className="flex items-center gap-3 px-3 py-3 text-base font-bold text-slate-600 dark:text-slate-300 cyberpunk:text-fuchsia-300 candy:text-pink-700">
                    <User size={20} className="text-sky-400" /> Profile
                  </Link>
                ) : (
                  <Link to="/login" onClick={() => setIsOpen(false)} className="flex items-center gap-3 px-3 py-3 text-base font-bold text-sky-400">
                    <LogIn size={20} /> Login
                  </Link>
                )}
              </div>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </nav>
  );
}
