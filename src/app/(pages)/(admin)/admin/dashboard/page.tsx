"use client";
import { useEffect, useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { 
  Users, FileText, Book, Layers, 
  Trash2, RefreshCw, Plus, 
  PenTool, ShieldAlert 
} from "lucide-react";
import { adminService } from "@/services/admin.service";
import ConfirmModal from "@/components/ConfirmModal";
import { toast } from "sonner";

export default function DashboardPage() {
  const [stats, setStats] = useState<any>(null);
  const [loading, setLoading] = useState(true);
  const [modalType, setModalType] = useState<"sync" | "reset" | null>(null);
  const [actionLoading, setActionLoading] = useState(false);

  const loadDashboardData = async () => {
    setLoading(true);
    try {
      const data = await adminService.getDashboard();
      setStats(data);
    } catch (error) {
      console.error("Failed to fetch dashboard:", error);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadDashboardData();
  }, []);

  const handleSync = async () => {
    setActionLoading(true);
    try {
      await adminService.syncStats();
      await loadDashboardData();
      toast.success("Stats Synced Successfully");
    } catch (error) {
      toast.error("Sync Failed");
    } finally {
      setActionLoading(false);
      setModalType(null);
    }
  };

  const handleReset = async () => {
    setActionLoading(true);
    try {
      await adminService.resetStats();
      await loadDashboardData();
      toast.success("Stats Reset to Zero");
    } catch (error) {
      toast.error("Reset Failed");
    } finally {
      setActionLoading(false);
      setModalType(null);
    }
  };

  if (loading) {
    return (
      <div className="h-[60vh] flex items-center justify-center">
        <RefreshCw className="w-8 h-8 text-emerald-500 animate-spin" />
      </div>
    );
  }

  const primaryStats = [
    { label: "Kul Shoara (Poets)", value: stats?.poets || 0, icon: Users, color: "text-blue-400", bg: "bg-blue-400/10" },
    { label: "Kul Kalaam (Poems)", value: stats?.poems || 0, icon: FileText, color: "text-emerald-400", bg: "bg-emerald-400/10" },
    { label: "Kutub (Books)", value: stats?.books || 0, icon: Book, color: "text-amber-400", bg: "bg-amber-400/10" },
    { label: "Majmua (Collections)", value: stats?.collections || 0, icon: Layers, color: "text-purple-400", bg: "bg-purple-400/10" },
  ];

  return (
    <div className="space-y-10 pb-10">

        <AnimatePresence>
        {modalType === "sync" && (
          <ConfirmModal
            title="Sync All Statistics?"
            message="This will re-calculate all counts from the database. This action might take a few seconds."
            confirmText="Sync Now"
            variant="info"
            loading={actionLoading}
            onConfirm={handleSync}
            onCancel={() => setModalType(null)}
          />
        )}
        {modalType === "reset" && (
          <ConfirmModal
            title="Reset All Stats?"
            message="Are you sure? This will set all dashboard counters to zero. This action cannot be undone easily."
            confirmText="Reset Everything"
            variant="error"
            loading={actionLoading}
            onConfirm={handleReset}
            onCancel={() => setModalType(null)}
          />
        )}
      </AnimatePresence>

      {/* HEADER SECTION */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <h2 className="text-3xl font-bold text-white tracking-tight">Khush-Aamdeed!</h2>
          <p className="text-zinc-500 text-sm italic">Sukhan Management Dashboard • Real-time Overview</p>
        </div>
        <div className="flex items-center gap-3">
          {/* RESET BUTTON */}
          <button 
            onClick={() => setModalType("reset")}
            className="flex items-center gap-2 px-4 py-2 bg-red-500/5 border border-red-500/20 rounded-xl text-red-400 hover:bg-red-500 hover:text-white transition-all text-[10px] font-black uppercase tracking-widest"
          >
            <Trash2 size={14} /> Reset
          </button>

          {/* SYNC BUTTON */}
          <button 
            onClick={() => setModalType("sync")}
            className="flex items-center gap-2 px-4 py-2 bg-emerald-500/10 border border-emerald-500/20 rounded-xl text-emerald-400 hover:bg-emerald-500 hover:text-black transition-all text-[10px] font-black uppercase tracking-widest"
          >
            <RefreshCw size={14} className={actionLoading ? "animate-spin" : ""} /> Sync Stats
          </button>
        </div>
      </div>

      {/* PRIMARY STATS GRID */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        {primaryStats.map((item, i) => (
          <motion.div
            key={i}
            initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }}
            transition={{ delay: i * 0.1 }}
            className="p-6 rounded-[2rem] bg-zinc-900/30 border border-white/5 hover:border-white/10 transition-all group"
          >
            <div className={`w-12 h-12 rounded-2xl ${item.bg} flex items-center justify-center mb-4 ${item.color}`}>
              <item.icon size={22} />
            </div>
            <p className="text-zinc-500 text-[10px] font-bold uppercase tracking-[0.2em]">{item.label}</p>
            <h3 className="text-3xl font-bold text-white mt-1 font-mono tracking-tighter">{item.value}</h3>
          </motion.div>
        ))}
      </div>

        
        {/* POETRY BY CATEGORY - Asnaaf-e-Adab */}
        <div className="lg:col-span-2 space-y-6">
          <h3 className="text-lg font-bold text-white flex items-center gap-3">
            <span className="w-1.5 h-6 bg-emerald-500 rounded-full shadow-[0_0_10px_rgba(16,185,129,0.4)]"></span>
            Asnaaf-e-Sukhan (Categories)
          </h3>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {Object.values(stats?.poemsByCategory || {}).map((cat: any, i: number) => (
              <div key={i} className="p-5 rounded-2xl bg-zinc-900/20 border border-white/5 flex items-center justify-between group hover:bg-zinc-800/40 transition-all">
                <div className="flex items-center gap-4">
                  <div className="text-2xl opacity-20 font-black italic text-zinc-600">{i + 1}</div>
                  <div>
                    <p className="text-sm font-bold text-zinc-200 tracking-wide">{cat.name}</p>
                    <p className="text-[10px] text-zinc-500 uppercase">{((cat.count / stats.poems) * 100).toFixed(1)}% of total</p>
                  </div>
                </div>
                <div className="text-right">
                  <span className="text-xl font-mono font-bold text-emerald-500">{cat.count}</span>
                </div>
              </div>
            ))}
          </div>
        </div>
        
        {/* ALERTS & QUICK ACTIONS */}
        <div className="space-y-6">
          <h3 className="text-lg font-bold text-white flex items-center gap-3">
             System Alerts
          </h3>
          
          <div className="space-y-4">
            {/* Ownership Request Alert */}
            <div className={`p-6 rounded-[2rem] border transition-all ${stats?.pendingOwnershipRequests > 0 ? 'bg-amber-500/5 border-amber-500/20' : 'bg-zinc-900/20 border-white/5'}`}>
              <div className="flex items-center gap-3 mb-4">
                <ShieldAlert className={stats?.pendingOwnershipRequests > 0 ? 'text-amber-500' : 'text-zinc-600'} size={20} />
                <span className="text-xs font-bold uppercase tracking-widest text-zinc-400">Ownerships</span>
              </div>
              <h4 className="text-2xl font-bold text-white">{stats?.pendingOwnershipRequests || 0}</h4>
              <p className="text-[10px] text-zinc-500 mt-1 uppercase">Pending Poet Verification</p>
              <button className="w-full mt-4 py-2.5 rounded-xl bg-white/5 border border-white/10 text-[10px] font-bold uppercase hover:bg-white/10 transition-all">
                Review Requests
              </button>
            </div>

            {/* Quick Action Buttons */}
            <div className="p-6 rounded-[2rem] bg-emerald-500/5 border border-emerald-500/10 space-y-3">
               <button className="w-full flex items-center justify-between p-4 rounded-2xl bg-emerald-500 text-black font-bold text-xs uppercase tracking-widest hover:scale-[1.02] active:scale-95 transition-all">
                  Add New Poet <Plus size={16} />
               </button>
               <button className="w-full flex items-center justify-between p-4 rounded-2xl bg-white/5 border border-white/10 text-white font-bold text-xs uppercase tracking-widest hover:bg-white/10 transition-all">
                  Write Poem <PenTool size={16} />
               </button>
            </div>
          </div>
        </div>
    </div>
  );
}