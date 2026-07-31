"use client";

import React, { useState, useEffect, useRef } from "react";
import Link from "next/link";
import { motion, AnimatePresence } from "framer-motion";
import { usePathname } from "next/navigation";
import { Search, User, LogOut, X, Menu, Shield, Feather } from "lucide-react";
import { useDispatch, useSelector } from "react-redux";
import { logout } from '@/redux/slices/authSlice';
import { RootState } from '@/redux/store';
import type { AppDispatch } from "@/redux/store";
import { fetchGlobalSuggestions } from '@/services/search.service';
import ConfirmModal from "./ConfirmModal";
import { toast } from "sonner";

const links = [
  { name: 'Poets', href: '/poets' },
  { name: 'Books', href: '/books' },
  { name: 'Archive', href: '/poems' },
  { name: 'Collections', href: '/collections' }
];

const Navbar = () => {
  const [isSearchOpen, setIsSearchOpen] = useState(false);
  const [isProfileOpen, setIsProfileOpen] = useState(false);
  const [isMobileMenuOpen, setIsMobileMenuOpen] = useState(false);
  const [scrolled, setScrolled] = useState(false);
  const [query, setQuery] = useState("");
  const [suggestions, setSuggestions] = useState<any[]>([]);
  const [searchLoading, setSearchLoading] = useState(false);
  const [showLogoutModal, setShowLogoutModal] = useState(false);
  const [loadingLogout, setLoadingLogout] = useState(false);
  
  const profileRef = useRef<HTMLDivElement>(null);
  const searchRef = useRef<HTMLDivElement>(null);
  const latestRequest = useRef(0);
  const pathname = usePathname();
  const dispatch = useDispatch<AppDispatch>();
  const { user, isAuthenticated } = useSelector((state: RootState) => state.auth);

  const [mounted, setMounted] = useState(false);

  useEffect(() => {
    setMounted(true);
  }, []);

  useEffect(() => {
    const handleScroll = () => setScrolled(window.scrollY > 20);
    window.addEventListener("scroll", handleScroll);
    return () => window.removeEventListener("scroll", handleScroll);
  }, []);

  useEffect(() => {
    const fetchData = async () => {
      if (!query || query.length < 2) {
        setSuggestions([]);
        return;
      }
      const requestId = ++latestRequest.current;
      setSearchLoading(true);
      const data = await fetchGlobalSuggestions(query);
      if (requestId === latestRequest.current) {
        setSuggestions(data);
        setSearchLoading(false);
      }
    };
    fetchData();
  }, [query]);

  const handleLogout = async () => {
    setLoadingLogout(true);
    try {
      await dispatch(logout()).unwrap();
      toast.success("Logged out successfully");
      setIsProfileOpen(false);
    } catch {
      toast.error("Logout failed");
    } finally {
      setLoadingLogout(false);
      setShowLogoutModal(false);
    }
  };

  useEffect(() => {
    const handleClickOutside = (e: any) => {
      if (searchRef.current && !searchRef.current.contains(e.target)) setSuggestions([]);
      if (profileRef.current && !profileRef.current.contains(e.target)) setIsProfileOpen(false);
    };
    document.addEventListener("mousedown", handleClickOutside);
    return () => document.removeEventListener("mousedown", handleClickOutside);
  }, []);

  const isAdmin = user?.role === 'admin';

  if (!mounted) return null;

  return (
    <nav className={`fixed w-full z-50 transition-all duration-500 ${
      scrolled 
      ? "bg-slate-950/80 backdrop-blur-xl border-b border-slate-800/50 py-3 shadow-2xl" 
      : "bg-transparent py-6"
    }`}>
      <div className="max-w-7xl mx-auto px-6 flex justify-between items-center relative">
        
        <AnimatePresence mode="wait">
          {!isSearchOpen ? (
            <motion.div
              key='navbar'
              initial={{ opacity: 0, y: -10 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -10 }}
              className="flex items-center justify-between w-full"
            >
              {/* LOGO */}
              <Link href="/" className="flex items-center">
                <svg width="160" height="40" viewBox="0 0 320 80" className="text-gray-900 dark:text-[#FDFCF0]">
                  <path d="M70 10 C50 30, 50 50, 70 70 C60 50, 80 30, 70 10 Z" fill="currentColor" opacity="0.7" />
                  <text x="90" y="55" fontFamily="Playfair Display, serif" fontSize="48" fontStyle="italic" fontWeight="600" fill="currentColor">
                    Sukhan
                  </text>
                  <path d="M260 10 C280 30, 280 50, 260 70 C270 50, 250 30, 260 10 Z" fill="currentColor" opacity="0.7" />
                </svg>
              </Link>

              {/* DESKTOP LINKS */}
              <div className="hidden md:flex items-center space-x-1">
                {links.map((link) => (
                  <Link
                    key={link.name}
                    href={link.href}
                    className={`px-5 py-2 rounded-xl text-[11px] font-black uppercase tracking-[0.2em] transition-all hover:text-emerald-400 ${
                      pathname === link.href ? "text-emerald-500 bg-emerald-500/5" : "text-slate-400"
                    }`}
                  >
                    {link.name}
                  </Link>
                ))}
              </div>

              {/* ACTIONS */}
              <div className="flex items-center gap-3">
                <button 
                  onClick={() => setIsSearchOpen(true)} 
                  className="p-3 bg-slate-900/50 border border-slate-800 rounded-2xl hover:border-emerald-500/50 text-slate-300 transition-all"
                >
                  <Search size={18} />
                </button>

                <div className="relative" ref={profileRef}>
                  {isAuthenticated ? (
                    <button
                      onClick={() => setIsProfileOpen(!isProfileOpen)}
                      className="flex items-center gap-2 p-1.5 bg-slate-900 border border-slate-800 rounded-2xl hover:border-emerald-500 transition-all"
                    >
                      <div className="w-8 h-8 rounded-xl bg-emerald-500/10 flex items-center justify-center overflow-hidden">
                        {user?.avatar ? <img src={user.avatar} alt="avatar" className="w-full h-full object-cover" /> : <User size={16} className="text-emerald-500" />}
                      </div>
                    </button>
                  ) : (
                    <Link href="/register" className="bg-emerald-600 hover:bg-emerald-500 text-white px-6 py-3 rounded-2xl text-xs font-black uppercase tracking-widest transition-all">
                      Join Us
                    </Link>
                  )}
                  <AnimatePresence>
                    {isAuthenticated && isProfileOpen && (
                      <motion.div
                        initial={{ opacity: 0, y: 15, scale: 0.95 }} animate={{ opacity: 1, y: 0, scale: 1 }} exit={{ opacity: 0, y: 15, scale: 0.95 }}
                        className="absolute right-0 mt-4 w-64 bg-slate-900 border border-slate-800 shadow-2xl rounded-2xl p-3 z-50"
                      >
                        <div className="px-4 py-3 border-b border-slate-800 mb-2">
                           <p className="text-[10px] font-black text-emerald-500 uppercase tracking-widest">Account</p>
                           <p className="text-sm text-white font-bold truncate">{user?.name}</p>
                        </div>
                        <Link href="/profile" className="flex items-center gap-3 p-3 text-slate-400 hover:text-white hover:bg-slate-800 rounded-xl transition-all text-xs font-bold uppercase tracking-wider">
                          <User size={16} /> My Profile
                        </Link>
                        {isAdmin && (
                          <Link href="/admin" className="flex items-center gap-3 p-3 text-amber-500 hover:bg-amber-500/5 rounded-xl transition-all text-xs font-bold uppercase tracking-wider">
                            <Shield size={16} /> Admin Panel
                          </Link>
                        )}
                        <button onClick={() => setShowLogoutModal(true)} className="w-full flex items-center gap-3 p-3 text-red-400 hover:bg-red-500/5 rounded-xl transition-all text-xs font-bold uppercase tracking-wider">
                          <LogOut size={16} /> Logout
                        </button>
                      </motion.div>
                    )}
                  </AnimatePresence>
                </div>

                <button onClick={() => setIsMobileMenuOpen(true)} className="md:hidden p-3 bg-slate-900 border border-slate-800 rounded-2xl text-slate-400">
                  <Menu size={20} />
                </button>
              </div>
            </motion.div>
          ) : (
            /* COMPACT SEARCH MODE */
            <motion.div
              key='search'
              ref={searchRef}
              initial={{ opacity: 0, scaleX: 0.9 }}
              animate={{ opacity: 1, scaleX: 1 }}
              exit={{ opacity: 0, scaleX: 0.9 }}
              className="w-full flex items-center gap-4 bg-slate-900 border border-slate-800 rounded-2xl px-6 py-1 relative shadow-2xl"
            >
              <Search size={18} className="text-emerald-500" />
              <input
                autoFocus
                value={query}
                onChange={(e) => setQuery(e.target.value)}
                placeholder="Search archives..."
                className="flex-1 bg-transparent border-none focus:ring-0 py-3 text-white placeholder:text-slate-600 font-serif italic text-base outline-none"
              />
              <button onClick={() => setIsSearchOpen(false)} className="p-2 hover:bg-slate-800 rounded-full transition-colors text-slate-500">
                <X size={20} />
              </button>

              {/* SCROLLABLE LIST SUGGESTIONS (Not Grid) */}
              <AnimatePresence>
                {query && (
                  <motion.div 
                    initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: 10 }}
                    className="absolute top-full left-0 w-full mt-2 bg-slate-900 border border-slate-800 rounded-2xl shadow-2xl overflow-y-auto max-h-64 z-50 divide-y divide-slate-800"
                  >
                    {searchLoading ? (
                      <div className="p-4 text-center text-slate-500 text-xs italic">Searching...</div>
                    ) : suggestions.length === 0 ? (
                      <div className="p-4 text-center text-slate-500 text-xs">No results found</div>
                    ) : (
                      suggestions.map((item) => (
                        <Link 
                          key={item.id} 
                          href={`/${item.type}s/${item.id}`}
                          onClick={() => {setIsSearchOpen(false); setQuery(""); setSuggestions([])}}
                          className="flex items-center justify-between px-5 py-3 hover:bg-emerald-500/5 transition-all group"
                        >
                          <div>
                            <p className="text-white text-sm font-bold group-hover:text-emerald-400">{item.label}</p>
                            <p className="text-[9px] uppercase text-slate-500 font-black tracking-widest">{item.type}</p>
                          </div>
                          <Feather size={12} className="text-slate-700 group-hover:text-emerald-500/50" />
                        </Link>
                      ))
                    )}
                  </motion.div>
                )}
              </AnimatePresence>
            </motion.div>
          )}
        </AnimatePresence>
      </div>

      {/* MOBILE MENU - TOP DOWN ANIMATION */}
      <AnimatePresence>
        {isMobileMenuOpen && (
          <>
            <motion.div 
              initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}
              onClick={() => setIsMobileMenuOpen(false)}
              className="fixed inset-0 bg-slate-950/60 backdrop-blur-sm z-[59]"
            />
            <motion.div
              initial={{ y: "-100%" }}
              animate={{ y: 0 }}
              exit={{ y: "-100%" }}
              transition={{ type: "tween", duration: 0.4 }}
              className="fixed top-0 left-0 w-full bg-slate-900 border-b border-slate-800 z-[60] px-8 py-10 shadow-2xl"
            >
              <div className="flex justify-between items-center mb-10">
                <span className="text-xl font-black text-white italic font-serif">Sukhan</span>
                <button onClick={() => setIsMobileMenuOpen(false)} className="p-3 bg-slate-800 rounded-xl text-white">
                  <X size={20} />
                </button>
              </div>
              <div className="flex flex-col gap-6">
                {links.map((link) => (
                  <Link key={link.name} href={link.href} onClick={() => setIsMobileMenuOpen(false)} className="text-2xl font-bold text-slate-300 hover:text-emerald-500">
                    {link.name}
                  </Link>
                ))}
              </div>
            </motion.div>
          </>
        )}
      </AnimatePresence>
      <AnimatePresence>
        {showLogoutModal && (
          <ConfirmModal
            title="Logout?"
            message="Kya aap apne account se logout karna chahte hain?"
            confirmText="Logout"
            onConfirm={handleLogout}
            onCancel={() => setShowLogoutModal(false)}
            variant="info"
            loading={loadingLogout}
          />
        )}
      </AnimatePresence>
    </nav>
  );
};

export default Navbar;