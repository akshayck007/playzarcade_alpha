import React, { useState, useEffect } from "react";
import { useAuth } from "../contexts/AuthContext";
import { 
  Upload, CheckCircle2, AlertCircle, Loader2, Settings as SettingsIcon, 
  Layout, Gamepad2, Trash2, Edit2, Plus, ChevronRight, Save, X, 
  MoveUp, MoveDown, Search, Filter, BarChart3, Users, Trophy
} from "lucide-react";
import { Game, Section, Settings, User, Score } from "../types";
import { 
  BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, Cell 
} from 'recharts';

export function AdminDashboard() {
  const { user } = useAuth();
  const [loading, setLoading] = useState(false);
  const [success, setSuccess] = useState(false);
  const [error, setError] = useState("");
  
  // Tabs: overview, upload, games, sections, users, scores
  const [activeTab, setActiveTab] = useState<"overview" | "upload" | "games" | "sections" | "users" | "scores">("overview");
  
  // Upload State
  const [uploadSubTab, setUploadSubTab] = useState<"single" | "bulk">("single");
  const [uploadType, setUploadType] = useState<"zip" | "iframe">("zip");

  // Data State
  const [games, setGames] = useState<Game[]>([]);
  const [sections, setSections] = useState<Section[]>([]);
  const [users, setUsers] = useState<User[]>([]);
  const [scores, setScores] = useState<Score[]>([]);
  const [settings, setSettings] = useState<Settings | null>(null);
  const [stats, setStats] = useState<any>(null);
  const [isDataLoading, setIsDataLoading] = useState(false);
  const [syncing, setSyncing] = useState(false);
  const [syncResult, setSyncResult] = useState<{ count: number; totalFetched: number } | null>(null);
  const [testResult, setTestResult] = useState<any>(null);
  const [testing, setTesting] = useState(false);

  // Editing State
  const [editingGame, setEditingGame] = useState<Game | null>(null);
  const [assetUploading, setAssetUploading] = useState(false);
  const [editingSection, setEditingSection] = useState<Section | null>(null);
  const [isAddingSection, setIsAddingSection] = useState(false);
  const [searchTerm, setSearchTerm] = useState("");

  useEffect(() => {
    if (user?.isAdmin) {
      fetchData();
    }
  }, [user, activeTab]);

  const fetchData = async () => {
    if (!user?.isAdmin) return;
    setIsDataLoading(true);
    try {
      if (activeTab === "games") {
        const res = await fetch(`/api/admin/games`);
        if (res.ok) setGames(await res.json());
      } else if (activeTab === "sections") {
        const res = await fetch(`/api/admin/sections`);
        if (res.ok) setSections(await res.json());
        
        // Also need games to add to sections
        const gamesRes = await fetch(`/api/admin/games`);
        if (gamesRes.ok) setGames(await gamesRes.json());
      } else if (activeTab === "overview") {
        const res = await fetch("/api/settings");
        if (res.ok) setSettings(await res.json());
        
        const statsRes = await fetch("/api/admin/stats");
        if (statsRes.ok) setStats(await statsRes.json());
      } else if (activeTab === "users") {
        const res = await fetch("/api/admin/users");
        if (res.ok) setUsers(await res.json());
      } else if (activeTab === "scores") {
        const res = await fetch("/api/admin/scores");
        if (res.ok) setScores(await res.json());
      }
    } catch (err) {
      console.error("Fetch failed", err);
    } finally {
      setIsDataLoading(false);
    }
  };

  const handleUploadSubmit = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    setLoading(true);
    setError("");
    setSuccess(false);

    const formData = new FormData(e.currentTarget);
    if (uploadSubTab === "single") {
      formData.append("uploadType", uploadType);
    }

    try {
      const endpoint = uploadSubTab === "single" ? "/api/admin/upload-game" : "/api/admin/bulk-upload";
      const res = await fetch(endpoint, {
        method: "POST",
        body: formData,
      });

      if (!res.ok) {
        const data = await res.json();
        throw new Error(data.error || "Upload failed");
      }

      setSuccess(true);
      (e.target as HTMLFormElement).reset();
      if (activeTab === "games") fetchData();
    } catch (err: any) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  const handleUpdateSettings = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    setLoading(true);
    const formData = new FormData(e.currentTarget);
    const data = {
      siteName: formData.get("siteName"),
      defaultTheme: formData.get("defaultTheme"),
      adsTxt: formData.get("adsTxt"),
    };

    try {
      const res = await fetch("/api/admin/settings", {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(data),
      });
      if (!res.ok) throw new Error("Failed to update settings");
      setSuccess(true);
      setSettings(await res.json());
    } catch (err: any) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  const handleAssetUpload = async (file: File, type: "thumbnail" | "previewVideo") => {
    setAssetUploading(true);
    const formData = new FormData();
    formData.append(type, file);
    if (editingGame) formData.append("slug", editingGame.slug);

    try {
      const res = await fetch("/api/admin/assets", {
        method: "POST",
        body: formData,
      });
      if (!res.ok) throw new Error("Upload failed");
      const data = await res.json();
      
      if (editingGame) {
        setEditingGame({
          ...editingGame,
          [type]: data[type]
        });
      }
    } catch (err: any) {
      setError(err.message);
    } finally {
      setAssetUploading(false);
    }
  };

  const handleUpdateGame = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    if (!editingGame) return;
    setLoading(true);
    
    try {
      const res = await fetch(`/api/admin/games/${editingGame.id}`, {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ ...editingGame }),
      });
      if (!res.ok) throw new Error("Update failed");
      setEditingGame(null);
      fetchData();
    } catch (err: any) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  const handleDeleteGame = async (id: string) => {
    if (!window.confirm("Are you sure you want to delete this game?")) return;
    try {
      const res = await fetch(`/api/admin/games/${id}`, {
        method: "DELETE",
        headers: { "Content-Type": "application/json" }
      });
      if (res.ok) fetchData();
    } catch (err) {
      console.error(err);
    }
  };

  const handleAddSection = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    setLoading(true);
    const formData = new FormData(e.currentTarget);
    const data = Object.fromEntries(formData.entries());
    try {
      const res = await fetch("/api/admin/sections", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ ...data }),
      });
      if (res.ok) {
        setIsAddingSection(false);
        fetchData();
      }
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  const handleAddGameToSection = async (sectionId: string, gameId: string) => {
    try {
      const res = await fetch(`/api/admin/sections/${sectionId}/items`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ gameId, order: 0 }),
      });
      if (res.ok) fetchData();
    } catch (err) {
      console.error(err);
    }
  };

  const handleRemoveGameFromSection = async (sectionId: string, gameId: string) => {
    try {
      const res = await fetch(`/api/admin/sections/${sectionId}/items/${gameId}`, {
        method: "DELETE",
        headers: { "Content-Type": "application/json" }
      });
      if (res.ok) fetchData();
    } catch (err) {
      console.error(err);
    }
  };

  const handleToggleAdmin = async (userId: string) => {
    try {
      const res = await fetch(`/api/admin/users/${userId}/toggle-admin`, {
        method: "POST",
        headers: { "Content-Type": "application/json" }
      });
      if (res.ok) fetchData();
    } catch (err) {
      console.error(err);
    }
  };

  const handleDeleteScore = async (scoreId: string) => {
    if (!window.confirm("Are you sure you want to delete this score?")) return;
    try {
      const res = await fetch(`/api/admin/scores/${scoreId}`, {
        method: "DELETE",
        headers: { "Content-Type": "application/json" }
      });
      if (res.ok) fetchData();
    } catch (err) {
      console.error(err);
    }
  };

  const handleSyncGamePix = async () => {
    setSyncing(true);
    setError("");
    setSyncResult(null);
    try {
      const res = await fetch("/api/admin/sync-now");
      const data = await res.json();
      if (res.ok) {
        setSyncResult({ count: data.count, totalFetched: data.totalFetched });
        setSuccess(true);
        fetchData();
      } else {
        throw new Error(data.error || "Sync failed");
      }
    } catch (err: any) {
      setError(err.message);
    } finally {
      setSyncing(false);
    }
  };

  const handleTestConnection = async () => {
    setTesting(true);
    setError("");
    setTestResult(null);
    try {
      const res = await fetch("/api/admin/test-gamepix");
      const data = await res.json();
      setTestResult(data);
      if (!res.ok) throw new Error(data.error || "Test failed");
    } catch (err: any) {
      setError(err.message);
    } finally {
      setTesting(false);
    }
  };

  const filteredGames = games.filter(g => 
    g.title.toLowerCase().includes(searchTerm.toLowerCase()) || 
    g.category.toLowerCase().includes(searchTerm.toLowerCase())
  );

  return (
    <div className="max-w-6xl mx-auto py-12 px-4">
      <div className="bg-white dark:bg-slate-800/50 rounded-3xl p-8 md:p-12 shadow-sm border border-slate-100 dark:border-slate-700 transition-colors duration-300">
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-6 mb-12">
          <div className="flex items-center gap-4">
            <div className="w-12 h-12 bg-sky-100 dark:bg-sky-500/10 rounded-2xl flex items-center justify-center text-sky-600 dark:text-sky-400">
              <SettingsIcon size={24} />
            </div>
            <div>
              <h1 className="text-2xl font-bold text-slate-900 dark:text-white">Admin Dashboard</h1>
              <p className="text-slate-500 dark:text-slate-400">Manage your playground</p>
            </div>
          </div>
        </div>

        <div className="space-y-8">
          {/* Main Tabs */}
            <div className="flex p-1 bg-slate-100 dark:bg-slate-900 rounded-2xl overflow-x-auto no-scrollbar">
              {[
                { id: "overview", label: "Overview", icon: BarChart3 },
                { id: "upload", label: "Upload", icon: Upload },
                { id: "games", label: "Games", icon: Gamepad2 },
                { id: "sections", label: "Sections", icon: Layout },
                { id: "users", label: "Users", icon: Users },
                { id: "scores", label: "Scores", icon: Trophy },
              ].map((tab) => (
                <button
                  key={tab.id}
                  onClick={() => setActiveTab(tab.id as any)}
                  className={`flex-1 flex items-center justify-center gap-2 py-3 rounded-xl font-bold text-sm transition-all ${
                    activeTab === tab.id
                      ? "bg-white dark:bg-slate-800 text-sky-600 dark:text-sky-400 shadow-sm"
                      : "text-slate-500 hover:text-slate-700 dark:hover:text-slate-300"
                  }`}
                >
                  <tab.icon size={16} />
                  <span className="hidden sm:inline">{tab.label}</span>
                </button>
              ))}
            </div>

            {/* Tab Content */}
            <div className="min-h-[400px]">
              {activeTab === "overview" && (
                <div className="space-y-12 animate-in fade-in slide-in-from-bottom-2">
                  {/* Stats Grid */}
                  <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
                    {[
                      { label: "Total Games", value: stats?.totalGames || 0, color: "sky" },
                      { label: "Total Users", value: stats?.totalUsers || 0, color: "emerald" },
                      { label: "Total Likes", value: stats?.totalLikes || 0, color: "rose" },
                      { label: "Total Scores", value: stats?.totalScores || 0, color: "amber" },
                    ].map((s) => (
                      <div key={s.label} className="p-6 bg-slate-50 dark:bg-slate-900/50 rounded-3xl border border-slate-100 dark:border-slate-800">
                        <p className="text-[10px] font-black uppercase tracking-widest text-slate-400 mb-1">{s.label}</p>
                        <p className={`text-3xl font-black text-${s.color}-500`}>{s.value}</p>
                      </div>
                    ))}
                  </div>

                  <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
                    {/* Top Games Chart */}
                    <div className="lg:col-span-2 space-y-4">
                      <div className="flex items-center justify-between">
                        <h3 className="text-sm font-black uppercase tracking-widest text-slate-400">Game Popularity (Plays)</h3>
                        <div className="flex gap-2">
                          <button
                            onClick={handleTestConnection}
                            disabled={testing}
                            className="flex items-center gap-2 px-4 py-2 bg-slate-50 dark:bg-slate-900/50 text-slate-600 dark:text-slate-400 rounded-xl border border-slate-100 dark:border-slate-800 text-xs font-bold hover:bg-slate-100 transition-all disabled:opacity-50"
                          >
                            {testing ? <Loader2 size={14} className="animate-spin" /> : <Search size={14} />}
                            {testing ? "Testing..." : "Test Connection"}
                          </button>
                          <button
                            onClick={handleSyncGamePix}
                            disabled={syncing}
                            className="flex items-center gap-2 px-4 py-2 bg-sky-50 dark:bg-sky-500/10 text-sky-600 dark:text-sky-400 rounded-xl border border-sky-100 dark:border-sky-500/20 text-xs font-bold hover:bg-sky-100 transition-all disabled:opacity-50"
                          >
                            {syncing ? <Loader2 size={14} className="animate-spin" /> : <Gamepad2 size={14} />}
                            {syncing ? "Syncing..." : "Sync GamePix"}
                          </button>
                        </div>
                      </div>
                      
                      {testResult && (
                        <div className="p-4 bg-slate-50 dark:bg-slate-900/50 border border-slate-100 dark:border-slate-800 rounded-2xl space-y-2 animate-in fade-in slide-in-from-top-2">
                          <div className="flex items-center justify-between">
                            <p className="text-xs font-bold text-slate-500 uppercase tracking-widest">Diagnostic Info</p>
                            <button onClick={() => setTestResult(null)} className="text-slate-400 hover:text-slate-600"><X size={14} /></button>
                          </div>
                          <pre className="text-[10px] font-mono p-3 bg-white dark:bg-slate-950 rounded-xl overflow-x-auto text-slate-600 dark:text-slate-400 border border-slate-100 dark:border-slate-900">
                            {JSON.stringify(testResult, null, 2)}
                          </pre>
                        </div>
                      )}

                      {syncResult && (
                        <div className="p-4 bg-emerald-50 dark:bg-emerald-500/10 border border-emerald-100 dark:border-emerald-500/20 rounded-2xl flex items-center gap-3 text-emerald-600 dark:text-emerald-400 animate-in fade-in slide-in-from-top-2">
                          <CheckCircle2 size={18} />
                          <p className="text-xs font-bold">Successfully synced {syncResult.count} games from GamePix!</p>
                        </div>
                      )}

                      <div className="h-[300px] w-full bg-slate-50 dark:bg-slate-900/50 rounded-3xl border border-slate-100 dark:border-slate-800 p-6">
                        <ResponsiveContainer width="100%" height="100%">
                          <BarChart data={stats?.topGames || []}>
                            <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#334155" opacity={0.1} />
                            <XAxis 
                              dataKey="title" 
                              axisLine={false} 
                              tickLine={false} 
                              tick={{ fontSize: 10, fontWeight: 'bold' }} 
                              interval={0}
                            />
                            <YAxis axisLine={false} tickLine={false} tick={{ fontSize: 10, fontWeight: 'bold' }} />
                            <Tooltip 
                              cursor={{ fill: 'rgba(0,0,0,0.05)' }}
                              contentStyle={{ 
                                borderRadius: '16px', 
                                border: 'none', 
                                boxShadow: '0 10px 15px -3px rgba(0,0,0,0.1)',
                                backgroundColor: '#1e293b',
                                color: '#fff'
                              }}
                            />
                            <Bar dataKey="playCount" radius={[8, 8, 0, 0]}>
                              {stats?.topGames?.map((entry: any, index: number) => (
                                <Cell key={`cell-${index}`} fill={['#0ea5e9', '#10b981', '#f43f5e', '#f59e0b', '#8b5cf6'][index % 5]} />
                              ))}
                            </Bar>
                          </BarChart>
                        </ResponsiveContainer>
                      </div>
                    </div>

                    {/* Site Settings */}
                    <div className="space-y-4">
                      <h3 className="text-sm font-black uppercase tracking-widest text-slate-400">Site Settings</h3>
                      <form onSubmit={handleUpdateSettings} className="space-y-4 p-6 bg-slate-50 dark:bg-slate-900/50 rounded-3xl border border-slate-100 dark:border-slate-800">
                        <div className="space-y-2">
                          <label className="text-[10px] font-bold text-slate-500 uppercase">Site Name</label>
                          <input
                            name="siteName"
                            defaultValue={settings?.siteName}
                            className="w-full px-4 py-3 rounded-xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-700 outline-none focus:ring-2 focus:ring-sky-500"
                          />
                        </div>
                        <div className="space-y-2">
                          <label className="text-[10px] font-bold text-slate-500 uppercase">Default Theme</label>
                          <select
                            name="defaultTheme"
                            defaultValue={settings?.defaultTheme}
                            className="w-full px-4 py-3 rounded-xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-700 outline-none focus:ring-2 focus:ring-sky-500"
                          >
                            <option value="light">Light</option>
                            <option value="dark">Midnight</option>
                            <option value="cyberpunk">Cyberpunk</option>
                            <option value="candy">Candy</option>
                          </select>
                        </div>
                        <div className="space-y-2">
                          <label className="text-[10px] font-bold text-slate-500 uppercase">Ads.txt Content</label>
                          <textarea
                            name="adsTxt"
                            defaultValue={settings?.adsTxt}
                            rows={4}
                            placeholder="gamepix.com, ZA727, DIRECT, f08c47fec0942fa0"
                            className="w-full px-4 py-3 rounded-xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-700 outline-none focus:ring-2 focus:ring-sky-500 font-mono text-xs"
                          />
                          <p className="text-[10px] text-slate-400 italic">Required for GamePix ad integration. Changes take effect immediately at /ads.txt</p>
                        </div>
                        <button
                          type="submit"
                          disabled={loading}
                          className="w-full py-3 bg-sky-500 text-white rounded-xl font-bold hover:bg-sky-600 transition-all flex items-center justify-center gap-2"
                        >
                          {loading ? <Loader2 className="animate-spin" size={18} /> : <Save size={18} />}
                          Save Settings
                        </button>
                      </form>
                    </div>
                  </div>
                </div>
              )}

              {activeTab === "upload" && (
                <div className="space-y-8 animate-in fade-in slide-in-from-bottom-2">
                  <div className="flex p-1 bg-slate-50 dark:bg-slate-900/50 rounded-2xl border border-slate-100 dark:border-slate-800">
                    <button
                      onClick={() => setUploadSubTab("single")}
                      className={`flex-1 py-2 rounded-xl font-bold text-xs transition-all ${
                        uploadSubTab === "single" ? "bg-white dark:bg-slate-800 text-sky-600" : "text-slate-500"
                      }`}
                    >
                      Single Upload
                    </button>
                    <button
                      onClick={() => setUploadSubTab("bulk")}
                      className={`flex-1 py-2 rounded-xl font-bold text-xs transition-all ${
                        uploadSubTab === "bulk" ? "bg-white dark:bg-slate-800 text-sky-600" : "text-slate-500"
                      }`}
                    >
                      Bulk Upload
                    </button>
                  </div>

                  {uploadSubTab === "single" ? (
                    <form onSubmit={handleUploadSubmit} className="space-y-6">
                      <div className="flex p-1 bg-slate-50 dark:bg-slate-900/50 rounded-2xl w-fit border border-slate-100 dark:border-slate-800">
                        <button type="button" onClick={() => setUploadType("zip")} className={`px-4 py-2 rounded-xl text-[10px] font-black uppercase ${uploadType === "zip" ? "bg-white dark:bg-slate-800 text-sky-600" : "text-slate-400"}`}>ZIP</button>
                        <button type="button" onClick={() => setUploadType("iframe")} className={`px-4 py-2 rounded-xl text-[10px] font-black uppercase ${uploadType === "iframe" ? "bg-white dark:bg-slate-800 text-sky-600" : "text-slate-400"}`}>Iframe</button>
                      </div>
                      
                      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                        <input name="title" required placeholder="Game Title" className="w-full px-4 py-3 rounded-xl bg-slate-50 dark:bg-slate-900 border border-slate-200 dark:border-slate-700 outline-none focus:ring-2 focus:ring-sky-500" />
                        <input name="slug" required placeholder="Slug" className="w-full px-4 py-3 rounded-xl bg-slate-50 dark:bg-slate-900 border border-slate-200 dark:border-slate-700 outline-none focus:ring-2 focus:ring-sky-500" />
                      </div>
                      <textarea name="description" required placeholder="Description" rows={3} className="w-full px-4 py-3 rounded-xl bg-slate-50 dark:bg-slate-900 border border-slate-200 dark:border-slate-700 outline-none focus:ring-2 focus:ring-sky-500" />
                      
                      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                        <select name="category" className="w-full px-4 py-3 rounded-xl bg-slate-50 dark:bg-slate-900 border border-slate-200 dark:border-slate-700 outline-none focus:ring-2 focus:ring-sky-500">
                          <option value="puzzle">Puzzle</option>
                          <option value="relax">Relax</option>
                          <option value="arcade">Arcade</option>
                          <option value="action">Action</option>
                          <option value="racing">Racing</option>
                        </select>
                        <input name="tags" placeholder="Tags (comma separated)" className="w-full px-4 py-3 rounded-xl bg-slate-50 dark:bg-slate-900 border border-slate-200 dark:border-slate-700 outline-none focus:ring-2 focus:ring-sky-500" />
                      </div>

                      <div className="space-y-4 pt-4 border-t border-slate-100 dark:border-slate-700">
                        {uploadType === "zip" ? (
                          <div className="space-y-2">
                            <label className="text-xs font-bold text-slate-500">Game ZIP</label>
                            <input type="file" name="gameZip" required accept=".zip" className="w-full text-sm" />
                          </div>
                        ) : (
                          <input name="externalIframeUrl" required placeholder="External URL" className="w-full px-4 py-3 rounded-xl bg-slate-50 dark:bg-slate-900 border border-slate-200 dark:border-slate-700 outline-none focus:ring-2 focus:ring-sky-500" />
                        )}
                        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                          <div className="space-y-2">
                            <label className="text-xs font-bold text-slate-500">Thumbnail</label>
                            <div className="space-y-2">
                              <input type="file" name="thumbnail" accept="image/*" className="w-full text-sm" />
                              <input name="thumbnailUrl" placeholder="Or enter Thumbnail URL" className="w-full px-4 py-2 rounded-xl bg-slate-50 dark:bg-slate-900 border border-slate-200 dark:border-slate-700 text-xs outline-none focus:ring-2 focus:ring-sky-500" />
                            </div>
                          </div>
                          <div className="space-y-2">
                            <label className="text-xs font-bold text-slate-500">Preview Video</label>
                            <div className="space-y-2">
                              <input type="file" name="previewVideo" accept="video/mp4" className="w-full text-sm" />
                              <input name="previewVideoUrl" placeholder="Or enter Video URL" className="w-full px-4 py-2 rounded-xl bg-slate-50 dark:bg-slate-900 border border-slate-200 dark:border-slate-700 text-xs outline-none focus:ring-2 focus:ring-sky-500" />
                            </div>
                          </div>
                        </div>
                      </div>

                      <button type="submit" disabled={loading} className="w-full py-4 bg-sky-500 text-white rounded-2xl font-bold hover:bg-sky-600 transition-all">
                        {loading ? "Uploading..." : "Upload Game"}
                      </button>
                    </form>
                  ) : (
                    <form onSubmit={handleUploadSubmit} className="space-y-6">
                      <div className="p-6 bg-sky-50 dark:bg-sky-500/5 rounded-2xl border border-sky-100 dark:border-sky-500/20">
                        <h3 className="font-bold text-sky-900 mb-2">CSV Format</h3>
                        <code className="block p-3 bg-white dark:bg-slate-900 rounded-xl text-xs text-slate-600">
                          title, description, category, tags, thumbnail, previewVideo, iframeUrl, trending, isFeatured
                        </code>
                      </div>
                      <input type="file" name="csvFile" required accept=".csv" className="w-full text-sm" />
                      <button type="submit" disabled={loading} className="w-full py-4 bg-sky-500 text-white rounded-2xl font-bold hover:bg-sky-600 transition-all">
                        {loading ? "Processing..." : "Start Bulk Upload"}
                      </button>
                    </form>
                  )}
                </div>
              )}

              {activeTab === "games" && (
                <div className="space-y-6 animate-in fade-in slide-in-from-bottom-2">
                  <div className="flex flex-col sm:flex-row gap-4">
                    <div className="relative flex-1">
                      <Search className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" size={18} />
                      <input
                        type="text"
                        placeholder="Search games..."
                        value={searchTerm}
                        onChange={(e) => setSearchTerm(e.target.value)}
                        className="w-full pl-10 pr-4 py-3 rounded-xl bg-slate-50 dark:bg-slate-900 border border-slate-200 dark:border-slate-700 outline-none focus:ring-2 focus:ring-sky-500"
                      />
                    </div>
                  </div>

                  <div className="grid grid-cols-1 gap-4">
                    {isDataLoading ? (
                      <div className="py-20 text-center"><Loader2 className="animate-spin mx-auto text-sky-500" /></div>
                    ) : filteredGames.map(game => (
                      <div key={game.id} className="flex items-center gap-4 p-4 bg-slate-50 dark:bg-slate-900/50 rounded-2xl border border-slate-100 dark:border-slate-800 group">
                        <img src={game.thumbnail} alt="" className="w-20 h-14 object-cover rounded-lg border border-slate-200 dark:border-slate-700" referrerPolicy="no-referrer" />
                        <div className="flex-1 min-w-0">
                          <h3 className="font-bold text-slate-900 dark:text-white truncate">{game.title}</h3>
                          <div className="flex items-center gap-2 mt-1">
                            <span className="text-[10px] font-black uppercase text-sky-500">{game.category}</span>
                            <span className="text-[10px] text-slate-400">•</span>
                            <span className="text-[10px] text-slate-400">{game.playCount || 0} plays</span>
                            <span className="text-[10px] text-slate-400">•</span>
                            <span className="text-[10px] text-slate-400">{game._count?.likes || 0} likes</span>
                          </div>
                        </div>
                        <div className="flex items-center gap-2 opacity-0 group-hover:opacity-100 transition-opacity">
                          <button 
                            onClick={() => setEditingGame(game)}
                            className="p-2 text-slate-400 hover:text-sky-500 hover:bg-sky-50 dark:hover:bg-sky-500/10 rounded-lg transition-all"
                          >
                            <Edit2 size={18} />
                          </button>
                          <button 
                            onClick={() => handleDeleteGame(game.id)}
                            className="p-2 text-slate-400 hover:text-red-500 hover:bg-red-50 dark:hover:bg-red-500/10 rounded-lg transition-all"
                          >
                            <Trash2 size={18} />
                          </button>
                        </div>
                      </div>
                    ))}
                  </div>
                </div>
              )}

              {activeTab === "sections" && (
                <div className="space-y-8 animate-in fade-in slide-in-from-bottom-2">
                  <div className="flex items-center justify-between">
                    <h2 className="text-lg font-bold text-slate-900 dark:text-white">Home Page Sections</h2>
                    <button 
                      onClick={() => setIsAddingSection(true)}
                      className="flex items-center gap-2 px-4 py-2 bg-sky-500 text-white rounded-xl font-bold text-sm hover:bg-sky-600 transition-all"
                    >
                      <Plus size={16} /> Add Section
                    </button>
                  </div>

                  {isAddingSection && (
                    <form onSubmit={handleAddSection} className="p-6 bg-slate-50 dark:bg-slate-900 rounded-2xl border border-sky-200 dark:border-sky-500/30 space-y-4">
                      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                        <input name="name" required placeholder="Section Name" className="px-4 py-2 rounded-lg bg-white dark:bg-slate-800 border border-slate-200 dark:border-slate-700 outline-none" />
                        <input name="slug" required placeholder="Slug" className="px-4 py-2 rounded-lg bg-white dark:bg-slate-800 border border-slate-200 dark:border-slate-700 outline-none" />
                        <input name="order" type="number" defaultValue={0} className="px-4 py-2 rounded-lg bg-white dark:bg-slate-800 border border-slate-200 dark:border-slate-700 outline-none" />
                      </div>
                      <div className="flex justify-end gap-2">
                        <button type="button" onClick={() => setIsAddingSection(false)} className="px-4 py-2 text-sm font-bold text-slate-500">Cancel</button>
                        <button type="submit" className="px-4 py-2 bg-sky-500 text-white rounded-lg font-bold text-sm">Create</button>
                      </div>
                    </form>
                  )}

                  <div className="space-y-6">
                    {sections.map(section => (
                      <div key={section.id} className="p-6 bg-slate-50 dark:bg-slate-900/50 rounded-3xl border border-slate-100 dark:border-slate-800">
                        <div className="flex items-center justify-between mb-6">
                          <div className="flex items-center gap-3">
                            <div className="w-10 h-10 bg-white dark:bg-slate-800 rounded-xl flex items-center justify-center text-slate-400">
                              <Layout size={20} />
                            </div>
                            <div>
                              <h3 className="font-bold text-slate-900 dark:text-white">{section.name}</h3>
                              <p className="text-[10px] text-slate-400 uppercase tracking-widest">Order: {section.order} • {section.isActive ? "Active" : "Hidden"}</p>
                            </div>
                          </div>
                          <div className="flex items-center gap-2">
                            <button className="p-2 text-slate-400 hover:text-red-500"><Trash2 size={18} /></button>
                          </div>
                        </div>

                        <div className="space-y-3">
                          <div className="flex flex-wrap gap-2">
                            {section.items?.map(item => (
                              <div key={item.id} className="flex items-center gap-2 px-3 py-1.5 bg-white dark:bg-slate-800 rounded-xl border border-slate-200 dark:border-slate-700 text-xs font-bold group">
                                <span className="text-slate-700 dark:text-slate-200">{item.game?.title}</span>
                                <button 
                                  onClick={() => handleRemoveGameFromSection(section.id, item.gameId)}
                                  className="text-slate-300 hover:text-red-500 transition-colors"
                                >
                                  <X size={14} />
                                </button>
                              </div>
                            ))}
                            <div className="relative group">
                              <button className="flex items-center gap-1 px-3 py-1.5 bg-sky-50 dark:bg-sky-500/10 text-sky-600 dark:text-sky-400 rounded-xl border border-sky-100 dark:border-sky-500/20 text-xs font-bold">
                                <Plus size={14} /> Add Game
                              </button>
                              <div className="absolute top-full left-0 mt-2 w-64 bg-white dark:bg-slate-800 rounded-2xl shadow-2xl border border-slate-200 dark:border-slate-700 p-2 z-50 hidden group-hover:block max-h-60 overflow-y-auto">
                                {games.filter(g => !section.items?.some(i => i.gameId === g.id)).map(game => (
                                  <button
                                    key={game.id}
                                    onClick={() => handleAddGameToSection(section.id, game.id)}
                                    className="w-full flex items-center gap-3 p-2 rounded-xl hover:bg-slate-50 dark:hover:bg-slate-700 text-left transition-colors"
                                  >
                                    <img src={game.thumbnail} className="w-8 h-6 object-cover rounded" referrerPolicy="no-referrer" />
                                    <span className="text-xs font-bold text-slate-700 dark:text-slate-200 truncate">{game.title}</span>
                                  </button>
                                ))}
                              </div>
                            </div>
                          </div>
                        </div>
                      </div>
                    ))}
                  </div>
                </div>
              )}

              {activeTab === "users" && (
                <div className="space-y-6 animate-in fade-in slide-in-from-bottom-2">
                  <div className="grid grid-cols-1 gap-4">
                    {isDataLoading ? (
                      <div className="py-20 text-center"><Loader2 className="animate-spin mx-auto text-sky-500" /></div>
                    ) : users.map(u => (
                      <div key={u.id} className="flex items-center gap-4 p-4 bg-slate-50 dark:bg-slate-900/50 rounded-2xl border border-slate-100 dark:border-slate-800 group">
                        <div className="w-10 h-10 bg-sky-100 dark:bg-sky-500/10 rounded-xl flex items-center justify-center text-sky-600 font-bold uppercase">
                          {u.username.substring(0, 2)}
                        </div>
                        <div className="flex-1 min-w-0">
                          <h3 className="font-bold text-slate-900 dark:text-white truncate">{u.username}</h3>
                          <p className="text-xs text-slate-500 truncate">{u.email}</p>
                        </div>
                        <div className="flex items-center gap-4">
                          <div className="text-right">
                            <p className="text-xs font-bold text-slate-700 dark:text-slate-200">{u.xp} XP</p>
                            <p className="text-[10px] text-slate-400 uppercase">{u.isAdmin ? "Admin" : "User"}</p>
                          </div>
                          <button 
                            onClick={() => handleToggleAdmin(u.id)}
                            className={`px-4 py-2 rounded-xl text-[10px] font-black uppercase transition-all ${
                              u.isAdmin 
                                ? "bg-red-50 dark:bg-red-500/10 text-red-500 hover:bg-red-100" 
                                : "bg-sky-50 dark:bg-sky-500/10 text-sky-500 hover:bg-sky-100"
                            }`}
                          >
                            {u.isAdmin ? "Revoke Admin" : "Make Admin"}
                          </button>
                        </div>
                      </div>
                    ))}
                  </div>
                </div>
              )}

              {activeTab === "scores" && (
                <div className="space-y-6 animate-in fade-in slide-in-from-bottom-2">
                  <div className="grid grid-cols-1 gap-4">
                    {isDataLoading ? (
                      <div className="py-20 text-center"><Loader2 className="animate-spin mx-auto text-sky-500" /></div>
                    ) : scores.map(s => (
                      <div key={s.id} className="flex items-center gap-4 p-4 bg-slate-50 dark:bg-slate-900/50 rounded-2xl border border-slate-100 dark:border-slate-800 group">
                        <div className="w-10 h-10 bg-amber-100 dark:bg-amber-500/10 rounded-xl flex items-center justify-center text-amber-600">
                          <Trophy size={20} />
                        </div>
                        <div className="flex-1 min-w-0">
                          <div className="flex items-center gap-2">
                            <h3 className="font-bold text-slate-900 dark:text-white truncate">{s.user.username}</h3>
                            <span className="text-[10px] text-slate-400">•</span>
                            <span className="text-xs font-bold text-sky-500">{s.game.title}</span>
                          </div>
                          <p className="text-xs text-slate-500 truncate">{s.user.email}</p>
                        </div>
                        <div className="flex items-center gap-4">
                          <div className="text-right">
                            <p className="text-lg font-black text-slate-900 dark:text-white">{s.value.toLocaleString()}</p>
                            <p className="text-[10px] text-slate-400 uppercase">{new Date(s.createdAt).toLocaleDateString()}</p>
                          </div>
                          <button 
                            onClick={() => handleDeleteScore(s.id)}
                            className="p-2 text-slate-400 hover:text-red-500 hover:bg-red-50 dark:hover:bg-red-500/10 rounded-lg transition-all"
                          >
                            <Trash2 size={18} />
                          </button>
                        </div>
                      </div>
                    ))}
                  </div>
                </div>
              )}
            </div>
          </div>
      </div>

      {/* Edit Game Modal */}
      {editingGame && (
        <div className="fixed inset-0 z-[100] flex items-center justify-center p-4 bg-slate-900/60 backdrop-blur-sm">
          <div className="bg-white dark:bg-slate-800 rounded-3xl w-full max-w-2xl max-h-[90vh] overflow-y-auto p-8 shadow-2xl">
            <div className="flex items-center justify-between mb-8">
              <h2 className="text-xl font-bold text-slate-900 dark:text-white">Edit Game: {editingGame.title}</h2>
              <button onClick={() => setEditingGame(null)} className="p-2 text-slate-400 hover:text-slate-600"><X size={24} /></button>
            </div>
            <form onSubmit={handleUpdateGame} className="space-y-6">
              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                <div className="space-y-2">
                  <label className="text-xs font-bold text-slate-500">Title</label>
                  <input name="title" value={editingGame.title} onChange={e => setEditingGame({...editingGame, title: e.target.value})} className="w-full px-4 py-2 rounded-xl bg-slate-50 dark:bg-slate-900 border border-slate-200 dark:border-slate-700" />
                </div>
                <div className="space-y-2">
                  <label className="text-xs font-bold text-slate-500">Category</label>
                  <select name="category" value={editingGame.category} onChange={e => setEditingGame({...editingGame, category: e.target.value})} className="w-full px-4 py-2 rounded-xl bg-slate-50 dark:bg-slate-900 border border-slate-200 dark:border-slate-700">
                    <option value="puzzle">Puzzle</option>
                    <option value="relax">Relax</option>
                    <option value="arcade">Arcade</option>
                    <option value="action">Action</option>
                    <option value="racing">Racing</option>
                  </select>
                </div>
              </div>
              <div className="space-y-2">
                <label className="text-xs font-bold text-slate-500">Description</label>
                <textarea name="description" value={editingGame.description} onChange={e => setEditingGame({...editingGame, description: e.target.value})} rows={3} className="w-full px-4 py-2 rounded-xl bg-slate-50 dark:bg-slate-900 border border-slate-200 dark:border-slate-700 outline-none focus:ring-2 focus:ring-sky-500" />
              </div>
              <div className="space-y-2">
                <label className="text-xs font-bold text-slate-500">Iframe URL</label>
                <input name="iframeUrl" value={editingGame.iframeUrl} onChange={e => setEditingGame({...editingGame, iframeUrl: e.target.value})} className="w-full px-4 py-2 rounded-xl bg-slate-50 dark:bg-slate-900 border border-slate-200 dark:border-slate-700 outline-none focus:ring-2 focus:ring-sky-500" />
              </div>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                <div className="space-y-2">
                  <label className="text-xs font-bold text-slate-500">Thumbnail URL</label>
                  <div className="flex gap-2">
                    <input name="thumbnail" value={editingGame.thumbnail} onChange={e => setEditingGame({...editingGame, thumbnail: e.target.value})} className="flex-1 px-4 py-2 rounded-xl bg-slate-50 dark:bg-slate-900 border border-slate-200 dark:border-slate-700 outline-none focus:ring-2 focus:ring-sky-500" />
                    <label className="cursor-pointer p-2 bg-slate-100 dark:bg-slate-700 rounded-xl hover:bg-slate-200 dark:hover:bg-slate-600 transition-colors">
                      <Upload size={20} className={assetUploading ? "animate-bounce" : ""} />
                      <input type="file" className="hidden" accept="image/*" onChange={e => e.target.files?.[0] && handleAssetUpload(e.target.files[0], "thumbnail")} />
                    </label>
                  </div>
                  {editingGame.thumbnail && (
                    <img src={editingGame.thumbnail} alt="Preview" className="w-full h-32 object-cover rounded-xl border border-slate-200 dark:border-slate-700 mt-2" referrerPolicy="no-referrer" />
                  )}
                </div>
                <div className="space-y-2">
                  <label className="text-xs font-bold text-slate-500">Preview Video URL</label>
                  <div className="flex gap-2">
                    <input name="previewVideo" value={editingGame.previewVideo} onChange={e => setEditingGame({...editingGame, previewVideo: e.target.value})} className="flex-1 px-4 py-2 rounded-xl bg-slate-50 dark:bg-slate-900 border border-slate-200 dark:border-slate-700 outline-none focus:ring-2 focus:ring-sky-500" />
                    <label className="cursor-pointer p-2 bg-slate-100 dark:bg-slate-700 rounded-xl hover:bg-slate-200 dark:hover:bg-slate-600 transition-colors">
                      <Upload size={20} className={assetUploading ? "animate-bounce" : ""} />
                      <input type="file" className="hidden" accept="video/mp4" onChange={e => e.target.files?.[0] && handleAssetUpload(e.target.files[0], "previewVideo")} />
                    </label>
                  </div>
                  {editingGame.previewVideo && (
                    <video src={editingGame.previewVideo} className="w-full h-32 object-cover rounded-xl border border-slate-200 dark:border-slate-700 mt-2" muted loop onMouseOver={e => e.currentTarget.play()} onMouseOut={e => e.currentTarget.pause()} />
                  )}
                </div>
              </div>
              <div className="grid grid-cols-2 gap-6">
                <div className="space-y-2">
                  <label className="text-xs font-bold text-slate-500">Trending</label>
                  <select name="trending" value={String(editingGame.trending)} onChange={e => setEditingGame({...editingGame, trending: e.target.value === "true"})} className="w-full px-4 py-2 rounded-xl bg-slate-50 dark:bg-slate-900 border border-slate-200 dark:border-slate-700">
                    <option value="true">Yes</option>
                    <option value="false">No</option>
                  </select>
                </div>
                <div className="space-y-2">
                  <label className="text-xs font-bold text-slate-500">Featured</label>
                  <select name="isFeatured" value={String(editingGame.isFeatured)} onChange={e => setEditingGame({...editingGame, isFeatured: e.target.value === "true"})} className="w-full px-4 py-2 rounded-xl bg-slate-50 dark:bg-slate-900 border border-slate-200 dark:border-slate-700">
                    <option value="true">Yes</option>
                    <option value="false">No</option>
                  </select>
                </div>
              </div>
              <button type="submit" disabled={loading || assetUploading} className="w-full py-4 bg-sky-500 text-white rounded-2xl font-bold disabled:opacity-50">
                {loading ? "Saving..." : assetUploading ? "Uploading Assets..." : "Save Changes"}
              </button>
            </form>
          </div>
        </div>
      )}

      {/* Feedback Toasts */}
      <div className="fixed bottom-8 right-8 z-[110] space-y-4">
        {success && (
          <div className="flex items-center gap-3 px-6 py-4 bg-emerald-500 text-white rounded-2xl shadow-xl animate-in slide-in-from-right-8">
            <CheckCircle2 size={20} />
            <span className="font-bold">Action successful!</span>
            <button onClick={() => setSuccess(false)}><X size={16} /></button>
          </div>
        )}
        {error && (
          <div className="flex items-center gap-3 px-6 py-4 bg-red-500 text-white rounded-2xl shadow-xl animate-in slide-in-from-right-8">
            <AlertCircle size={20} />
            <span className="font-bold">{error}</span>
            <button onClick={() => setError("")}><X size={16} /></button>
          </div>
        )}
      </div>
    </div>
  );
}
