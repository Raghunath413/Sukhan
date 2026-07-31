"use client";

import React, { useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { X, Sparkles, Download, Loader2, RefreshCw } from "lucide-react";
import { toast } from "sonner";
import { generateAksEShayari } from "@/services/ai.service"

interface AksEShayariProps {
  isOpen: boolean;
  onClose: () => void;
  poem: {
    title: string;
    content: string;
    poet: string;
  };
}

export default function AksEShayariModal({ isOpen, onClose, poem }: AksEShayariProps) {
  const [loading, setLoading] = useState(false);
  const [imageUrl, setImageUrl] = useState<string | null>(null);

  // AI Background Generate Karne ka Logic
  const handleGenerateAks = async () => {
    setLoading(true);
    setImageUrl(null);
    try {
      // Axios-based service call
      const data = await generateAksEShayari({
        title: poem.title,
        content: poem.content,
        poet: poem.poet,
      });

      if (data.success && data.imageUrl) {
        setImageUrl(data.imageUrl);
        toast.success("AI ne aapke sher ke liye ek khoobsurat aks (art) taiyar kiya hai!");
      } else {
        toast.error("Aks generate nahi ho saka. Dubara koshish karein.");
      }
    } catch (err: any) {
      console.error("Aks-e-Shayari Component Error:", err);
      toast.error("Server error. Koshish dubara karein.");
    } finally {
      setLoading(false);
    }
  };

  // Image Download Functionality (CORS Bypass ke saath)
  const handleDownload = async () => {
    if (!imageUrl) return;
    try {
      toast.info("Aks download ho raha hai...");
      
      const response = await fetch(imageUrl);
      const blob = await response.blob();
      const url = window.URL.createObjectURL(blob);
      
      const a = document.createElement("a");
      a.href = url;
      // File name format: title-poet-aks.jpg
      const fileName = `${poem.title.replace(/\s+/g, "-").toLowerCase()}-aks.jpg`;
      a.download = fileName;
      
      document.body.appendChild(a);
      a.click();
      a.remove();
      window.URL.revokeObjectURL(url);
    } catch (error) {
      console.error("Download Error:", error);
      toast.error("Direct download fail ho gaya. Aap image par long-press ya right-click karke save kar sakte hain.");
    }
  };

  if (!isOpen) return null;

  return (
    <AnimatePresence>
      <div className="fixed inset-0 z-[100] flex items-center justify-center p-4 bg-black/80 backdrop-blur-md">
        <motion.div
          initial={{ opacity: 0, scale: 0.95 }}
          animate={{ opacity: 1, scale: 1 }}
          exit={{ opacity: 0, scale: 0.95 }}
          className="relative bg-slate-900 border border-slate-800 w-full max-w-lg rounded-[2.5rem] overflow-hidden p-6 text-white shadow-2xl"
        >
          {/* Top Header */}
          <div className="flex justify-between items-center mb-6 px-2">
            <div className="flex items-center gap-2">
              <Sparkles className="text-emerald-400 animate-pulse" size={20} />
              <h2 className="text-xl font-serif font-bold tracking-tight">Aks-e-Shayari <span className="text-xs font-sans text-emerald-500 font-bold ml-1 bg-emerald-500/10 px-2 py-0.5 rounded-full border border-emerald-500/20">AI</span></h2>
            </div>
            <button 
              onClick={onClose} 
              className="p-2 bg-slate-800/50 hover:bg-slate-800 rounded-full text-slate-400 hover:text-white transition-colors"
            >
              <X size={18} />
            </button>
          </div>

          {/* Canvas Wrapper Box */}
          <div className="relative aspect-[4/5] w-full bg-slate-950 rounded-3xl overflow-hidden border border-slate-800 flex flex-col items-center justify-center text-center p-8 shadow-inner">
            
            {/* Loading State */}
            {loading && (
              <div className="flex flex-col items-center gap-4 z-10">
                <div className="relative flex items-center justify-center">
                  <div className="absolute w-16 h-16 border-4 border-emerald-500/20 border-t-emerald-500 rounded-full animate-spin" />
                  <Sparkles className="text-emerald-400 animate-bounce" size={24} />
                </div>
                <div className="space-y-1">
                  <p className="font-serif italic text-base text-slate-200">Kalaam ko samjha ja raha hai...</p>
                  <p className="text-[11px] font-sans text-slate-500 tracking-wider uppercase">AI Canvas Taiyar Ho Raha Hai</p>
                </div>
              </div>
            )}

            {/* Empty State / Initial Trigger Screen */}
            {!loading && !imageUrl && (
              <div className="flex flex-col items-center gap-5 max-w-xs">
                <div className="p-4 bg-slate-900 rounded-2xl border border-slate-800 text-emerald-400 shadow-md">
                  <Sparkles size={32} />
                </div>
                <p className="text-slate-400 font-serif italic text-sm leading-relaxed">
                  "Har sher ke piche ek chupi hui tasveer hoti hai." AI se is shayari ke jazbaat ka ek haseen aks banwayein.
                </p>
                <button
                  onClick={handleGenerateAks}
                  className="px-6 py-3 bg-emerald-600 hover:bg-emerald-500 text-white text-[11px] font-black uppercase tracking-widest rounded-xl flex items-center gap-2 shadow-lg shadow-emerald-600/20 transition-all active:scale-95"
                >
                  <Sparkles size={14} /> Aks-e-Shayari Create Karein
                </button>
              </div>
            )}

            {/* Final AI Generated Canvas Layout */}
            {imageUrl && !loading && (
              <>
                {/* Visual Background Layer */}
                <img
                    src={imageUrl}
                    alt="Aks-e-Shayari AI Background"
                    className="absolute inset-0 w-full h-full object-cover brightness-[0.35] contrast-[1.05] transition-all duration-700"
                />
                
                {/* Content Overlay Layer */}
                <div className="relative z-10 flex flex-col justify-between h-full w-full select-none">
                  {/* Brand Tag */}
                  <div className="text-[9px] font-black uppercase tracking-[0.25em] text-emerald-400/70 bg-black/30 backdrop-blur-sm px-3 py-1.5 rounded-full w-max mx-auto border border-white/5">
                    Sukhan AI Canvas
                  </div>
                  
                  {/* Poetry Body (Centered dynamically) */}
                  <div className="whitespace-pre-line font-serif text-lg md:text-xl italic leading-[1.8] text-slate-100 font-medium drop-shadow-[0_4px_12px_rgba(0,0,0,0.95)] my-auto max-w-sm px-2">
                    {poem.content}
                  </div>

                  {/* Poet Name Credit */}
                  <div className="space-y-1">
                    <div className="w-8 h-[2px] bg-emerald-500/50 mx-auto rounded-full" />
                    <h4 className="text-xs font-serif font-bold tracking-wide text-white/90 drop-shadow-[0_2px_4px_rgba(0,0,0,0.8)]">
                      — {poem.poet}
                    </h4>
                  </div>
                </div>
              </>
            )}
          </div>

          {/* Bottom Action Footer Options */}
          {imageUrl && !loading && (
            <div className="flex gap-3 mt-6 px-1">
              <button
                onClick={handleGenerateAks}
                className="flex-1 py-3.5 bg-slate-800 hover:bg-slate-750 text-[11px] font-bold uppercase tracking-wider rounded-xl flex items-center justify-center gap-2 border border-slate-700 text-slate-300 transition-all active:scale-95"
              >
                <RefreshCw size={14} /> Alag Aks Banayein
              </button>
              <button
                onClick={handleDownload}
                className="flex-1 py-3.5 bg-emerald-600 hover:bg-emerald-500 text-[11px] font-bold uppercase tracking-wider rounded-xl flex items-center justify-center gap-2 text-white shadow-lg shadow-emerald-600/10 transition-all active:scale-95"
              >
                <Download size={14} /> Card Save Karein
              </button>
            </div>
          )}
        </motion.div>
      </div>
    </AnimatePresence>
  );
}