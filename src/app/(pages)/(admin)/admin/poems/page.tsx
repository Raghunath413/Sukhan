"use client";
import React, { useState, useEffect, useCallback, useRef } from "react";
import { useInView } from "react-intersection-observer";
import {
    Plus, Search, Edit2, Trash2, Filter,
    Loader2, ChevronDown, AlertCircle
} from "lucide-react";
import { motion, AnimatePresence } from "framer-motion";
import { adminService } from "@/services/admin.service";
import { fetchAllPoems, fetchPoemsByCategory } from "@/services/poems.service";
import { fetchAllCategories } from "@/services/category.service";
import PoemModal from "@/components/admin/modals/PoemModal";
import ConfirmModal from "@/components/ConfirmModal";
import { toast } from "sonner";
import { searchPoemsAdmin } from "@/services/search.service";

export default function AdminPoemsPage() {
    // --- Data States ---
    const [poems, setPoems] = useState<any[]>([]);
    const [categories, setCategories] = useState<any[]>([]);

    // --- Pagination & Loading States ---
    const [page, setPage] = useState(1);
    const [loading, setLoading] = useState(false);
    const [hasNext, setHasNext] = useState(true);
    const [actionLoading, setActionLoading] = useState(false);

    // --- Filter States ---
    const [activeCategory, setActiveCategory] = useState("All");
    const [isFilterOpen, setIsFilterOpen] = useState(false);
    const [searchQuery, setSearchQuery] = useState("");

    const [searchLoading, setSearchLoading] = useState(false);
    const latestRequest = useRef(0);

    // --- Modal Logic States ---
    const [isPoemModalOpen, setIsPoemModalOpen] = useState(false);
    const [selectedPoem, setSelectedPoem] = useState<any>(null);
    const [confirmConfig, setConfirmConfig] = useState<{
        type: "delete" | null;
        id?: string;
    }>({ type: null });

    const { ref, inView } = useInView({ threshold: 0.1 });

    // 1. Initial Load (Categories & Poets)
    useEffect(() => {
        const loadMetadata = async () => {
            try {
                const catRes = await fetchAllCategories()
                if (catRes?.categories) setCategories(catRes.categories);
            } catch (err) {
                console.error("Metadata load error", err);
            }
        };
        loadMetadata();
    }, []);

    // 2. Fetch Poems Logic
    const loadPoems = useCallback(async (pageNum: number, categoryId: string, isReset: boolean) => {
        if (loading) return;
        setLoading(true);
        try {
            const res = categoryId === "All"
                ? await fetchAllPoems(pageNum)
                : await fetchPoemsByCategory(categoryId, pageNum);

            if (res && res.poems) {
                setPoems(prev => isReset ? res.poems : [...prev, ...res.poems]);
                setHasNext(res.pagination?.hasNext ?? false);
                setPage((res.pagination?.currentPage || pageNum) + 1);
            }
        } catch (error) {
            toast.error("Data fetch karne mein masla hua.");
        } finally {
            setLoading(false);
        }
    }, [loading]);

    useEffect(() => {
        setPoems([]);
        setPage(1);
        setHasNext(true);
        loadPoems(1, activeCategory, true);
    }, [activeCategory]);

    useEffect(() => {
        if (inView && hasNext && !loading && page > 1) {
            loadPoems(page, activeCategory, false);
        }
    }, [inView, hasNext, loading, page, activeCategory, loadPoems]);


    const executeConfirmedAction = async () => {
        setActionLoading(true);
        try {
            if (confirmConfig.type === "delete" && confirmConfig.id) {
                await adminService.deletePoem(confirmConfig.id);
                setPoems(prev => prev.filter(p => p._id !== confirmConfig.id));
                toast.success("Poem deleted.");
            }
        } catch (err) {
            toast.error("Action failed!");
        } finally {
            setActionLoading(false);
            setConfirmConfig({ type: null });
        }
    };

    useEffect(() => {

    const fetchSearchResults = async () => {

        // agar search empty hai to normal poems load karo
        if (!searchQuery.trim()) {
            setPoems([]);
            setPage(1);
            setHasNext(true);

            loadPoems(1, activeCategory, true);
            return;
        }

        // 2 char se kam pe search mat karo
        if (searchQuery.trim().length < 2) {
            return;
        }

        const requestId = ++latestRequest.current;

        setSearchLoading(true);

        try {

            const res = await searchPoemsAdmin(searchQuery);

            // latest request hi render ho
            if (requestId === latestRequest.current) {

                setPoems(res.poems || []);
                setHasNext(false);

            }

        } catch (error) {

            toast.error("Search failed");

        } finally {

            if (requestId === latestRequest.current) {
                setSearchLoading(false);
            }

        }
    };

    const debounce = setTimeout(() => {
        fetchSearchResults();
    }, 200);

    return () => clearTimeout(debounce);

}, [searchQuery, activeCategory]);

    return (
        <div className="space-y-8 pb-20">
            {/* HEADER & TOP ACTIONS */}
            <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
                <div>
                    <h2 className="text-3xl font-bold text-white font-serif tracking-tight">Kalaam-o-Sukhan</h2>
                    <p className="text-zinc-500 text-xs uppercase tracking-widest font-black mt-1">Admin Management</p>
                </div>

                <div className="flex items-center gap-3">
                    <button
                        onClick={() => { setSelectedPoem(null); setIsPoemModalOpen(true); }}
                        className="flex items-center gap-2 px-6 py-3 bg-emerald-500 text-black font-black text-[10px] uppercase tracking-widest rounded-2xl hover:scale-105 transition-all shadow-lg"
                    >
                        <Plus size={18} /> New Poem
                    </button>
                </div>
            </div>

            {/* FILTER & SEARCH BAR */}
            <div className="flex flex-col md:flex-row gap-3 items-center bg-zinc-900/40 p-3 rounded-[2rem] border border-white/5 sticky top-0 z-40 backdrop-blur-md">

                {/* LEFT: COMPACT CATEGORY (Fixed width on desktop) */}
                <div className="relative w-full md:w-auto md:min-w-[180px] shrink-0">
                    <button
                        onClick={() => setIsFilterOpen(!isFilterOpen)}
                        className="w-full flex items-center justify-between gap-3 px-4 py-2.5 bg-black/40 border border-white/10 rounded-xl text-[10px] font-black uppercase text-zinc-300 transition-all hover:border-emerald-500/30"
                    >
                        <span className="flex items-center gap-2 truncate">
                            <Filter size={14} className="text-emerald-500 shrink-0" />
                            <span className="truncate">
                                {activeCategory === "All" ? "All Categories" : categories.find(c => c._id === activeCategory)?.name}
                            </span>
                        </span>
                        <ChevronDown size={14} className={`shrink-0 transition-transform ${isFilterOpen ? 'rotate-180' : ''}`} />
                    </button>

                    <AnimatePresence>
                        {isFilterOpen && (
                            <>
                                {/* Backdrop to close when clicking outside */}
                                <div className="fixed inset-0 z-40" onClick={() => setIsFilterOpen(false)} />

                                <motion.div
                                    initial={{ opacity: 0, y: 10 }}
                                    animate={{ opacity: 1, y: 0 }}
                                    exit={{ opacity: 0, y: 10 }}
                                    className="absolute top-full left-0 mt-2 w-full min-w-[200px] bg-black border border-white/10 rounded-2xl p-2 shadow-2xl z-50 overflow-hidden backdrop-blur-xl"
                                >
                                    <button onClick={() => { setActiveCategory("All"); setIsFilterOpen(false); }}
                                        className={`w-full text-left px-4 py-2 rounded-lg text-[10px] font-bold uppercase mb-1 transition-colors ${activeCategory === "All" ? 'bg-emerald-500/10 text-emerald-400' : 'text-zinc-500 hover:bg-white/5'}`}>
                                        All
                                    </button>
                                    <div className="max-h-60 overflow-y-auto custom-scrollbar">
                                        {categories.map((cat) => (
                                            <button key={cat._id} onClick={() => { setActiveCategory(cat._id); setIsFilterOpen(false); }}
                                                className={`w-full text-left px-4 py-2 rounded-lg text-[10px] font-bold uppercase mb-1 transition-colors ${activeCategory === cat._id ? 'bg-emerald-500/10 text-emerald-400' : 'text-zinc-500 hover:bg-white/5'}`}>
                                                {cat.name}
                                            </button>
                                        ))}
                                    </div>
                                </motion.div>
                            </>
                        )}
                    </AnimatePresence>
                </div>

                {/* RIGHT: SEARCH (Takes all remaining space) */}
                <div className="relative flex-1 w-full group">
                    <Search size={16} className="absolute left-4 top-1/2 -translate-y-1/2 text-zinc-600 group-focus-within:text-emerald-500 transition-colors" />
                    <input
                        value={searchQuery}
                        onChange={(e) => setSearchQuery(e.target.value)}
                        placeholder="Search titles..."
                        className="w-full bg-black/20 border border-white/10 rounded-xl py-2.5 pl-12 pr-4 text-sm text-white focus:border-emerald-500/50 outline-none transition-all placeholder:text-zinc-700"
                    />
                </div>
            </div>

            {/* TABLE */}
            <div className="bg-zinc-900/20 rounded-[2.5rem] border border-white/5 shadow-inner overflow-hidden flex flex-col h-[600px]">
                <div className="overflow-y-auto flex-1 custom-scrollbar">
                    <table className="w-full text-left border-separate border-spacing-0">
                        <thead className="bg-white/[0.02] border-b border-white/5 sticky top-0 z-10">
                            <tr>
                                <th className="p-6 text-[10px] font-black uppercase text-zinc-500 tracking-widest">
                                    Kalaam / Category
                                </th>
                                <th className="p-6 text-[10px] font-black uppercase text-zinc-500 tracking-widest text-right">
                                    Actions
                                </th>
                            </tr>
                        </thead>
                        <tbody className="divide-y divide-white/5">
                            {poems.map((poem) => (
                                <tr key={poem._id} className="hover:bg-white/[0.01] transition-colors group">
                                    <td className="p-6">
                                        <p className="text-sm font-bold text-zinc-200">{poem.title}</p>
                                        <p className="text-[10px] text-zinc-500 font-medium italic">
                                            {poem.poet?.name || "Shayar"}
                                        </p>
                                    </td>

                                    {/* SAME ICONS + SAME HANDLERS */}
                                    <td className="p-6 text-right">
                                        <div className="flex justify-end gap-2 opacity-30 group-hover:opacity-100 transition-opacity">
                                            <button
                                                onClick={() => { setSelectedPoem(poem); setIsPoemModalOpen(true); }}
                                                className="p-2.5 rounded-xl bg-blue-500/10 text-blue-400 hover:bg-blue-500 hover:text-white transition-all"
                                            >
                                                <Edit2 size={14} />
                                            </button>

                                            <button
                                                onClick={() => setConfirmConfig({ type: "delete", id: poem._id })}
                                                className="p-2.5 rounded-xl bg-red-500/10 text-red-400 hover:bg-red-500 hover:text-white transition-all"
                                            >
                                                <Trash2 size={14} />
                                            </button>
                                        </div>
                                    </td>
                                </tr>
                            ))}
                        </tbody>
                    </table>

                    {/* loader same */}
                    <div ref={ref} className="p-8 flex justify-center">
                        {loading && <Loader2 className="text-emerald-500 animate-spin" size={24} />}
                    </div>
                </div>

            </div>

            {/* --- MODALS LOGIC --- */}

            {isPoemModalOpen && (
                <PoemModal
                    poem={selectedPoem}
                    onClose={() => {
                        setIsPoemModalOpen(false);
                        setSelectedPoem(null);
                    }}
                    categories={categories}
                    onSuccess={() => {
                        setIsPoemModalOpen(false);
                        loadPoems(1, activeCategory, true);
                    }}
                />
            )}

            <AnimatePresence>
                {confirmConfig.type && (
                    <ConfirmModal
                        variant="error"
                        onConfirm={executeConfirmedAction}
                        onCancel={() => setConfirmConfig({ type: null })}
                        loading={actionLoading}
                        title="Delete Poem?"
                        message="Kya aap waqayi is kalaam ko hazf karna chahte hain?"
                        confirmText="Delete"
                    />
                )}
            </AnimatePresence>
        </div>
    );
}