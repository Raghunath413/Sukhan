
"use client";
import { useState, useEffect } from "react";
import { X, ChevronDown } from "lucide-react";
import { AnimatePresence, motion } from "framer-motion";
import { fetchPoemById } from "@/services/poems.service";
import { fetchPoetSuggestions } from "@/services/suggestions.service";
import { adminService } from "@/services/admin.service";
import { toast } from "sonner";

type Suggestion = {
  _id: string;
  label: string;
  type: string;
};

interface Category {
  _id: string;
  name: string;
}

export default function PoemModal({ 
  poem, 
  onClose, 
  onSuccess, 
  categories 
}: { 
  poem: any, 
  onClose: () => void, 
  onSuccess: (data: any) => void, 
  categories: Category[]
}) {
  const [form, setForm] = useState({
    title: poem?.title || "",
    poet: poem?.poet?._id || "",
    category: poem?.category?._id || "",
    featured: poem?.featured || false,
    isActive: poem?.isActive ?? true,
    content: {
      hindi: poem?.content?.hindi || "",
      roman: poem?.content?.roman || ""
    }
  });
  const [poetQuery, setPoetQuery] = useState("");
  const [poetResults, setPoetResults] = useState<Suggestion[]>([]);
  const [submitting, setSubmitting] = useState(false);
  const [loadingPoem, setLoadingPoem] = useState(false);
  const [isTyping, setIsTyping] = useState(false);
  const [isCatOpen, setIsCatOpen] = useState(false);

  useEffect(() => {
    if (!isTyping || poetQuery.trim().length < 2) {
      setPoetResults([]);
      return;
    }

    const fetchData = async () => {
      try {
        const res = await fetchPoetSuggestions(poetQuery) as any;
        if (res) setPoetResults(res);
      } catch (err) {
        console.error("Suggestions error:", err);
      }
    };

    const timer = setTimeout(fetchData, 300);
    return () => clearTimeout(timer);
  }, [poetQuery, isTyping]);

  
  useEffect(() => {
    if (!poem?._id) return;
    const loadFullPoem = async () => {
      try {
        setLoadingPoem(true);
        const data = await fetchPoemById(poem._id);
        setForm({
          title: data.title || "",
          poet: data.poet?._id || "",
          category: data.category?._id || "",
          featured: data.featured || false,
          isActive: data.isActive ?? true,
          content: {
            hindi: data.content?.hindi || "",
            roman: data.content?.roman || ""
          }
        });
        setPoetQuery(data.poet?.name || "");
        setIsTyping(false);
      } catch (err) {
        toast.error("Data load nahi ho saka");
      } finally {
        setLoadingPoem(false);
      }
    };
    loadFullPoem();
  }, [poem]);


  const submit = async (e: React.FormEvent) => {
    e.preventDefault();

    if (submitting) return;
    setSubmitting(true);

    const toastId = toast.loading(
      poem ? 'Updating poem...' : 'Creating poem...'
    );

    try {
      let res;
      if (poem) {
        res = await adminService.updatePoem(poem._id, form);
        toast.success('Poem updated successfully', { id: toastId });
      } else {
        res = await adminService.createPoem(form);
        toast.success('Poem created successfully', { id: toastId });
      }

      onSuccess(res?.data?.poem);
      onClose();
    } catch (err) {
      console.error(err);
      toast.error('Something went wrong', { id: toastId });
    } finally {
      setSubmitting(false);
    }
  };


  return (
    <div className="fixed inset-0 z-[100] flex items-center justify-center p-4 bg-black/60 backdrop-blur-sm">
      <motion.div initial={{ opacity: 0, scale: 0.95 }} animate={{ opacity: 1, scale: 1 }}
        className="bg-zinc-900 border border-white/10 w-full max-w-2xl rounded-[2rem] overflow-hidden shadow-2xl">
        
        <div className="p-6 border-b border-white/5 flex justify-between items-center bg-white/[0.02]">
          <h3 className="text-xl font-bold text-white">{poem ? "Edit Kalaam" : "Naya Kalaam Likhein"}</h3>
          <button onClick={onClose} className="p-2 hover:bg-white/5 rounded-full text-zinc-500"><X size={20} /></button>
        </div>

        {loadingPoem ? (
          <div className="p-10 text-center text-zinc-400">
            Loading poem...
          </div>
        ) : (
          <form onSubmit={submit} id="poemForm" className="p-6 space-y-4 max-h-[70vh] overflow-y-auto custom-scrollbar">
            {/* Title */}
            <div>
              <label className="text-[10px] font-bold text-zinc-500 uppercase tracking-widest ml-1">Unwan (Title)</label>
              <input required value={form.title} onChange={(e) => setForm({...form, title: e.target.value})}
                className="w-full bg-black/20 border border-white/10 rounded-xl px-4 py-3 text-sm mt-1 focus:border-emerald-500/50 outline-none" />
            </div>

            <div className="grid grid-cols-2 gap-4">
              {/* Poet Select */}
              <div>
                <label className="text-[10px] font-bold text-zinc-500 uppercase tracking-widest ml-1">Shayar (Poet)</label>
                <div className="relative">
                <input
                  value={poetQuery}
                  onChange={(e) => {
                    setPoetQuery(e.target.value);
                    setIsTyping(true);
                  }}
                  placeholder="Search poet..."
                  className="w-full bg-black/20 border border-white/10 rounded-xl px-4 py-3 text-sm mt-1 focus:border-emerald-500/50 outline-none"
                />

                {/* suggestions */}
                {poetResults.length > 0 && (
                  <ul className="absolute z-[110] bg-base-100 border border-white/10 w-full rounded-lg shadow-2xl mt-1 max-h-48 overflow-y-auto overflow-x-hidden">
                    {poetResults.map((p) => (
                      <li
                        key={p._id}
                        onClick={() => {
                          setForm({ ...form, poet: p._id });
                          setPoetQuery(p.label);
                          setIsTyping(false);
                          setPoetResults([]);
                        }}
                        className="px-4 py-3 text-sm text-zinc-300 cursor-pointer hover:bg-emerald-500/10 hover:text-emerald-400 border-b border-white/5 last:border-0 transition-colors"
                      >
                        {p.label}
                      </li>
                    ))}
                  </ul>
                )}
              </div>
              </div>
              {/* Category Select */}
              <div className="relative">
                <label className="text-[10px] font-bold text-zinc-500 uppercase tracking-widest ml-1">Sinf (Category)</label>
                
                <div 
                  onClick={() => setIsCatOpen(!isCatOpen)}
                  className="w-full bg-black/20 border border-white/10 rounded-xl px-4 py-3 text-sm mt-1 focus:border-emerald-500/50 outline-none cursor-pointer flex justify-between items-center text-zinc-300"
                >
                  {form.category ? categories.find(c => c._id === form.category)?.name : "Select Category"}
                  <ChevronDown size={14} className={`transition-transform ${isCatOpen ? 'rotate-180' : ''}`} />
                </div>

                {/* Dropdown Menu */}
                <AnimatePresence>
                  {isCatOpen && (
                    <motion.ul 
                      initial={{ opacity: 0, y: -10 }}
                      animate={{ opacity: 1, y: 0 }}
                      exit={{ opacity: 0, y: -10 }}
                      className="absolute z-[120] w-full mt-2 bg-zinc-900 border border-white/10 rounded-xl shadow-2xl max-h-48 overflow-y-auto custom-scrollbar p-1"
                    >
                      {categories.map((c: any) => (
                        <li 
                          key={c._id}
                          onClick={() => {
                            setForm({...form, category: c._id});
                            setIsCatOpen(false);
                          }}
                          className="px-4 py-2.5 text-sm text-zinc-400 hover:bg-emerald-500/10 hover:text-emerald-400 rounded-lg cursor-pointer transition-colors"
                        >
                          {c.name}
                        </li>
                      ))}
                    </motion.ul>
                  )}
                </AnimatePresence>
              </div>
            </div>

            {/* Content Hindi */}
            <div>
              <label className="text-[10px] font-bold text-zinc-500 uppercase tracking-widest ml-1">Hindi Content</label>
              <textarea required rows={4} value={form.content.hindi} 
                onChange={(e) => setForm({...form, content: {...form.content, hindi: e.target.value}})}
                className="w-full bg-black/20 border border-white/10 rounded-xl px-4 py-3 text-sm mt-1 focus:border-emerald-500/50 outline-none resize-none" />
            </div>

            {/* Content Roman */}
            <div>
              <label className="text-[10px] font-bold text-zinc-500 uppercase tracking-widest ml-1">Roman Content</label>
              <textarea required rows={4} value={form.content.roman} 
                onChange={(e) => setForm({...form, content: {...form.content, roman: e.target.value}})}
                className="w-full bg-black/20 border border-white/10 rounded-xl px-4 py-3 text-sm mt-1 focus:border-emerald-500/50 outline-none resize-none" />
            </div>

            {/* Toggles */}
            <div className="flex gap-6 pt-2">
              <label className="flex items-center gap-2 cursor-pointer">
                <input type="checkbox" checked={form.featured} onChange={(e) => setForm({...form, featured: e.target.checked})} className="accent-emerald-500" />
                <span className="text-xs text-zinc-400">Featured</span>
              </label>
              <label className="flex items-center gap-2 cursor-pointer">
                <input type="checkbox" checked={form.isActive} onChange={(e) => setForm({...form, isActive: e.target.checked})} className="accent-emerald-500" />
                <span className="text-xs text-zinc-400">Active</span>
              </label>
            </div>
          </form>
        )}

        <div className="p-6 bg-black/20 border-t border-white/5 flex gap-3">
          <button onClick={onClose} className="flex-1 py-3 rounded-xl bg-white/5 text-zinc-400 font-bold text-xs uppercase tracking-widest hover:bg-white/10 transition-all">Cancel</button>
          <button
            type="submit"
            form="poemForm"
            disabled={submitting}
            className="px-5 py-2 rounded-lg bg-emerald-500 text-black disabled:opacity-60 disabled:cursor-not-allowed"
          >
            {submitting
              ? poem
                ? "Updating…"
                : "Creating…"
              : poem
                ? "Update"
                : "Create"}
          </button>
        </div>
      </motion.div>
    </div>
  );
}