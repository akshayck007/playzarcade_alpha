import { useState, useEffect } from "react";
import { Trophy, Medal, User, Gamepad2 } from "lucide-react";
import { motion } from "motion/react";

interface GlobalScore {
  id: string;
  value: number;
  createdAt: string;
  user: { username: string };
  game: { title: string; slug: string };
}

export function OnlineScores() {
  const [scores, setScores] = useState<GlobalScore[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchScores = async () => {
      try {
        const res = await fetch("/api/global-scores");
        setScores(await res.json());
      } catch (error) {
        console.error(error);
      } finally {
        setLoading(false);
      }
    };
    fetchScores();
  }, []);

  if (loading) return <div className="h-[60vh] flex items-center justify-center text-slate-500 dark:text-slate-400">Loading...</div>;

  return (
    <div className="max-w-4xl mx-auto space-y-12 py-8">
      <div className="text-center space-y-4">
        <motion.div
          initial={{ scale: 0.9, opacity: 0 }}
          animate={{ scale: 1, opacity: 1 }}
          className="inline-flex items-center justify-center w-16 h-16 bg-orange-100 dark:bg-orange-500/10 text-orange-600 dark:text-orange-400 rounded-2xl mb-4"
        >
          <Trophy size={32} />
        </motion.div>
        <h1 className="text-4xl font-extrabold text-slate-900 dark:text-white tracking-tight">Global Scores</h1>
        <p className="text-slate-600 dark:text-slate-400 text-lg max-w-lg mx-auto">
          The best players from around the world. Play online and save your score to appear here.
        </p>
      </div>

      <div className="bg-white dark:bg-slate-800/50 rounded-[32px] overflow-hidden shadow-sm border border-slate-100 dark:border-slate-700">
        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse">
            <thead>
              <tr className="bg-slate-50/50 dark:bg-slate-900/50 border-b border-slate-100 dark:border-slate-700">
                <th className="px-8 py-5 text-xs font-bold text-slate-400 dark:text-slate-500 uppercase tracking-widest">Rank</th>
                <th className="px-8 py-5 text-xs font-bold text-slate-400 dark:text-slate-500 uppercase tracking-widest">Player</th>
                <th className="px-8 py-5 text-xs font-bold text-slate-400 dark:text-slate-500 uppercase tracking-widest">Game</th>
                <th className="px-8 py-5 text-xs font-bold text-slate-400 dark:text-slate-500 uppercase tracking-widest text-right">Score</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-50 dark:divide-slate-700/50">
              {scores.map((score, i) => (
                <motion.tr
                  key={score.id}
                  initial={{ opacity: 0, x: -10 }}
                  animate={{ opacity: 1, x: 0 }}
                  transition={{ delay: i * 0.05 }}
                  className="hover:bg-slate-50/30 dark:hover:bg-slate-700/30 transition-colors"
                >
                  <td className="px-8 py-6">
                    <div className="flex items-center gap-2">
                      {i < 3 ? (
                        <Medal size={20} className={
                          i === 0 ? "text-yellow-500" :
                          i === 1 ? "text-slate-400" :
                          "text-amber-600"
                        } />
                      ) : (
                        <span className="text-sm font-bold text-slate-300 dark:text-slate-600 w-5">{i + 1}</span>
                      )}
                    </div>
                  </td>
                  <td className="px-8 py-6">
                    <div className="flex items-center gap-3">
                      <div className="w-8 h-8 bg-slate-100 dark:bg-slate-700 rounded-full flex items-center justify-center text-slate-400 dark:text-slate-500">
                        <User size={14} />
                      </div>
                      <span className="font-bold text-slate-700 dark:text-slate-200">{score.user.username}</span>
                    </div>
                  </td>
                  <td className="px-8 py-6">
                    <div className="flex items-center gap-2 text-slate-500 dark:text-slate-400 text-sm">
                      <Gamepad2 size={14} />
                      {score.game.title}
                    </div>
                  </td>
                  <td className="px-8 py-6 text-right">
                    <span className="font-mono font-bold text-sky-600 dark:text-sky-400 text-lg">
                      {score.value.toLocaleString()}
                    </span>
                  </td>
                </motion.tr>
              ))}
            </tbody>
          </table>
        </div>
        
        {scores.length === 0 && (
          <div className="p-20 text-center space-y-4">
            <p className="text-slate-400 dark:text-slate-500 font-medium">No scores recorded yet.</p>
            <Link to="/" className="inline-flex text-sky-600 dark:text-sky-400 font-bold hover:underline">
              Go play a game!
            </Link>
          </div>
        )}
      </div>
    </div>
  );
}

import { Link } from "react-router-dom";
