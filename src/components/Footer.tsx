import { Link } from "react-router-dom";
import { Gamepad2, Github, Twitter, Instagram } from "lucide-react";

export function Footer() {
  return (
    <footer className="bg-slate-50 dark:bg-[#0a0a0f] cyberpunk:bg-[#1a0b2e] candy:bg-[#fff5f8] border-t border-slate-200 dark:border-slate-800 cyberpunk:border-fuchsia-500/20 candy:border-pink-100 pt-16 pb-8 transition-colors duration-300">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="grid grid-cols-1 md:grid-cols-4 gap-12 mb-16">
          <div className="col-span-1 md:col-span-2 space-y-6">
            <Link to="/" className="flex items-center gap-3 group">
              <div className="w-8 h-8 bg-sky-500 cyberpunk:bg-fuchsia-600 candy:bg-pink-500 rounded-lg flex items-center justify-center text-white shadow-lg shadow-sky-500/20 cyberpunk:shadow-fuchsia-500/20 candy:shadow-pink-500/20">
                <Gamepad2 size={20} />
              </div>
              <span className="text-xl font-bold tracking-tight text-slate-900 dark:text-white cyberpunk:text-fuchsia-100 candy:text-pink-900">PlayZ Arcade</span>
            </Link>
            <p className="text-slate-600 dark:text-slate-400 cyberpunk:text-fuchsia-300 candy:text-pink-700 max-w-sm leading-relaxed font-medium">
              A playful space for browser-based gaming. Designed for a calm, high-quality experience. Instant play, always.
            </p>
            <div className="flex gap-4">
              <a href="#" className="w-10 h-10 rounded-2xl bg-white dark:bg-slate-800 cyberpunk:bg-fuchsia-900/30 candy:bg-white shadow-sm border border-slate-200 dark:border-slate-700 cyberpunk:border-fuchsia-500/30 candy:border-pink-100 flex items-center justify-center text-slate-400 dark:text-slate-500 cyberpunk:text-fuchsia-400 candy:text-pink-400 hover:text-sky-500 dark:hover:text-sky-400 cyberpunk:hover:text-fuchsia-300 candy:hover:text-pink-500 hover:bg-sky-50 dark:hover:bg-slate-700 cyberpunk:hover:bg-fuchsia-500/20 candy:hover:bg-pink-50 transition-all">
                <Twitter size={20} />
              </a>
              <a href="#" className="w-10 h-10 rounded-2xl bg-white dark:bg-slate-800 cyberpunk:bg-fuchsia-900/30 candy:bg-white shadow-sm border border-slate-200 dark:border-slate-700 cyberpunk:border-fuchsia-500/30 candy:border-pink-100 flex items-center justify-center text-slate-400 dark:text-slate-500 cyberpunk:text-fuchsia-400 candy:text-pink-400 hover:text-rose-500 dark:hover:text-rose-400 cyberpunk:hover:text-rose-300 candy:hover:text-rose-500 hover:bg-rose-50 dark:hover:bg-slate-700 cyberpunk:hover:bg-fuchsia-500/20 candy:hover:bg-pink-50 transition-all">
                <Instagram size={20} />
              </a>
              <a href="#" className="w-10 h-10 rounded-2xl bg-white dark:bg-slate-800 cyberpunk:bg-fuchsia-900/30 candy:bg-white shadow-sm border border-slate-200 dark:border-slate-700 cyberpunk:border-fuchsia-500/30 candy:border-pink-100 flex items-center justify-center text-slate-400 dark:text-slate-500 cyberpunk:text-fuchsia-400 candy:text-pink-400 hover:text-slate-900 dark:hover:text-white cyberpunk:hover:text-fuchsia-100 candy:hover:text-pink-900 hover:bg-slate-50 dark:hover:bg-slate-700 cyberpunk:hover:bg-fuchsia-500/20 candy:hover:bg-pink-50 transition-all">
                <Github size={20} />
              </a>
            </div>
          </div>

          <div>
            <h4 className="font-bold text-slate-900 dark:text-white cyberpunk:text-fuchsia-200 candy:text-pink-900 mb-6">Explore</h4>
            <ul className="space-y-4">
              <li><Link to="/category/puzzle" className="text-slate-600 dark:text-slate-400 cyberpunk:text-fuchsia-400 candy:text-pink-600 font-medium hover:text-sky-500 dark:hover:text-sky-400 cyberpunk:hover:text-fuchsia-300 candy:hover:text-pink-500 transition-colors">Puzzle Challenges</Link></li>
              <li><Link to="/category/arcade" className="text-slate-600 dark:text-slate-400 cyberpunk:text-fuchsia-400 candy:text-pink-600 font-medium hover:text-orange-500 dark:hover:text-orange-400 cyberpunk:hover:text-orange-300 candy:hover:text-orange-500 transition-colors">Arcade Classics</Link></li>
              <li><Link to="/category/relax" className="text-slate-600 dark:text-slate-400 cyberpunk:text-fuchsia-400 candy:text-pink-600 font-medium hover:text-emerald-500 dark:hover:text-emerald-400 cyberpunk:hover:text-emerald-300 candy:hover:text-emerald-500 transition-colors">Relax & Unwind</Link></li>
              <li><Link to="/online" className="text-slate-600 dark:text-slate-400 cyberpunk:text-fuchsia-400 candy:text-pink-600 font-medium hover:text-rose-500 dark:hover:text-rose-400 cyberpunk:hover:text-rose-300 candy:hover:text-rose-500 transition-colors">Global Scores</Link></li>
            </ul>
          </div>

          <div>
            <h4 className="font-bold text-slate-900 dark:text-white cyberpunk:text-fuchsia-200 candy:text-pink-900 mb-6">Platform</h4>
            <ul className="space-y-4">
              <li><Link to="/login" className="text-slate-600 dark:text-slate-400 cyberpunk:text-fuchsia-400 candy:text-pink-600 font-medium hover:text-sky-500 dark:hover:text-sky-400 cyberpunk:hover:text-fuchsia-300 candy:hover:text-pink-500 transition-colors">Sign In</Link></li>
              <li><Link to="/register" className="text-slate-600 dark:text-slate-400 cyberpunk:text-fuchsia-400 candy:text-pink-600 font-medium hover:text-sky-500 dark:hover:text-sky-400 cyberpunk:hover:text-fuchsia-300 candy:hover:text-pink-500 transition-colors">Create Account</Link></li>
              <li><a href="#" className="text-slate-600 dark:text-slate-400 cyberpunk:text-fuchsia-400 candy:text-pink-600 font-medium hover:text-sky-500 dark:hover:text-sky-400 cyberpunk:hover:text-fuchsia-300 candy:hover:text-pink-500 transition-colors">Privacy Policy</a></li>
            </ul>
          </div>
        </div>

        <div className="pt-8 border-t border-slate-200 dark:border-slate-800 cyberpunk:border-fuchsia-500/20 candy:border-pink-100 flex flex-col md:flex-row justify-between items-center gap-4">
          <p className="text-slate-500 dark:text-slate-500 cyberpunk:text-fuchsia-500 candy:text-pink-400 text-sm font-medium">
            © {new Date().getFullYear()} PlayZ Arcade. Made with ✨
          </p>
          <div className="flex gap-6">
            <span className="text-slate-400 dark:text-slate-600 cyberpunk:text-fuchsia-600 candy:text-pink-300 text-xs font-bold uppercase tracking-widest">Indie Spirit</span>
            <span className="text-slate-400 dark:text-slate-600 cyberpunk:text-fuchsia-600 candy:text-pink-300 text-xs font-bold uppercase tracking-widest">Pure Fun</span>
          </div>
        </div>
      </div>
    </footer>
  );
}
