"use client";

import React, { useState, useEffect, useCallback } from 'react';
import { useInView } from 'react-intersection-observer';
import { motion, AnimatePresence } from 'framer-motion';
import { fetchAllPoets, fetchPoetsByEra } from '@/services/poets.service';
import { Feather, ArrowRight, Loader2, Search, User, Globe, Calendar, ChevronDown, Filter } from 'lucide-react';
import Link from 'next/link';
import PoetCard from '@/components/cards/PoetCard'

// Types based on your Mongoose Schema
type Poet = {
  _id: string;
  name: string;
  bio: string;
  era: "Classical" | "Modern" | "Contemporary";
  country: string;
  birthYear?: number;
  deathYear?: number;
  image?: string;
  popular: boolean;
};


export default function PoetsPage() {
  const [poets, setPoets] = useState<Poet[]>([]);
  const [page, setPage] = useState(1);
  const [loading, setLoading] = useState(false);
  const [hasNext, setHasNext] = useState(true);
  const [activeEra, setActiveEra] = useState("All");
  const [isFilterOpen, setIsFilterOpen] = useState(false);
  const [searchQuery, setSearchQuery] = useState("");

  const eras = ["All", "Classical", "Modern", "Contemporary"];

  const { ref, inView } = useInView({ threshold: 0.1 });


  const handleShare = async (e: React.MouseEvent, id: string, name: string) => {
    e.preventDefault(); // Link par click hone se rokne ke liye
    const shareUrl = `${window.location.origin}/poets/${id}`;

    if (navigator.share) {
      try {
        await navigator.share({
          title: name,
          text: `Check out the profile of ${name} on Mushaheer-e-Sukhan`,
          url: shareUrl,
        });
      } catch (err) {
        console.log("Error sharing", err);
      }
    } else {
      // Fallback: Agar browser share support nahi karta toh clipboard mein copy kar dein
      await navigator.clipboard.writeText(shareUrl);
      alert("Link copied to clipboard!");
    }
  };

  const loadMorePoets = useCallback(async (pageNum: number, era: string, isReset: boolean) => {
    if (loading) return;
    setLoading(true);

    try {
      const res = era === "All"
        ? await fetchAllPoets(pageNum)
        : await fetchPoetsByEra(era, pageNum);

      if (res && res.poets) {
        setPoets(prev => isReset ? res.poets : [...prev, ...res.poets]);
        setHasNext(res.pagination?.hasNext ?? false);
        setPage(res.pagination?.currentPage + 1);
      }
    } catch (error) {
      console.error("Error loading poets:", error);
    } finally {
      setLoading(false);
    }
  }, [loading]);

  useEffect(() => {
    setPoets([]);
    setPage(1);
    setHasNext(true);
    loadMorePoets(1, activeEra, true);
  }, [activeEra]);

  useEffect(() => {
    if (inView && hasNext && !loading && page > 1) {
      loadMorePoets(page, activeEra, false);
    }
  }, [inView, hasNext]);

  return (
    <main className="bg-slate-950 text-slate-200 min-h-screen">

      {/* 1. PREMIUM HEADER */}
      <header className="relative py-24 px-6 overflow-hidden border-b border-slate-800/50">
        <div className="absolute top-0 left-0 w-[500px] h-[500px] bg-emerald-500/5 blur-[120px] -z-10 rounded-full" />

        <div className="max-w-7xl mx-auto">
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.6 }}
          >
            <div className="inline-flex items-center gap-2 px-4 py-1.5 rounded-full bg-emerald-500/10 border border-emerald-500/20 text-emerald-400 text-[10px] font-black uppercase tracking-widest mb-8">
              <span className="w-2 h-2 rounded-full bg-emerald-500 animate-pulse" />
              Sadiyon ki Meeras
            </div>
            <h1 className="text-6xl md:text-8xl font-black text-white leading-tight mb-6">
              Mushaheer-e-<span className="text-emerald-500 italic font-medium">Sukhan</span>
            </h1>
            <p className="text-lg text-slate-400 max-w-2xl font-serif italic leading-relaxed">
              Discover the legendary architects of Urdu literature. From classical maestros to modern visionaries.
            </p>
          </motion.div>
        </div>
      </header>

      {/* 2. FILTERS SECTION */}
      <section className="sticky top-0 z-30 bg-slate-950/80 backdrop-blur-md border-b border-slate-800/50 py-6 px-6">
        <div className="max-w-7xl mx-auto flex flex-col md:flex-row justify-between items-center gap-6">
          <div className="relative">
            {/* Trigger Button */}
            <button
              onClick={() => setIsFilterOpen(!isFilterOpen)}
              className="flex items-center gap-3 px-6 py-3 bg-slate-900 border border-slate-800 rounded-2xl text-xs font-black uppercase tracking-widest hover:border-emerald-500/50 transition-all text-white"
            >
              <Filter size={14} className="text-emerald-500" />
              {activeEra === "All" ? "Filter by Era" : activeEra}
              <ChevronDown size={14} className={`transition-transform ${isFilterOpen ? 'rotate-180' : ''}`} />
            </button>

            {/* Dropdown Menu */}
            <AnimatePresence>
              {isFilterOpen && (
                <motion.div
                  initial={{ opacity: 0, y: 10 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, y: 10 }}
                  className="absolute top-full left-0 mt-2 w-56 bg-slate-900 border border-slate-800 rounded-2xl p-2 shadow-2xl z-50 overflow-hidden"
                >
                  {eras.map((era) => (
                    <button
                      key={era}
                      onClick={() => {
                        setActiveEra(era);
                        setIsFilterOpen(false);
                      }}
                      className={`w-full text-left px-4 py-3 rounded-xl text-[10px] font-black uppercase tracking-widest transition-colors
                      ${activeEra === era ? "bg-emerald-500/10 text-emerald-400" : "text-slate-500 hover:bg-slate-800 hover:text-slate-200"}`}
                    >
                      {era}
                    </button>
                  ))}
                </motion.div>
              )}
            </AnimatePresence>
          </div>

          <div className="relative w-full md:w-72">
            <Search className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-500" size={16} />
            <input
              type="text"
              placeholder="Search shayar..."
              className="w-full bg-slate-900 border border-slate-800 rounded-2xl py-3 pl-12 pr-4 text-sm focus:outline-none focus:border-emerald-500/50 transition-all"
            />
          </div>
        </div>
      </section>

      {/* 3. POETS GRID */}
      <section className="py-16 px-6">
        <div className="max-w-7xl mx-auto">
          <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
            <AnimatePresence>
              {poets.map((poet, i) => (
                <PoetCard key={poet._id} poet={poet} onShare={(e, id, name) => handleShare(e, id, name)} />
              ))}
            </AnimatePresence>
          </div>

          {/* 4. INFINITE LOADER */}
          <div ref={ref} className="py-24 flex justify-center items-center">
            {loading ? (
              <div className="flex flex-col items-center gap-4">
                <Loader2 className="text-emerald-500 animate-spin" size={40} />
                <p className="text-[10px] font-black text-slate-500 uppercase tracking-[0.4em] animate-pulse">
                  Finding more souls...
                </p>
              </div>
            ) : (
              !hasNext && (
                <div className="flex flex-col items-center text-center gap-4 opacity-40">
                  <Feather className="text-slate-600" />
                  <p className="text-slate-600 font-serif italic">
                    The assembly ends here. More legends coming soon.
                  </p>
                </div>
              )
            )}
          </div>
        </div>
      </section>
    </main>
  );
}