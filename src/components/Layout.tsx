import React from 'react';
import { useAuth } from '../contexts/AuthContext';
import { LogOut, Database, User as UserIcon, LayoutGrid, Star, Book, Code, Sidebar } from 'lucide-react';
import { motion } from 'motion/react';

export function Layout({ children }: { children: React.ReactNode }) {
  const { user, signInWithGoogle, logout, loading } = useAuth();

  if (loading) {
    return (
      <div className="h-screen w-full flex items-center justify-center bg-slate-50">
        <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-slate-900"></div>
      </div>
    );
  }

  if (!user) {
    return (
      <div className="min-h-screen bg-slate-50 flex flex-col font-sans">
        <header className="h-16 border-b border-slate-200 bg-white px-8 flex items-center justify-between shadow-sm z-10">
          <div className="flex items-center gap-2">
            <div className="w-8 h-8 bg-slate-900 rounded-lg flex items-center justify-center text-white font-bold">R</div>
            <h1 className="text-lg font-semibold tracking-tight">ResourceDB</h1>
          </div>
          <button
            onClick={signInWithGoogle}
            className="bg-slate-900 text-white text-sm font-semibold px-6 py-2 rounded-md hover:bg-slate-800 transition"
          >
            Sign In
          </button>
        </header>
        <main className="flex-1 flex flex-col items-center justify-center p-8 text-center bg-slate-50">
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.5 }}
          >
            <h2 className="text-4xl font-bold mb-4 tracking-tight text-slate-900">Current Inventory</h2>
            <p className="text-slate-500 text-lg max-w-md mb-8">
              Manage your personal resource database with precision and clarity.
            </p>
            <button
              onClick={signInWithGoogle}
              className="bg-slate-900 text-white px-8 py-3 rounded-md text-lg font-semibold shadow-lg hover:bg-slate-800 transition-all hover:scale-105"
            >
              Get Started
            </button>
          </motion.div>
        </main>
      </div>
    );
  }

  return (
    <div className="flex h-screen w-full font-sans bg-slate-50 overflow-hidden">
      {/* Sidebar */}
      <aside className="w-64 bg-white border-r border-slate-200 flex flex-col justify-between py-8 px-6 flex-shrink-0">
        <div className="space-y-8">
          <div>
            <div className="flex items-center gap-2 mb-8">
              <div className="w-8 h-8 bg-slate-900 rounded-lg flex items-center justify-center text-white font-bold">R</div>
              <h1 className="text-lg font-semibold tracking-tight">ResourceDB</h1>
            </div>
            
            <nav className="space-y-1">
              <a href="#" className="sidebar-item flex items-center gap-3 px-3 py-2 text-sm font-medium rounded-md text-slate-900 bg-slate-100">
                <LayoutGrid size={16} /> All Resources
              </a>
              <a href="#" className="sidebar-item flex items-center gap-3 px-3 py-2 text-sm font-medium rounded-md text-slate-500 hover:text-slate-900">
                <Star size={16} /> Skills
              </a>
              <a href="#" className="sidebar-item flex items-center gap-3 px-3 py-2 text-sm font-medium rounded-md text-slate-500 hover:text-slate-900">
                <Book size={16} /> Interests
              </a>
              <a href="#" className="sidebar-item flex items-center gap-3 px-3 py-2 text-sm font-medium rounded-md text-slate-500 hover:text-slate-900">
                <Code size={16} /> Projects
              </a>
            </nav>
          </div>

          <div>
            <h3 className="px-3 text-xs font-bold text-slate-400 uppercase tracking-widest mb-3">Profile</h3>
            <div className="px-3 space-y-4">
              <div className="flex items-center gap-3">
                {user.photoURL ? (
                  <img src={user.photoURL} alt={user.displayName || ''} className="w-8 h-8 rounded-full border border-slate-200" referrerPolicy="no-referrer" />
                ) : (
                  <div className="w-8 h-8 rounded-full bg-slate-100 flex items-center justify-center text-slate-500">
                    <UserIcon size={16} />
                  </div>
                )}
                <div className="overflow-hidden">
                  <p className="text-sm font-semibold truncate text-slate-900">{user.displayName}</p>
                  <p className="text-[10px] text-slate-400 truncate">{user.email}</p>
                </div>
              </div>
              <button 
                onClick={logout}
                className="w-full flex items-center gap-2 text-xs text-slate-500 hover:text-red-500 transition-colors px-1"
              >
                <LogOut size={14} /> Sign Out
              </button>
            </div>
          </div>
        </div>

        <div className="bg-slate-50 p-4 rounded-xl border border-slate-100">
          <div className="text-xs font-semibold text-slate-500 mb-1">Vault Utilization</div>
          <div className="w-full bg-slate-200 h-1.5 rounded-full mb-2">
            <div className="bg-slate-900 w-3/4 h-full rounded-full"></div>
          </div>
          <div className="text-[10px] text-slate-400">Personal Productivity Suite</div>
        </div>
      </aside>

      {/* Main Content */}
      <main className="flex-1 flex flex-col min-w-0 overflow-hidden">
        {children}
      </main>
    </div>
  );
}
