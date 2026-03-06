import React, { useState, useEffect } from "react";
import { BrowserRouter as Router, Routes, Route, Link, useLocation, Navigate } from "react-router-dom";
import { AuthProvider, useAuth } from "./contexts/AuthContext";
import { HelmetProvider } from "react-helmet-async";
import { Home } from "./pages/Home";
import { GamePage } from "./pages/GamePage";
import { CategoryPage } from "./pages/CategoryPage";
import { OnlineScores } from "./pages/OnlineScores";
import { Login } from "./pages/Login";
import { Register } from "./pages/Register";
import { Profile } from "./pages/Profile";
import { AdminDashboard } from "./pages/AdminDashboard";
import { Navbar } from "./components/Navbar";
import { Footer } from "./components/Footer";
import { motion, AnimatePresence } from "motion/react";

function ProtectedRoute({ children, adminOnly = false }: { children: React.ReactNode, adminOnly?: boolean }) {
  const { user, loading } = useAuth();
  const location = useLocation();
  
  if (loading) return <div className="h-screen flex items-center justify-center">Loading...</div>;
  if (!user) return <Navigate to="/login" state={{ from: location }} replace />;
  if (adminOnly && !user.isAdmin) return <Navigate to="/" replace />;
  
  return <>{children}</>;
}

function AppContent() {
  const location = useLocation();
  const [theme, setTheme] = useState(() => {
    if (typeof window !== "undefined") {
      const saved = localStorage.getItem("theme");
      if (saved) return saved;
    }
    return "dark"; // Temporary default
  });

  useEffect(() => {
    const fetchDefaultTheme = async () => {
      const saved = localStorage.getItem("theme");
      if (saved) return; // Don't override user preference

      try {
        const res = await fetch("/api/settings");
        if (res.ok) {
          const data = await res.json();
          if (data.defaultTheme) setTheme(data.defaultTheme);
        }
      } catch (err) {
        console.error("Failed to fetch default theme", err);
      }
    };
    fetchDefaultTheme();
  }, []);

  useEffect(() => {
    const root = document.documentElement;
    root.classList.remove("light", "dark", "cyberpunk", "candy");
    root.classList.add(theme);
    localStorage.setItem("theme", theme);
  }, [theme]);

  const toggleTheme = (newTheme: string) => setTheme(newTheme);
  
  return (
    <div className="min-h-screen bg-[#fdfdfb] dark:bg-[#0a0a0f] cyberpunk:bg-[#1a0b2e] candy:bg-[#fff5f8] text-slate-900 dark:text-slate-100 cyberpunk:text-fuchsia-100 candy:text-pink-900 font-sans selection:bg-sky-500/30 transition-colors duration-300">
      <Navbar theme={theme} toggleTheme={toggleTheme} />
      <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        <AnimatePresence mode="wait">
          <motion.div
            key={location.pathname}
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -10 }}
            transition={{ duration: 0.3, ease: "easeOut" }}
          >
            <Routes location={location}>
              <Route path="/" element={<Home />} />
              <Route path="/game/:slug" element={<GamePage />} />
              <Route path="/category/:slug" element={<CategoryPage />} />
              <Route path="/online" element={<OnlineScores />} />
              <Route path="/login" element={<Login />} />
              <Route path="/register" element={<Register />} />
              <Route path="/profile" element={<Profile />} />
              <Route 
                path="/admin" 
                element={
                  <ProtectedRoute adminOnly>
                    <AdminDashboard />
                  </ProtectedRoute>
                } 
              />
            </Routes>
          </motion.div>
        </AnimatePresence>
      </main>
      <Footer />
    </div>
  );
}

export default function App() {
  return (
    <HelmetProvider>
      <AuthProvider>
        <Router>
          <AppContent />
        </Router>
      </AuthProvider>
    </HelmetProvider>
  );
}
