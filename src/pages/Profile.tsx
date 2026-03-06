import { useState, useEffect } from "react";
import { useAuth } from "../contexts/AuthContext";
import { useNavigate, Link } from "react-router-dom";
import { User as UserIcon, Mail, Award, LogOut, Settings, ShieldCheck, Heart, Gamepad2 } from "lucide-react";
import { motion } from "motion/react";
import { Game } from "../types";
import { GameCard } from "../components/GameCard";

export function Profile() {
  const { user, logout } = useAuth();
  const navigate = useNavigate();
  const [likedGames, setLikedGames] = useState<Game[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (!user) return;
    const fetchLikes = async () => {
      try {
        const res = await fetch("/api/users/me/likes");
        if (res.ok) setLikedGames(await res.json());
      } catch (err) {
        console.error(err);
      } finally {
        setLoading(false);
      }
    };
    fetchLikes();
  }, [user]);

  if (!user) {
    navigate("/login");
    return null;
  }

  const handleLogout = async () => {
    await logout();
    navigate("/");
  };

  return (
    <div className="max-w-4xl mx-auto py-12 space-y-8">
      <div className="bg-white dark:bg-slate-800/50 rounded-[32px] p-8 md:p-12 shadow-sm border border-slate-100 dark:border-slate-700 transition-colors duration-300">
        <div className="flex flex-col md:flex-row items-center gap-8">
          <div className="w-32 h-32 bg-sky-100 dark:bg-sky-500/10 rounded-[40px] flex items-center justify-center text-sky-600 dark:text-sky-400 shadow-inner">
            <UserIcon size={64} />
          </div>
          <div className="flex-1 text-center md:text-left space-y-2">
            <h1 className="text-3xl font-extrabold text-slate-900 dark:text-white tracking-tight">{user.username}</h1>
            <div className="flex flex-wrap justify-center md:justify-start gap-4">
              <div className="flex items-center gap-2 text-slate-500 dark:text-slate-400 text-sm font-medium">
                <Mail size={16} />
                {user.email}
              </div>
              <div className="flex items-center gap-2 text-sky-600 dark:text-sky-400 text-sm font-bold bg-sky-50 dark:bg-sky-500/10 px-3 py-1 rounded-full">
                <Award size={16} />
                {user.xp} XP
              </div>
            </div>
          </div>
          <div className="flex gap-3">
            <button className="p-3 rounded-2xl bg-slate-50 dark:bg-slate-900/50 hover:bg-slate-100 dark:hover:bg-slate-800 text-slate-600 dark:text-slate-400 transition-colors border border-slate-200 dark:border-slate-700">
              <Settings size={20} />
            </button>
            <button
              onClick={handleLogout}
              className="px-6 py-3 rounded-2xl bg-red-50 dark:bg-red-500/10 hover:bg-red-100 dark:hover:bg-red-500/20 text-red-600 dark:text-red-400 font-bold transition-colors border border-red-100 dark:border-red-500/20 flex items-center gap-2"
            >
              <LogOut size={20} />
              Logout
            </button>
          </div>
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
        <div className="md:col-span-2 space-y-12">
          {/* Liked Games */}
          <div className="space-y-6">
            <h2 className="text-xl font-bold text-slate-800 dark:text-white flex items-center gap-2">
              <Heart className="text-rose-500" />
              Liked Games
            </h2>
            {loading ? (
              <div className="py-12 text-center text-slate-400">Loading your favorites...</div>
            ) : likedGames.length > 0 ? (
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-6">
                {likedGames.map(game => (
                  <GameCard key={game.id} game={game} />
                ))}
              </div>
            ) : (
              <div className="bg-slate-50 dark:bg-slate-900/50 rounded-3xl p-12 text-center border border-dashed border-slate-200 dark:border-slate-700">
                <p className="text-slate-400 dark:text-slate-500 font-medium">No liked games yet. Explore and find your favorites!</p>
                <Link to="/" className="inline-block mt-4 text-sky-500 font-bold hover:underline">Browse Games</Link>
              </div>
            )}
          </div>

          {/* Achievements */}
          <div className="space-y-6">
            <h2 className="text-xl font-bold text-slate-800 dark:text-white flex items-center gap-2">
              <Award className="text-orange-500" />
              Recent Achievements
            </h2>
            <div className="bg-slate-50 dark:bg-slate-900/50 rounded-3xl p-12 text-center border border-dashed border-slate-200 dark:border-slate-700">
              <p className="text-slate-400 dark:text-slate-500 font-medium">No achievements yet. Keep playing!</p>
            </div>
          </div>
        </div>
        
        <div className="space-y-6">
          <h2 className="text-xl font-bold text-slate-800 dark:text-white flex items-center gap-2">
            <ShieldCheck className="text-blue-500" />
            Account Security
          </h2>
          <div className="bg-white dark:bg-slate-800/50 rounded-3xl p-6 border border-slate-100 dark:border-slate-700 shadow-sm space-y-4">
            <div className="p-4 rounded-2xl bg-slate-50 dark:bg-slate-900/50 border border-slate-100 dark:border-slate-700/50">
              <p className="text-xs font-bold text-slate-400 dark:text-slate-500 uppercase tracking-widest mb-1">Password</p>
              <p className="text-sm text-slate-600 dark:text-slate-400">Last changed 2 days ago</p>
            </div>
            <div className="p-4 rounded-2xl bg-slate-50 dark:bg-slate-900/50 border border-slate-100 dark:border-slate-700/50">
              <p className="text-xs font-bold text-slate-400 dark:text-slate-500 uppercase tracking-widest mb-1">Two-Factor</p>
              <p className="text-sm text-slate-600 dark:text-slate-400">Not enabled</p>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
