"use client";

import React, { use, useState, useEffect, useCallback } from "react";
import { motion } from "framer-motion";
import { 
  Feather, 
  MapPin, 
  Calendar, 
  Quote, 
  BookOpen, 
  ChevronRight, 
  History,
  ShieldCheck,
  Heart,
  Search,
  Filter,
  ChevronDown
} from "lucide-react";
import Link from "next/link";
import { fetchPoetById } from "@/services/poets.service";
import { fetchPoemsByPoet } from "@/services/poems.service";
import { useInView } from "react-intersection-observer";
import { fetchAllCategories } from "@/services/category.service";


interface PageProps {
  params: Promise<{ poetId: string }>;
}

export default function PoetProfile({ params }: PageProps) {
  const { poetId } = use(params);
  const [poet, setPoet] = useState<any>(null);
  const [poems, setPoems] = useState<any[]>([]);
  const [page, setPage] = useState(1);
  const [loading, setLoading] = useState(false);
  const [hasMore, setHasMore] = useState(true);
  const [categories, setCategories] = useState<any[]>([]);
  const [activeCategory, setActiveCategory] = useState("All");
  const [searchQuery, setSearchQuery] = useState("");
  const [isFilterOpen, setIsFilterOpen] = useState(false);

  // Intersection Observer for the bottom element
  const { ref, inView } = useInView({
    threshold: 0,
  });

  const loadMorePoems = useCallback(async (pageNum: number, isReset: boolean) => {
    if (loading) return;
    setLoading(true);

    try {
      const res = await fetchPoemsByPoet(poetId, pageNum);

      if (res && res.poems) {
        setPoems(prev => isReset ? res.poems : [...prev, ...res.poems]);
        setHasMore(res.pagination?.hasNext ?? false);
        setPage(res.pagination?.currentPage + 1);
      }

    } catch (error) {
      console.error("Error fetching poems:", error);
    } finally {
      setLoading(false);
    }
  }, [poetId, loading]);

  useEffect(() => {
    setPoems([]);
    setPage(1);
    setHasMore(true);

    loadMorePoems(1, true);
  }, [poetId]);

  useEffect(() => {
    const initData = async () => {
      const poetData = await fetchPoetById(poetId);
      if (poetData) setPoet(poetData.poet);

      const catData = await fetchAllCategories();
      if (catData?.categories) {
        setCategories(catData.categories.filter((c: any) => c.name !== 'Other'));
      }
    };
    initData();
  }, [poetId]);

  useEffect(() => {
    if (inView && hasMore && !loading && page > 1) {
      loadMorePoems(page, false);
    }
  }, [inView, hasMore, loading, page, loadMorePoems]);

  const filteredPoems = poems.filter((poem) => {
    // Category match check
    const matchesCategory = activeCategory === "All" || poem.category?._id === activeCategory;
    
    // Search query match check
    const matchesSearch = poem.title.toLowerCase().includes(searchQuery.toLowerCase());

    return matchesCategory && matchesSearch;
  });

  if (!poet) return null;
  
  return (
    <div className="min-h-screen bg-[#020617] text-slate-200">
      {/* --- HERO SECTION --- */}
      <div className="relative h-[80vh] md:h-[70vh] w-full overflow-hidden">
        {/* Cinematic Overlay */}
        <div className="absolute inset-0 bg-gradient-to-b from-transparent via-slate-950/70 to-[#020617] z-10" />
        <img 
          src={poet?.image} 
          alt={poet?.name} 
          className="w-full h-full object-cover opacity-30 scale-110 blur-md"
        />
        
        <div className="absolute bottom-0 left-0 w-full z-20 px-6 pb-12">
          <div className="max-w-6xl mx-auto">
            <motion.div 
              initial={{ opacity: 0, y: 30 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.6 }}
              className="flex flex-col md:flex-row items-end gap-6 md:gap-8"
            >
              {/* Profile Card Overlay */}
              <div className="w-44 h-60 md:w-56 md:h-72 rounded-3xl border-2 border-emerald-500/30 overflow-hidden shadow-[0_0_50px_-12px_rgba(16,185,129,0.3)] bg-slate-900 rotate-[-1deg]">
                <img src={poet?.image} className="w-full h-full object-cover" alt="Poet Portrait" />
              </div>
              
              <div className="flex-1">
                <div className="flex items-center gap-3 mb-3">
                  <span className="px-3 py-1 bg-emerald-500/10 border border-emerald-500/20 rounded-full text-emerald-400 text-[10px] font-black uppercase tracking-widest">
                    {poet?.era} Era
                  </span>
                  {poet?.popular && (
                    <span className="text-amber-500 flex items-center gap-1 text-[10px] font-black uppercase tracking-widest">
                      <Feather size={12} /> Featured
                    </span>
                  )}
                </div>
                <h1 className="text-5xl md:text-7xl font-serif italic font-bold text-white mb-4 tracking-tight">
                  {poet?.name}
                </h1>
                <div className="flex flex-wrap gap-6 text-slate-400 text-sm font-medium">
                  <span className="flex items-center gap-2">
                    <MapPin size={16} className="text-emerald-500" /> {poet?.country}
                  </span>
                  <span className="flex items-center gap-2">
                    <History size={16} className="text-emerald-500" /> 
                    {poet?.birthYear} — {poet?.deathYear || "Present"}
                  </span>
                </div>
              </div>
            </motion.div>
          </div>
        </div>
      </div>

      {/* --- SEARCH & FILTER BAR --- */}
<div className="sticky top-0 z-30 bg-[#020617]/80 backdrop-blur-md border-y border-slate-800/50 py-4 px-6 mb-12">
  <div className="max-w-6xl mx-auto flex flex-col md:flex-row gap-4 items-center justify-between">
    
    {/* SEARCH INPUT */}
    <div className="relative w-full md:max-w-md group">
      <Search className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-500" size={16} />
      <input 
        type="text"
        placeholder="Search in this collection..."
        value={searchQuery}
        onChange={(e) => setSearchQuery(e.target.value)}
        className="w-full bg-slate-900/50 border border-slate-800 rounded-xl py-2.5 pl-12 pr-4 text-sm focus:outline-none focus:border-emerald-500/50 transition-all"
      />
    </div>

    {/* CATEGORY FILTER */}
    <div className="relative w-full md:w-64">
      <button 
        onClick={() => setIsFilterOpen(!isFilterOpen)}
        className="w-full flex items-center justify-between px-5 py-2.5 bg-slate-900/50 border border-slate-800 rounded-xl text-[10px] font-black uppercase tracking-widest text-white"
      >
        <span className="flex items-center gap-2">
          <Filter size={12} className="text-emerald-500" />
          {activeCategory === "All" ? "All Categories" : categories.find(c => c._id === activeCategory)?.name}
        </span>
        <ChevronDown size={14} className={isFilterOpen ? 'rotate-180' : ''} />
      </button>

      {isFilterOpen && (
        <div className="absolute top-full right-0 mt-2 w-full bg-slate-900 border border-slate-800 rounded-xl p-1 z-50">
          <button onClick={() => { setActiveCategory("All"); setIsFilterOpen(false); }} className="w-full text-left px-4 py-2 hover:bg-emerald-500/10 rounded-lg text-[10px] font-bold uppercase">All</button>
          {categories.map(cat => (
            <button key={cat._id} onClick={() => { setActiveCategory(cat._id); setIsFilterOpen(false); }} className="w-full text-left px-4 py-2 hover:bg-emerald-500/10 rounded-lg text-[10px] font-bold uppercase">
              {cat.name}
            </button>
          ))}
        </div>
      )}
    </div>
  </div>
</div>

      {/* --- CONTENT SECTION --- */}
      <main className="max-w-6xl mx-auto px-6 grid md:grid-cols-3 gap-16 mt-16">
        
        {/* LEFT: BIO & POEMS */}
        <div className="md:col-span-2 space-y-16">
          <section>
            <div className="flex items-center gap-3 mb-8">
              <Quote className="text-emerald-500/40 rotate-180" size={40} />
              <h2 className="text-3xl font-serif italic text-white">Biography</h2>
            </div>
            <p className="text-slate-400 leading-relaxed text-xl font-light italic border-l-2 border-emerald-500/20 pl-8">
              {poet?.bio}
            </p>
          </section>

          <section>
            <div className="flex items-center justify-between mb-10">
              <div className="flex items-center gap-3">
                <BookOpen className="text-emerald-500" size={24} />
                <h2 className="text-2xl font-serif text-white">Poetic Works</h2>
              </div>
              <span className="text-[10px] font-black uppercase tracking-widest text-slate-600 px-3 py-1 border border-slate-800 rounded-lg">
                {poems?.length} Items
              </span>
            </div>

            <div className="grid gap-4">
              {filteredPoems.length > 0 ? (
                filteredPoems?.map((poem, index) => (
                  <motion.div
                    key={poem._id}
                    initial={{ opacity: 0, x: -20 }}
                    whileInView={{ opacity: 1, x: 0 }}
                    viewport={{ once: true }}
                    transition={{ delay: index * 0.1 }}
                  >
                    <Link 
                      href={`/poems/${poem._id}`}
                      className="group flex items-center justify-between p-6 bg-slate-900/30 border border-slate-800 rounded-2xl hover:border-emerald-500/40 transition-all hover:bg-slate-900/60"
                    >
                      <div className="flex items-center gap-6">
                        <span className="text-slate-800 font-serif text-2xl group-hover:text-emerald-500/20 transition-colors">0{index + 1}</span>
                        <div>
                            <h3 className="text-white font-bold group-hover:text-emerald-400 transition-colors text-lg mb-1">
                              {poem?.title}
                            </h3>
                            <p className="text-[10px] font-black uppercase tracking-[0.2em] text-slate-500">
                              {poem?.type}
                            </p>
                        </div>
                      </div>
                      <div className="flex items-center gap-6">
                        <div className="hidden sm:flex items-center gap-2 text-slate-600">
                            <Heart size={14} />
                            <span className="text-xs font-medium">{poem.likes}</span>
                        </div>
                        <ChevronRight className="text-slate-700 group-hover:text-emerald-500 transform group-hover:translate-x-1 transition-all" />
                      </div>
                    </Link>
                  </motion.div>
                ))
              ) : (
                <div className="text-center py-10 border border-dashed border-slate-800 rounded-2xl">
                  <p className="text-slate-500 italic font-serif">No poems found matching your criteria.</p>
                </div>
              )}
            </div>
          </section>
        </div>

        {/* RIGHT: SIDEBAR DETAILS */}
        <div className="space-y-8">
          <div className="p-8 bg-slate-900/40 border border-slate-800 rounded-[2.5rem] sticky top-28 backdrop-blur-sm">
            <h3 className="text-emerald-500 text-[10px] font-black uppercase tracking-[0.3em] mb-8 text-center border-b border-emerald-500/10 pb-4">
              Archive Details
            </h3>
            
            <div className="space-y-8">
              <div className="flex items-center gap-4">
                 <div className="w-12 h-12 rounded-2xl bg-emerald-500/10 flex items-center justify-center text-emerald-500 shadow-inner">
                    <ShieldCheck size={20} />
                 </div>
                 <div>
                    <p className="text-white font-bold text-sm tracking-wide">
                      {poet?.isActive ? "Verified Profile" : "Archived"}
                    </p>
                    <p className="text-[9px] text-slate-500 uppercase font-black">Status</p>
                 </div>
              </div>

              <div className="flex items-center gap-4">
                 <div className="w-12 h-12 rounded-2xl bg-amber-500/10 flex items-center justify-center text-amber-500 shadow-inner">
                    <Calendar size={20} />
                 </div>
                 <div>
                    <p className="text-white font-bold text-sm tracking-wide">
                      {poet?.birthYear} — {poet?.deathYear || "Present"}
                    </p>
                    <p className="text-[9px] text-slate-500 uppercase font-black">Life Span</p>
                 </div>
              </div>

              <div className="pt-8 border-t border-slate-800">
                <button className="w-full py-4 bg-emerald-600 hover:bg-emerald-500 text-white rounded-2xl text-[10px] font-black uppercase tracking-widest transition-all shadow-[0_10px_20px_-10px_rgba(16,185,129,0.5)]">
                  Subscribe to Collection
                </button>
                <p className="text-center text-[9px] text-slate-600 mt-4 uppercase font-bold tracking-tighter">
                  Poet ID: {poetId}
                </p>
              </div>
            </div>
          </div>

          <div className="p-8 bg-gradient-to-br from-emerald-500/10 to-transparent border border-emerald-500/10 rounded-[2rem] relative overflow-hidden group">
             <Quote className="absolute -right-4 -bottom-4 text-emerald-500/5 rotate-12 transition-transform group-hover:scale-110" size={120} />
             <p className="text-slate-400 text-sm italic relative z-10 leading-relaxed">
               "Ham ne jo bhulaya hai, wahi hamara asasa hai."
             </p>
          </div>
        </div>

      </main>
    </div>
  );
}