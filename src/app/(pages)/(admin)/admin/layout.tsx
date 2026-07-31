'use client'

import AdminSidebar from "@/components/admin/Sidebar";
import { Search, Bell, Globe, Plus, X, User, LogOut, Settings, ChevronDown, ShieldCheck } from "lucide-react";
import { motion, AnimatePresence } from "framer-motion";
import { useState, useRef, useEffect } from "react";
import { useSelector } from "react-redux";

export default function AdminLayout({ children }: { children: React.ReactNode }) {
  const [isSearchOpen, setIsSearchOpen] = useState(false);
  const [isProfileOpen, setIsProfileOpen] = useState(false);
  
  // Redux user data
  const { user } = useSelector((state: any) => state.auth);
  const dropdownRef = useRef<HTMLDivElement>(null);

  // Click outside to close dropdown
  useEffect(() => {
    const handleClickOutside = (event: MouseEvent) => {
      if (dropdownRef.current && !dropdownRef.current.contains(event.target as Node)) {
        setIsProfileOpen(false);
      }
    };
    document.addEventListener("mousedown", handleClickOutside);
    return () => document.removeEventListener("mousedown", handleClickOutside);
  }, []);

  return (
    <div className="flex bg-slate-950 text-zinc-200 h-screen overflow-hidden">
      <AdminSidebar />

      <main className="flex-1 flex flex-col min-w-0 b">
        
        <header className="h-16 border-b border-white/5 flex items-center justify-between px-4 md:px-8 bg-black/40 backdrop-blur-md z-50">

          {/* LEFT: Search */}
          <div className={`flex items-center ${isSearchOpen ? 'flex-1' : ''}`}>
            <AnimatePresence mode="wait">
              {!isSearchOpen ? (
                <motion.button
                  key="search-btn"
                  initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}
                  onClick={() => setIsSearchOpen(true)}
                  className="p-2.5 hover:bg-white/5 rounded-xl text-zinc-500 transition-colors border border-transparent hover:border-white/10"
                >
                  <Search size={18} />
                </motion.button>
              ) : (
                <motion.div
                  key="search-input"
                  initial={{ width: "40px", opacity: 0 }}
                  animate={{ width: "100%", opacity: 1 }}
                  exit={{ width: "40px", opacity: 0 }}
                  className="relative w-full md:w-auto flex items-center"
                >
                  <div className="relative w-full flex items-center max-w-2xl mx-auto md:mx-0">
                    <Search size={18} className="absolute left-3 text-emerald-500" />
                    <input 
                      autoFocus
                      placeholder="Search records..."
                      className="w-full bg-slate-900 md:bg-white/5 border border-white/10 rounded-xl py-2.5 md:py-2 pl-10 pr-12 text-sm outline-none focus:border-emerald-500/50 transition-all shadow-2xl md:shadow-none"
                    />
                    <button 
                      onClick={() => setIsSearchOpen(false)} 
                      className="absolute right-3 p-1.5 hover:bg-white/10 rounded-lg text-zinc-400 hover:text-white transition-colors"
                    >
                      <X size={16} />
                    </button>
                  </div>
                </motion.div>
              )}
            </AnimatePresence>
          </div>

          {/* RIGHT: Actions & Animated Profile */}
          <div className={`flex items-center gap-2 md:gap-4 flex-1 justify-end px-2 md:px-10 ${isSearchOpen ? 'hidden md:flex' : 'flex'}`}>
            
            <div className="hidden sm:flex items-center gap-1 mr-2">
              <a href="/" target="_blank" className="p-2 text-zinc-500 hover:text-emerald-400 transition-colors" title="View Site">
                <Globe size={18} />
              </a>
              <button className="p-2 text-zinc-500 hover:text-white transition-colors relative">
                <Bell size={18} />
                <span className="absolute top-2.5 right-2.5 w-1.5 h-1.5 bg-red-500 rounded-full border border-black" />
              </button>
            </div>

            {/* PROFILE DROPDOWN */}
            <div className="relative" ref={dropdownRef}>
              <button 
                onClick={() => setIsProfileOpen(!isProfileOpen)}
                className={`flex items-center gap-3 p-1.5 pr-3 rounded-2xl transition-all duration-300 border ${isProfileOpen ? 'bg-white/5 border-white/10' : 'border-transparent hover:bg-white/5'}`}
              >
                <div className="w-8 h-8 rounded-xl bg-gradient-to-tr from-emerald-500 to-teal-600 overflow-hidden border border-white/10 flex items-center justify-center">
                  {user?.avatar ? (
                    <img src={user.avatar} alt="Admin" className="w-full h-full object-cover" />
                  ) : (
                    <User size={18} className="text-white" />
                  )}
                </div>
                <div className="hidden md:flex flex-col text-left min-w-[80px]">
                  <p className="text-[11px] font-bold text-white leading-none">{user?.name || "Admin User"}</p>
                  <p className="text-[9px] text-zinc-500 mt-1 uppercase tracking-tighter font-medium">Super Admin</p>
                </div>
                <ChevronDown size={14} className={`text-zinc-500 transition-transform duration-300 ${isProfileOpen ? 'rotate-180' : ''}`} />
              </button>

              {/* DROPDOWN MENU */}
              <AnimatePresence>
                {isProfileOpen && (
                  <motion.div
                    initial={{ opacity: 0, y: 10, scale: 0.95 }}
                    animate={{ opacity: 1, y: 0, scale: 1 }}
                    exit={{ opacity: 0, y: 10, scale: 0.95 }}
                    className="absolute right-0 mt-3 w-56 bg-[#0c0c0c] border border-white/10 rounded-2xl shadow-2xl p-2 z-[60] backdrop-blur-xl"
                  >
                    <div className="px-3 py-2 border-b border-white/5 mb-2">
                      <p className="text-[10px] text-zinc-500 font-bold uppercase tracking-widest">Account</p>
                      <p className="text-xs text-zinc-300 truncate mt-1">{user?.email || "admin@sukhan.com"}</p>
                    </div>

                    <div className="space-y-0.5">
                      <button className="w-full flex items-center gap-3 px-3 py-2 text-sm text-zinc-400 hover:text-white hover:bg-white/5 rounded-xl transition-all group">
                        <Settings size={16} className="group-hover:rotate-45 transition-transform" />
                        <span className="text-xs">Admin Settings</span>
                      </button>
                      <button className="w-full flex items-center gap-3 px-3 py-2 text-sm text-zinc-400 hover:text-white hover:bg-white/5 rounded-xl transition-all">
                        <ShieldCheck size={16} />
                        <span className="text-xs">Security Log</span>
                      </button>
                    </div>

                    <div className="mt-2 pt-2 border-t border-white/5">
                      <button className="w-full flex items-center gap-3 px-3 py-2 text-sm text-red-400 hover:bg-red-500/10 rounded-xl transition-all">
                        <LogOut size={16} />
                        <span className="text-xs font-bold">Logout Session</span>
                      </button>
                    </div>
                  </motion.div>
                )}
              </AnimatePresence>
            </div>
          </div>
        </header>

        <div className="flex-1 p-6 md:p-8 overflow-y-auto">
          {children}
        </div>
      </main>
    </div>
  );
}