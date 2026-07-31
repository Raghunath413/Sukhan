"use client";

import React from "react";
import { motion, AnimatePresence } from "framer-motion";
import { X, Loader2, BookOpen } from "lucide-react";
import ReactMarkdown from "react-markdown";
import remarkGfm from "remark-gfm";

interface WordMeaningCardProps {
  isOpen: boolean;
  onClose: () => void;
  word: string;
  content: string;
  loading: boolean;
}

export default function WordMeaningCard({ isOpen, onClose, word, content, loading }: WordMeaningCardProps) {
  return (
    <AnimatePresence>
      {isOpen && (
        <div className="fixed inset-0 z-[110] flex items-end justify-center p-4 sm:items-center sm:p-6">
          {/* Subtle Backdrop Overlay */}
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={onClose}
            className="absolute inset-0 bg-[#020617]/60 backdrop-blur-sm"
          />

          {/* Mini Rich Content Card */}
          <motion.div
            initial={{ scale: 0.95, opacity: 0, y: 50 }}
            animate={{ scale: 1, opacity: 1, y: 0 }}
            exit={{ scale: 0.95, opacity: 0, y: 50 }}
            className="relative w-full max-w-lg max-h-[60vh] md:max-h-[50vh] overflow-hidden rounded-[2rem] bg-slate-900/95 backdrop-blur-xl border border-emerald-500/30 shadow-[0_20px_50px_rgba(0,0,0,0.6),0_0_30px_rgba(16,185,129,0.05)] flex flex-col z-10"
          >
            {/* Dynamic Header */}
            <div className="p-5 border-b border-slate-800 flex justify-between items-center bg-slate-900/50">
              <div className="flex items-center gap-3">
                <div className="p-2 bg-emerald-500/10 rounded-xl text-emerald-400">
                  <BookOpen size={18} />
                </div>
                <div>
                  <h4 className="font-serif text-base font-bold text-white italic">
                    "{word}" <span className="text-xs font-sans text-slate-500 not-italic font-normal">ka matlab</span>
                  </h4>
                </div>
              </div>
              <button 
                onClick={onClose} 
                className="p-1.5 hover:bg-slate-800 rounded-xl text-slate-400 hover:text-white transition-colors"
              >
                <X size={18} />
              </button>
            </div>

            {/* Scrollable Markdown Body */}
            <div className="flex-1 overflow-y-auto p-6 custom-scrollbar">
              {loading && !content ? (
                <div className="h-32 flex flex-col items-center justify-center gap-3">
                  <Loader2 size={24} className="animate-spin text-emerald-500" />
                  <p className="text-xs text-slate-500 font-serif italic">Lughat (Dictionary) me dekha ja raha hai...</p>
                </div>
              ) : (
                <article className="prose prose-invert prose-sm max-w-none 
                  prose-headings:font-serif prose-headings:text-emerald-400 prose-headings:mb-2 prose-headings:mt-4 first:prose-headings:mt-0
                  prose-p:text-slate-300 prose-p:leading-relaxed prose-p:mb-3
                  prose-strong:text-emerald-400 prose-strong:font-bold
                  prose-ul:list-disc prose-ul:pl-4 prose-ul:mb-3
                  prose-li:text-slate-400 prose-li:mb-1
                  prose-hr:border-slate-800/80 prose-hr:my-4">
                  <ReactMarkdown remarkPlugins={[remarkGfm]}>
                    {content + (loading ? " ▋" : "")}
                  </ReactMarkdown>
                </article>
              )}
            </div>

            {/* Micro Footer */}
            <div className="px-5 py-2.5 bg-slate-950/40 text-center border-t border-slate-800/60">
              <p className="text-[8px] text-slate-600 uppercase tracking-widest">Sukhan AI Dictionary Context Helper</p>
            </div>
          </motion.div>
        </div>
      )}
    </AnimatePresence>
  );
}