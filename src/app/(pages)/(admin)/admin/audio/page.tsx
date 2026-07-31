"use client";
import React, { useState, useEffect, useCallback, useRef } from "react";
import { useInView } from "react-intersection-observer";
import { 
    Search, Music, Trash2, Filter, Loader2, 
    ChevronDown, Play, Pause, Youtube, CheckCircle2, AlertCircle 
} from "lucide-react";
import { motion, AnimatePresence } from "framer-motion";
import { fetchAllPoems, fetchPoemsByCategory, deletePoemAudio } from "@/services/poems.service";
import { fetchAllCategories } from "@/services/category.service";
import AudioModal from "@/components/admin/modals/AudioModal";
import ConfirmModal from "@/components/ConfirmModal"; // Aapka custom modal
import { toast } from "sonner";

export default function AdminAudioPage() {
    // --- Data States ---
    const [poems, setPoems] = useState<any[]>([]);
    const [categories, setCategories] = useState<any[]>([]);
    
    // --- Pagination & Loading ---
    const [page, setPage] = useState(1);
    const [loading, setLoading] = useState(false);
    const [hasNext, setHasNext] = useState(true);
    const [actionLoading, setActionLoading] = useState(false); // Delete processing ke liye
    
    // --- Filter States ---
    const [activeCategory, setActiveCategory] = useState("All");
    const [isFilterOpen, setIsFilterOpen] = useState(false);
    const [searchQuery, setSearchQuery] = useState("");

    // --- Audio Player State ---
    const [playingId, setPlayingId] = useState<string | null>(null);
    const audioRef = useRef<HTMLAudioElement | null>(null);

    // --- Modal States ---
    const [selectedPoem, setSelectedPoem] = useState<any>(null);
    const [isModalOpen, setIsModalOpen] = useState(false);
    
    // --- Delete Confirmation State ---
    const [poemToDelete, setPoemToDelete] = useState<string | null>(null);

    const { ref, inView } = useInView({ threshold: 0.1 });

    // 1. Load Categories
    useEffect(() => {
        const loadMetadata = async () => {
            try {
                const catRes = await fetchAllCategories();
                if (catRes?.categories) setCategories(catRes.categories);
            } catch (err) { console.error(err); }
        };
        loadMetadata();
    }, []);

    // 2. Fetch Poems Logic
    const loadPoems = useCallback(async (pageNum: number, categoryId: string, isReset: boolean) => {
        if (loading) {
            return;
        }
        setLoading(true);
        try {
            const res = categoryId === "All"
                ? await fetchAllPoems(pageNum)
                : await fetchPoemsByCategory(categoryId, pageNum);


            if (res && res.poems) {
                setPoems(prev => isReset ? res.poems : [...prev, ...res.poems]);
                setHasNext(res.pagination?.hasNext ?? false);
                setPage(pageNum + 1);
            }
        } catch (error) {
            console.error("Data fetch failed:", error);
            toast.error("Data fetch failed");
        } finally {
            setLoading(false);
        }
    }, []);

    useEffect(() => {
        setPoems([]);
        setPage(1);
        setHasNext(true);
        loadPoems(1, activeCategory, true);
    // eslint-disable-next-line react-hooks/exhaustive-deps
    }, [activeCategory]);

    useEffect(() => {
        if (inView && hasNext && !loading && page > 1) {
            loadPoems(page, activeCategory, false);
        }
    // eslint-disable-next-line react-hooks/exhaustive-deps
    }, [inView, hasNext, loading, page, activeCategory]);

    // Audio Playback Handler
    const togglePlay = (poemId: string, url: string) => {
        if (playingId === poemId) {
            audioRef.current?.pause();
            setPlayingId(null);
        } else {
            if (audioRef.current) {
                audioRef.current.src = url;
                audioRef.current.play();
                setPlayingId(poemId);
            }
        }
    };

    // Actual Delete Function
    const executeDeleteAudio = async () => {
        if (!poemToDelete) return;
        
        setActionLoading(true);
        try {
            await deletePoemAudio(poemToDelete);
            toast.success("Audio track hazf kar diya gaya.");
            setPoems(prev => prev.map(p => 
                p._id === poemToDelete ? { ...p, hasAudio: false, audioUrl: null } : p
            ));
        } catch (err) { 
            toast.error("Audio delete karne mein masla hua."); 
        } finally {
            setActionLoading(false);
            setPoemToDelete(null); // Modal close
        }
    };

    const filteredPoems = poems.filter((p: any) => 
        p.title.toLowerCase().includes(searchQuery.toLowerCase()) ||
        p.poet?.name.toLowerCase().includes(searchQuery.toLowerCase())
    );

    return (
        <div className="space-y-8 pb-20 min-h-screen bg-[#0a0a0a] text-zinc-300">
            <audio ref={audioRef} onEnded={() => setPlayingId(null)} />

            {/* HEADER */}
            <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
                <div>
                    <h2 className="text-3xl font-bold text-white font-serif tracking-tight">Audio Engine</h2>
                    <p className="text-zinc-500 text-[10px] uppercase tracking-widest font-black mt-1">
                        Sukhan Audio Pipeline
                    </p>
                </div>
            </div>

            {/* STICKY FILTER & SEARCH */}
            <div className="flex flex-col md:flex-row gap-3 items-center bg-zinc-900/40 p-3 rounded-[2rem] border border-white/5 sticky top-0 z-40 backdrop-blur-md">
                <div className="relative w-full md:w-auto md:min-w-[180px] shrink-0">
                    <button
                        onClick={() => setIsFilterOpen(!isFilterOpen)}
                        className="w-full flex items-center justify-between gap-3 px-4 py-2.5 bg-black/40 border border-white/10 rounded-xl text-[10px] font-black uppercase text-zinc-300 hover:border-indigo-500/30 transition-all"
                    >
                        <span className="flex items-center gap-2 truncate">
                            <Filter size={14} className="text-indigo-500 shrink-0" />
                            <span className="truncate">
                                {activeCategory === "All" ? "All Categories" : categories.find(c => c._id === activeCategory)?.name}
                            </span>
                        </span>
                        <ChevronDown size={14} className={`shrink-0 transition-transform ${isFilterOpen ? 'rotate-180' : ''}`} />
                    </button>

                    <AnimatePresence>
                        {isFilterOpen && (
                            <>
                                <div className="fixed inset-0 z-40" onClick={() => setIsFilterOpen(false)} />
                                <motion.div
                                    initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: 10 }}
                                    className="absolute top-full left-0 mt-2 w-full min-w-[200px] bg-black border border-white/10 rounded-2xl p-2 shadow-2xl z-50 overflow-hidden backdrop-blur-xl"
                                >
                                    <button onClick={() => { setActiveCategory("All"); setIsFilterOpen(false); }}
                                        className={`w-full text-left px-4 py-2 rounded-lg text-[10px] font-bold uppercase mb-1 transition-colors ${activeCategory === "All" ? 'bg-indigo-500/10 text-indigo-400' : 'text-zinc-500 hover:bg-white/5'}`}>
                                        All
                                    </button>
                                    <div className="max-h-60 overflow-y-auto custom-scrollbar">
                                        {categories.map((cat) => (
                                            <button key={cat._id} onClick={() => { setActiveCategory(cat._id); setIsFilterOpen(false); }}
                                                className={`w-full text-left px-4 py-2 rounded-lg text-[10px] font-bold uppercase mb-1 transition-colors ${activeCategory === cat._id ? 'bg-indigo-500/10 text-indigo-400' : 'text-zinc-500 hover:bg-white/5'}`}>
                                                {cat.name}
                                            </button>
                                        ))}
                                    </div>
                                </motion.div>
                            </>
                        )}
                    </AnimatePresence>
                </div>

                <div className="relative flex-1 w-full group">
                    <Search size={16} className="absolute left-4 top-1/2 -translate-y-1/2 text-zinc-600 group-focus-within:text-indigo-500 transition-colors" />
                    <input
                        value={searchQuery}
                        onChange={(e) => setSearchQuery(e.target.value)}
                        placeholder="Search by title or poet..."
                        className="w-full bg-black/20 border border-white/10 rounded-xl py-2.5 pl-12 pr-4 text-sm text-white focus:border-indigo-500/50 outline-none transition-all placeholder:text-zinc-700"
                    />
                </div>
            </div>

            {/* TABLE */}
            <div className="bg-zinc-900/20 rounded-[2.5rem] border border-white/5 shadow-inner overflow-hidden flex flex-col h-[600px]">
                <div className="overflow-y-auto flex-1 custom-scrollbar">
                    <table className="w-full text-left border-separate border-spacing-0">
                        <thead className="bg-white/[0.02] border-b border-white/5 sticky top-0 z-10">
                            <tr>
                                <th className="p-6 text-[10px] font-black uppercase text-zinc-500 tracking-widest">Poem</th>
                                {/* <th className="p-6 text-[10px] font-black uppercase text-zinc-500 tracking-widest">Status</th> */}
                                <th className="p-6 text-[10px] font-black uppercase text-zinc-500 tracking-widest text-right">Actions</th>
                            </tr>
                        </thead>
                        <tbody className="divide-y divide-white/5">
                            {filteredPoems.map((poem) => (
                                <tr key={poem._id} className="hover:bg-white/[0.01] transition-colors group">
                                    <td className="p-6">
                                        <div className="flex items-center gap-4">
                                            {poem.hasAudio ? (
                                                <button 
                                                    onClick={() => togglePlay(poem._id, poem.audioUrl)}
                                                    className={`w-10 h-10 rounded-full flex items-center justify-center transition-all ${playingId === poem._id ? 'bg-indigo-500 text-white animate-pulse' : 'bg-white/5 text-zinc-400 hover:bg-white/10'}`}
                                                >
                                                    {playingId === poem._id ? <Pause size={16} /> : <Play size={16} className="ml-1" />}
                                                </button>
                                            ) : (
                                                <div className="w-10 h-10 rounded-full bg-zinc-800/50 flex items-center justify-center text-zinc-700">
                                                    <Music size={16} />
                                                </div>
                                            )}
                                            <div>
                                                <p className="text-sm font-bold text-zinc-200">{poem.title}</p>
                                                <p className="text-[10px] text-zinc-500 italic">
                                                    {poem.poet?.name}
                                                </p>
                                            </div>
                                        </div>
                                    </td>
                                    {/* <td className="p-6">
                                        {poem.hasAudio ? (
                                            <span className="flex items-center gap-2 text-[10px] font-black text-emerald-500 uppercase">
                                                <CheckCircle2 size={12} /> Live
                                            </span>
                                        ) : (
                                            <span className="flex items-center gap-2 text-[10px] font-black text-amber-500 uppercase">
                                                <AlertCircle size={12} /> Pending
                                            </span>
                                        )}
                                    </td> */}
                                    <td className="p-6 text-right">
                                        <div className="flex justify-end gap-2 opacity-30 group-hover:opacity-100 transition-opacity">
                                            <button
                                                onClick={() => { setSelectedPoem(poem); setIsModalOpen(true); }}
                                                className="p-2.5 rounded-xl bg-indigo-500/10 text-indigo-400 hover:bg-indigo-500 hover:text-white transition-all"
                                            >
                                                <Youtube size={14} />
                                            </button>
                                            {poem.hasAudio && (
                                                <button
                                                    onClick={() => setPoemToDelete(poem._id)}
                                                    className="p-2.5 rounded-xl bg-red-500/10 text-red-400 hover:bg-red-500 hover:text-white transition-all"
                                                >
                                                    <Trash2 size={14} />
                                                </button>
                                            )}
                                        </div>
                                    </td>
                                </tr>
                            ))}
                        </tbody>
                    </table>
                    <div ref={ref} className="p-8 flex justify-center">
                        {loading && <Loader2 className="text-indigo-500 animate-spin" size={24} />}
                    </div>
                </div>
            </div>

            {/* ATTACH AUDIO MODAL */}
            {isModalOpen && (
                <AudioModal
                    poem={selectedPoem}
                    isOpen={isModalOpen}
                    onClose={() => { setIsModalOpen(false); setSelectedPoem(null); }}
                    onSuccess={() => loadPoems(1, activeCategory, true)}
                />
            )}

            {/* DELETE CONFIRMATION MODAL (Aapka custom modal) */}
            <AnimatePresence>
                {poemToDelete && (
                    <ConfirmModal
                        variant="error"
                        title="Delete Audio Track?"
                        message="Kya aap waqayi is kalaam ki audio file ko delete karna chahte hain? Is amal ko wapas nahi liya ja sakta."
                        confirmText="Delete Audio"
                        cancelText="Wapas"
                        loading={actionLoading}
                        onConfirm={executeDeleteAudio}
                        onCancel={() => setPoemToDelete(null)}
                    />
                )}
            </AnimatePresence>
        </div>
    );
}