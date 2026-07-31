"use client";
import React, { useState } from "react";
import { X, ChevronDown, Image as ImageIcon } from "lucide-react";
import { AnimatePresence, motion } from "framer-motion";
import { adminService } from "@/services/admin.service";
import { toast } from "sonner";

const ERAS = ["Classical", "Modern", "Contemporary", "Other"];

export default function PoetModal({ 
  poet, 
  onClose, 
  onSuccess 
}: { 
  poet?: any, 
  onClose: () => void, 
  onSuccess: () => void 
}) {
  const [form, setForm] = useState({
    name: poet?.name || "",
    bio: poet?.bio || "",
    era: poet?.era || "Modern",
    country: poet?.country || "",
    birthYear: poet?.birthYear || "",
    deathYear: poet?.deathYear || "",
    image: poet?.image || "",
    popular: poet?.popular || false,
    isActive: poet?.isActive ?? true
  });

  console.log('poet passed to modal: ', poet)

  const [submitting, setSubmitting] = useState(false);
  const [isEraOpen, setIsEraOpen] = useState(false);

  const submit = async (e: React.FormEvent) => {
    e.preventDefault();
    setSubmitting(true);
    const toastId = toast.loading(poet ? 'Updating poet...' : 'Creating poet...');

    try {
      if (poet) {
        await adminService.updatePoet(poet._id, form);
        toast.success('Shayar ka data update ho gaya', { id: toastId });
      } else {
        await adminService.createPoet(form);
        toast.success('Naya shayar shamil kar liya gaya', { id: toastId });
      }
      onSuccess();
    } catch (err) {
      toast.error('Masla pesh aaya', { id: toastId });
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="fixed inset-0 z-[100] flex items-center justify-center p-4 bg-black/60 backdrop-blur-sm">
      <motion.div initial={{ opacity: 0, scale: 0.95 }} animate={{ opacity: 1, scale: 1 }}
        className="bg-zinc-900 border border-white/10 w-full max-w-2xl rounded-[2.5rem] overflow-hidden shadow-2xl">
        
        <div className="p-6 border-b border-white/5 flex justify-between items-center bg-white/[0.02]">
          <h3 className="text-xl font-bold text-white font-serif">{poet ? "Edit Shayar" : "Naya Shayar"}</h3>
          <button onClick={onClose} className="p-2 hover:bg-white/5 rounded-full text-zinc-500 transition-colors"><X size={20} /></button>
        </div>

        <form onSubmit={submit} id="poetForm" className="p-8 space-y-6 max-h-[75vh] overflow-y-auto custom-scrollbar">
          
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            {/* Name */}
            <div className="md:col-span-2">
              <label className="text-[10px] font-black text-zinc-500 uppercase tracking-widest ml-1">Poet Name</label>
              <input required value={form.name} onChange={(e) => setForm({...form, name: e.target.value})}
                className="w-full bg-black/40 border border-white/10 rounded-xl px-4 py-3 text-sm mt-1 focus:border-emerald-500/50 outline-none transition-all" />
            </div>

            {/* Era Selection */}
            <div className="relative">
              <label className="text-[10px] font-black text-zinc-500 uppercase tracking-widest ml-1">Daur (Era)</label>
              <div onClick={() => setIsEraOpen(!isEraOpen)} 
                className="w-full bg-black/40 border border-white/10 rounded-xl px-4 py-3 text-sm mt-1 flex justify-between items-center cursor-pointer text-zinc-300">
                {form.era} <ChevronDown size={14} />
              </div>
              <AnimatePresence>
                {isEraOpen && (
                  <motion.ul initial={{ opacity: 0, y: -5 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: -5 }}
                    className="absolute z-[110] w-full mt-2 bg-zinc-900 border border-white/10 rounded-xl p-1 shadow-2xl">
                    {ERAS.map(era => (
                      <li key={era} onClick={() => { setForm({...form, era}); setIsEraOpen(false); }}
                        className="px-4 py-2.5 text-sm text-zinc-400 hover:bg-emerald-500/10 hover:text-emerald-400 rounded-lg cursor-pointer transition-colors">
                        {era}
                      </li>
                    ))}
                  </motion.ul>
                )}
              </AnimatePresence>
            </div>

            {/* Country */}
            <div>
              <label className="text-[10px] font-black text-zinc-500 uppercase tracking-widest ml-1">Country</label>
              <input required value={form.country} onChange={(e) => setForm({...form, country: e.target.value})}
                className="w-full bg-black/40 border border-white/10 rounded-xl px-4 py-3 text-sm mt-1 focus:border-emerald-500/50 outline-none" />
            </div>

            {/* Birth Year */}
            <div>
              <label className="text-[10px] font-black text-zinc-500 uppercase tracking-widest ml-1">Birth Year</label>
              <input type="number" value={form.birthYear} onChange={(e) => setForm({...form, birthYear: e.target.value})}
                className="w-full bg-black/40 border border-white/10 rounded-xl px-4 py-3 text-sm mt-1 focus:border-emerald-500/50 outline-none" />
            </div>

            {/* Death Year */}
            <div>
              <label className="text-[10px] font-black text-zinc-500 uppercase tracking-widest ml-1">Death Year (Optional)</label>
              <input type="number" value={form.deathYear} onChange={(e) => setForm({...form, deathYear: e.target.value})}
                className="w-full bg-black/40 border border-white/10 rounded-xl px-4 py-3 text-sm mt-1 focus:border-emerald-500/50 outline-none" />
            </div>
          </div>

          {/* Image URL */}
          <div>
            <label className="text-[10px] font-black text-zinc-500 uppercase tracking-widest ml-1">Image URL</label>
            <div className="flex gap-3 mt-1">
               <input value={form.image} onChange={(e) => setForm({...form, image: e.target.value})}
                className="flex-1 bg-black/40 border border-white/10 rounded-xl px-4 py-3 text-sm focus:border-emerald-500/50 outline-none" />
               {form.image && <img src={form.image} className="w-11 h-11 rounded-lg object-cover border border-white/10" alt="Preview" />}
            </div>
          </div>

          {/* Bio */}
          <div>
            <label className="text-[10px] font-black text-zinc-500 uppercase tracking-widest ml-1">Biography (Tazkira)</label>
            <textarea required rows={5} value={form.bio} onChange={(e) => setForm({...form, bio: e.target.value})}
              className="w-full bg-black/40 border border-white/10 rounded-xl px-4 py-3 text-sm mt-1 focus:border-emerald-500/50 outline-none resize-none custom-scrollbar" />
          </div>

          {/* Toggles */}
          <div className="flex gap-6 pt-2">
            <label className="flex items-center gap-2 cursor-pointer group">
              <input type="checkbox" checked={form.popular} onChange={(e) => setForm({...form, popular: e.target.checked})} className="accent-emerald-500 w-4 h-4" />
              <span className="text-xs text-zinc-400 group-hover:text-zinc-200 transition-colors">Popular</span>
            </label>
            <label className="flex items-center gap-2 cursor-pointer group">
              <input type="checkbox" checked={form.isActive} onChange={(e) => setForm({...form, isActive: e.target.checked})} className="accent-emerald-500 w-4 h-4" />
              <span className="text-xs text-zinc-400 group-hover:text-zinc-200 transition-colors">Active Profile</span>
            </label>
          </div>
        </form>

        <div className="p-6 bg-black/20 border-t border-white/5 flex gap-3">
          <button onClick={onClose} className="flex-1 py-3 rounded-xl bg-white/5 text-zinc-400 font-bold text-[10px] uppercase tracking-widest hover:bg-white/10 transition-all">Cancel</button>
          <button type="submit" form="poetForm" disabled={submitting}
            className="flex-1 py-3 rounded-xl bg-emerald-500 text-black font-black text-[10px] uppercase tracking-widest hover:scale-[1.02] active:scale-[0.98] transition-all disabled:opacity-50 shadow-lg shadow-emerald-500/10">
            {submitting ? "Processing..." : poet ? "Update Shayar" : "Create Shayar"}
          </button>
        </div>
      </motion.div>
    </div>
  );
}