"use client";
import React, { useState, useEffect, useCallback } from "react";
import { useInView } from "react-intersection-observer";
import { 
    Plus, Search, Edit2, Trash2, Filter, 
    Loader2, ChevronDown, MapPin, History 
} from "lucide-react";
import { motion, AnimatePresence } from "framer-motion";
import { adminService } from "@/services/admin.service";
import { fetchAllPoets, fetchPoetsByEra } from "@/services/poets.service";
import PoetModal from "@/components/admin/modals/PoetModal";
import ConfirmModal from "@/components/ConfirmModal";
import { toast } from "sonner";

const ERAS = ["Classical", "Modern", "Contemporary", "Other"];

export default function AdminPoetsPage() {
    const [poets, setPoets] = useState<any[]>([]);
    const [page, setPage] = useState(1);
    const [loading, setLoading] = useState(false);
    const [hasNext, setHasNext] = useState(true);
    const [actionLoading, setActionLoading] = useState(false);
    const [activeEra, setActiveEra] = useState("All");
    const [isFilterOpen, setIsFilterOpen] = useState(false);
    const [searchQuery, setSearchQuery] = useState("");

    const [isPoetModalOpen, setIsPoetModalOpen] = useState(false);
    const [selectedPoet, setSelectedPoet] = useState<any>(null);
    const [confirmConfig, setConfirmConfig] = useState<{ type: "delete" | null; id?: string }>({ type: null });

    const { ref, inView } = useInView({ threshold: 0.1 });

    const loadPoets = useCallback(async (pageNum: number, era: string, isReset: boolean) => {
        if (loading) return;
        setLoading(true);
        try {
            const res = era === "All" 
                ? await fetchAllPoets(pageNum) 
                : await fetchPoetsByEra(era, pageNum);

            if (res && res.poets) {
                setPoets(prev => isReset ? res.poets : [...prev, ...res.poets]);
                setHasNext(res.pagination?.hasNext ?? false);
                setPage((res.pagination?.currentPage || pageNum) + 1);
            }
        } catch (error) {
            toast.error("Shuara ka data fetch karne mein masla hua.");
        } finally {
            setLoading(false);
        }
    }, [loading]);

    useEffect(() => {
        setPoets([]);
        setPage(1);
        setHasNext(true);
        loadPoets(1, activeEra, true);
    }, [activeEra]);

    useEffect(() => {
        if (inView && hasNext && !loading && page > 1) {
            loadPoets(page, activeEra, false);
        }
    }, [inView, hasNext, loading, page, activeEra, loadPoets]);

    const executeConfirmedAction = async () => {
        setActionLoading(true);
        try {
            if (confirmConfig.type === "delete" && confirmConfig.id) {
                await adminService.deletePoet(confirmConfig.id);
                setPoets(prev => prev.filter(p => p._id !== confirmConfig.id));
                toast.success("Shayar hazf kar diya gaya.");
            }
        } catch (err) {
            toast.error("Action failed!");
        } finally {
            setActionLoading(false);
            setConfirmConfig({ type: null });
        }
    };

    return (
        <div className="space-y-8 pb-20">
            {/* HEADER */}
            <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
                <div>
                    <h2 className="text-3xl font-bold text-white font-serif tracking-tight">Asatiza-e-Sukhan</h2>
                    <p className="text-zinc-500 text-xs uppercase tracking-widest font-black mt-1">Poet Management</p>
                </div>
                <button
                    onClick={() => { setSelectedPoet(null); setIsPoetModalOpen(true); }}
                    className="flex items-center gap-2 px-6 py-3 bg-emerald-500 text-black font-black text-[10px] uppercase tracking-widest rounded-2xl hover:scale-105 transition-all shadow-lg"
                >
                    <Plus size={18} /> New Poet
                </button>
            </div>

            {/* FILTERS */}
            <div className="flex flex-col md:flex-row gap-3 items-center bg-zinc-900/40 p-3 rounded-[2rem] border border-white/5 sticky top-0 z-40 backdrop-blur-md">
                <div className="relative w-full md:w-auto md:min-w-[180px]">
                    <button
                        onClick={() => setIsFilterOpen(!isFilterOpen)}
                        className="w-full flex items-center justify-between gap-3 px-4 py-2.5 bg-black/40 border border-white/10 rounded-xl text-[10px] font-black uppercase text-zinc-300 hover:border-emerald-500/30 transition-all"
                    >
                        <span className="flex items-center gap-2">
                            <History size={14} className="text-emerald-500" />
                            {activeEra === "All" ? "All Eras" : activeEra}
                        </span>
                        <ChevronDown size={14} className={isFilterOpen ? 'rotate-180' : ''} />
                    </button>
                    <AnimatePresence>
                        {isFilterOpen && (
                            <>
                                <div className="fixed inset-0 z-40" onClick={() => setIsFilterOpen(false)} />
                                <motion.div initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: 10 }} className="absolute top-full left-0 mt-2 w-full bg-black border border-white/10 rounded-2xl p-2 shadow-2xl z-50">
                                    <button onClick={() => { setActiveEra("All"); setIsFilterOpen(false); }} className={`w-full text-left px-4 py-2 rounded-lg text-[10px] font-bold uppercase mb-1 ${activeEra === "All" ? 'bg-emerald-500/10 text-emerald-400' : 'text-zinc-500'}`}>All</button>
                                    {ERAS.map(era => (
                                        <button key={era} onClick={() => { setActiveEra(era); setIsFilterOpen(false); }} className={`w-full text-left px-4 py-2 rounded-lg text-[10px] font-bold uppercase mb-1 ${activeEra === era ? 'bg-emerald-500/10 text-emerald-400' : 'text-zinc-500'}`}>{era}</button>
                                    ))}
                                </motion.div>
                            </>
                        )}
                    </AnimatePresence>
                </div>
                <div className="relative flex-1 w-full">
                    <Search size={16} className="absolute left-4 top-1/2 -translate-y-1/2 text-zinc-600" />
                    <input
                        value={searchQuery}
                        onChange={(e) => setSearchQuery(e.target.value)}
                        placeholder="Search poets by name..."
                        className="w-full bg-black/20 border border-white/10 rounded-xl py-2.5 pl-12 pr-4 text-sm text-white focus:border-emerald-500/50 outline-none transition-all"
                    />
                </div>
            </div>

            {/* TABLE */}
            <div className="bg-zinc-900/20 rounded-[2.5rem] border border-white/5 overflow-hidden flex flex-col h-[600px]">
                <div className="overflow-y-auto flex-1 custom-scrollbar">
                    <table className="w-full text-left border-separate border-spacing-0">
                        <thead className="bg-white/[0.02] sticky top-0 z-10">
                            <tr>
                                <th className="p-6 text-[10px] font-black uppercase text-zinc-500 tracking-widest">Shayar Details</th>
                                <th className="p-6 text-[10px] font-black uppercase text-zinc-500 tracking-widest">Era / Country</th>
                                <th className="p-6 text-[10px] font-black uppercase text-zinc-500 tracking-widest text-right">Actions</th>
                            </tr>
                        </thead>
                        <tbody className="divide-y divide-white/5">
                            {poets.map((poet) => (
                                <tr key={poet._id} className="hover:bg-white/[0.01] group transition-colors">
                                    <td className="p-6">
                                        <div className="flex items-center gap-4">
                                            <img src={poet.image} className="w-10 h-10 rounded-full object-cover grayscale group-hover:grayscale-0 transition-all" alt="" />
                                            <div>
                                                <p className="text-sm font-bold text-zinc-200">{poet.name}</p>
                                                <p className="text-[10px] text-zinc-500">{poet.birthYear} - {poet.deathYear || "Present"}</p>
                                            </div>
                                        </div>
                                    </td>
                                    <td className="p-6 text-sm text-zinc-400">
                                        <span className="block font-medium text-emerald-500/80">{poet.era}</span>
                                        <span className="text-[10px] flex items-center gap-1"><MapPin size={10} /> {poet.country}</span>
                                    </td>
                                    <td className="p-6 text-right">
                                        <div className="flex justify-end gap-2 opacity-30 group-hover:opacity-100 transition-opacity">
                                            <button onClick={() => { setSelectedPoet(poet); setIsPoetModalOpen(true); }} className="p-2.5 rounded-xl bg-blue-500/10 text-blue-400 hover:bg-blue-500 hover:text-white transition-all"><Edit2 size={14} /></button>
                                            <button onClick={() => setConfirmConfig({ type: "delete", id: poet._id })} className="p-2.5 rounded-xl bg-red-500/10 text-red-400 hover:bg-red-500 hover:text-white transition-all"><Trash2 size={14} /></button>
                                        </div>
                                    </td>
                                </tr>
                            ))}
                        </tbody>
                    </table>
                    <div ref={ref} className="p-8 flex justify-center">
                        {loading && <Loader2 className="text-emerald-500 animate-spin" size={24} />}
                    </div>
                </div>
            </div>

            {/* MODALS */}
            {isPoetModalOpen && (
                <PoetModal
                    poet={selectedPoet}
                    onClose={() => { setIsPoetModalOpen(false); setSelectedPoet(null); }}
                    onSuccess={() => { setIsPoetModalOpen(false); loadPoets(1, activeEra, true); }}
                />
            )}

            <AnimatePresence>
                {confirmConfig.type && (
                    <ConfirmModal
                        variant="error"
                        onConfirm={executeConfirmedAction}
                        onCancel={() => setConfirmConfig({ type: null })}
                        loading={actionLoading}
                        title="Delete Poet?"
                        message="Kya aap is shayar ka poora record hazf karna chahte hain?"
                        confirmText="Delete"
                    />
                )}
            </AnimatePresence>
        </div>
    );
}