"use client";
import React, { useState, useEffect, useCallback } from 'react';
import { useInView } from 'react-intersection-observer';
import { motion, AnimatePresence } from 'framer-motion';
import { fetchAllPoems, fetchPoemsByCategory } from '@/services/poems.service';
import { fetchAllCategories } from '@/services/category.service';
import { Search, Loader2, Filter, ChevronDown } from 'lucide-react';
import PoemCard from '@/components/cards/PoemCard';
import { toast } from 'sonner';

type Poem = {
    _id: string;
    title: string;
    content: {
        hindi: string;
        roman: string;
    };
    poet?: {
        name: string;
    };
    category?: {
        name: string;
    };
};

type Category = {
    _id: string;
    name: string;
};

export default function PoemsPage() {
    const [poems, setPoems] = useState<Poem[]>([]);
    const [page, setPage] = useState(1);
    const [loading, setLoading] = useState(false);
    const [hasNext, setHasNext] = useState(true);
    const [categories, setCategories] = useState<Category[]>([]);
    const [activeCategory, setActiveCategory] = useState("All");
    const [isFilterOpen, setIsFilterOpen] = useState(false);
    const [searchQuery, setSearchQuery] = useState("");
    // Intersection Observer hook
    const { ref, inView } = useInView({ threshold: 0.1 });

    const handleShare = async (e: React.MouseEvent, id: string, title: string) => {
        e.preventDefault(); 
        const shareUrl = `${window.location.origin}/poems/${id}`;

        if (navigator.share) {
        try {
            await navigator.share({
            title: title,
            text: `Kulliyat-e-Sukhan par ye khoobsurat kalaam padhein: "${title}"`,
            url: shareUrl,
            });
        } catch (err) {
            if ((err as Error).name !== 'AbortError') {
            toast.error("Problem in sharing the poem!");
            }
        }
        } else {
        try {
            await navigator.clipboard.writeText(shareUrl);
            toast.success("Link copied to clipboard!");
        } catch (err) {
            toast.error("Link not copied!");
        }
        }
    };

    useEffect(() => {
        const loadCategories = async () => {
            const res = await fetchAllCategories();
            if (res?.categories) setCategories(res.categories);
        };
        loadCategories();
    }, []);


    // Load Data Function
    const loadMorePoems = useCallback(async (pageNum: number, categoryId: string, isReset: boolean) => {
        if (loading) return;
        setLoading(true);

        try {
            const res = categoryId === 'All'
                ? await fetchAllPoems(pageNum)
                : await fetchPoemsByCategory(categoryId, pageNum);

            if (res && res.poems) {
                const validPoems = res.poems.filter((p: Poem) => p && p._id);
                setPoems(prev => isReset ? validPoems : [...prev, ...validPoems]);
                setHasNext(res.pagination?.hasNext ?? false);
                setPage(res.pagination?.currentPage + 1);
            }
        } catch (error) {
            console.log("Error Loading poems: ", error)
        } finally {
            setLoading(false);
        }
    }, [loading]);


    useEffect(() => {
        setPoems([]);
        setPage(1);
        setHasNext(true);
        loadMorePoems(1, activeCategory, true)
    }, [activeCategory]);


    // Trigger when scroll hits bottom
    useEffect(() => {
        if (inView && hasNext && !loading && page > 1) {
            loadMorePoems(page, activeCategory, false);
        }
    }, [inView, hasNext, loading, page, activeCategory, loadMorePoems]);

    return (
        <main className="bg-slate-950 text-slate-200 min-h-screen">
            {/* HEADER SECTION */}
            <header className="py-20 px-6 border-b border-slate-800/50 bg-slate-900/20">
                <div className="max-w-7xl mx-auto">
                    <div className="inline-flex items-center gap-2 px-4 py-1.5 rounded-full bg-emerald-500/10 border border-emerald-500/20 text-emerald-400 text-[10px] font-black uppercase tracking-widest mb-6">
                        Explore the Archives
                    </div>
                    <h1 className="text-5xl md:text-7xl font-black text-white mb-4">
                        Kulliyat-e-<span className="text-emerald-500 italic font-medium">Sukhan</span>
                    </h1>
                    <p className="text-slate-500 font-serif italic text-lg max-w-xl">
                        A timeless collection of Ghazals and Nazms, curated for the modern soul.
                    </p>
                </div>
            </header>

            {/* 2. FILTERS & SEARCH SECTION */}
            <section className="sticky top-0 z-30 bg-slate-950/80 backdrop-blur-md border-b border-slate-800/50 py-6 px-6">
                <div className="max-w-7xl mx-auto flex flex-col md:flex-row justify-between items-center gap-6">

                    {/* LEFT: DROPDOWN FILTER */}
                    <div className="relative w-full md:w-auto">
                        <button
                            onClick={() => setIsFilterOpen(!isFilterOpen)}
                            className="flex items-center justify-between gap-4 px-6 py-3 bg-slate-900 border border-slate-800 rounded-2xl text-[10px] font-black uppercase tracking-[0.2em] hover:border-emerald-500/50 transition-all text-white w-full md:w-64"
                        >
                            <div className="flex items-center gap-3">
                                <Filter size={14} className="text-emerald-500" />
                                <span>{activeCategory === "All" ? "Filter Category" : categories.find(c => c._id === activeCategory)?.name || "Category"}</span>
                            </div>
                            <ChevronDown size={14} className={`text-slate-500 transition-transform duration-300 ${isFilterOpen ? 'rotate-180' : ''}`} />
                        </button>

                        <AnimatePresence>
                            {isFilterOpen && (
                                <>
                                    {/* Overlay to close dropdown */}
                                    <div className="fixed inset-0 z-40" onClick={() => setIsFilterOpen(false)} />

                                    <motion.div
                                        initial={{ opacity: 0, y: 10, scale: 0.95 }}
                                        animate={{ opacity: 1, y: 0, scale: 1 }}
                                        exit={{ opacity: 0, y: 10, scale: 0.95 }}
                                        className="absolute top-full left-0 mt-3 w-full md:w-64 bg-slate-900 border border-slate-800 rounded-[1.5rem] p-2 shadow-2xl z-50 overflow-hidden backdrop-blur-xl"
                                    >
                                        <button
                                            onClick={() => { setActiveCategory("All"); setIsFilterOpen(false); }}
                                            className={`w-full text-left px-5 py-3 rounded-xl text-[10px] font-black uppercase tracking-widest transition-all
                                                ${activeCategory === "All" ? "bg-emerald-500/10 text-emerald-400" : "text-slate-500 hover:bg-slate-800 hover:text-slate-200"}`}
                                        >
                                            All Categories
                                        </button>
                                        {categories.filter(c => c.name !== 'Other').map((cat) => (
                                            <button
                                                key={cat._id}
                                                onClick={() => {
                                                    setActiveCategory(cat._id);
                                                    setIsFilterOpen(false);
                                                }}
                                                className={`w-full text-left px-5 py-3 rounded-xl text-[10px] font-black uppercase tracking-widest transition-all
                                                    ${activeCategory === cat._id ? "bg-emerald-500/10 text-emerald-400" : "text-slate-500 hover:bg-slate-800 hover:text-slate-200"}`}
                                            >
                                                {cat.name}
                                            </button>
                                        ))}
                                    </motion.div>
                                </>
                            )}
                        </AnimatePresence>
                    </div>

                    {/* RIGHT: SEARCH BAR */}
                    <div className="relative w-full md:w-80 group">
                        <Search className="absolute left-5 top-1/2 -translate-y-1/2 text-slate-500 group-focus-within:text-emerald-500 transition-colors" size={16} />
                        <input
                            type="text"
                            value={searchQuery}
                            onChange={(e) => setSearchQuery(e.target.value)}
                            placeholder="Search verses or titles..."
                            className="w-full bg-slate-900 border border-slate-800 rounded-2xl py-3.5 pl-14 pr-6 text-sm text-slate-200 placeholder:text-slate-600 focus:outline-none focus:border-emerald-500/50 focus:ring-1 focus:ring-emerald-500/20 transition-all shadow-inner"
                        />
                    </div>
                </div>
            </section>

            {/* INFINITE GRID */}
            <section className="py-16 px-6">
                <div className="max-w-7xl mx-auto">
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
                        <AnimatePresence>
                            {poems?.map((p) => (
                                <PoemCard 
                                    key={p._id} 
                                    p={p} 
                                    onShare={(e, id, title) => handleShare(e, id, title)} />
                            ))}
                        </AnimatePresence>
                    </div>

                    {/* LOADING INDICATOR / OBSERVER TARGET */}
                    <div ref={ref} className="py-20 flex justify-center items-center">
                        {loading ? (
                            <div className="flex flex-col items-center gap-4">
                                <Loader2 className="text-emerald-500 animate-spin" size={32} />
                                <p className="text-[10px] font-black text-slate-500 uppercase tracking-[0.3em]">
                                    Fetching more verses...
                                </p>
                            </div>
                        ) : !hasNext && (
                            <p className="text-slate-600 font-serif italic">
                                You have reached the end of the collection.
                            </p>
                        )}
                    </div>
                </div>
            </section>
        </main>
    );
}