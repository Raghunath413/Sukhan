"use client";

import React from "react";
import { motion } from "framer-motion";
import { Feather, Heart, Share2, ArrowRight } from "lucide-react";
import Link from "next/link";

interface PoemCardProps {
  p: any;
  onShare: (e: React.MouseEvent, id: string, name: string) => void;
}

const PoemCard = ({ p, onShare = () => {} }: PoemCardProps) => {
  // Data normalize karein (kyunki fields alag-alag ho sakte hain)
  const categoryName = p.category?.name || p.category || "Kalaam";
  const poetName = p.poet?.name || p.poet || "Unknown";
  const hindiContent = p.content?.hindi || p.hindi || "";
  const englishContent = p.content?.roman || p.roman || "";
  const title = p.title || "Untitled";
  const poemId = p._id || p.id || "#";

  return (
    <motion.div
      whileHover={{ y: -5 }}
      className="group bg-slate-900/40 rounded-[2.5rem] p-10 border border-slate-800/60 hover:bg-slate-900 hover:border-emerald-500/20 transition-all relative overflow-hidden flex flex-col justify-between"
    >
      {/* Background Icon */}
      <div className="absolute top-8 right-8 text-emerald-500/20 group-hover:text-emerald-500/40 transition-colors">
        <Feather size={40} />
      </div>

      <div className="relative z-10">
        {/* Category */}
        <span className="text-[10px] font-black text-emerald-500 uppercase tracking-widest">
          {categoryName}
        </span>

        {/* Title */}
        <h3 className="text-2xl font-serif italic text-white mt-2 mb-6 group-hover:text-emerald-400 transition-colors">
          {title}
        </h3>

        {/* Hindi Preview - Taking first line and adding quotes */}
        <p className="text-xl font-serif text-slate-400 leading-relaxed mb-8 italic">
          {`"${englishContent.split('\n')[0]}..."`}
        </p>
      </div>

      {/* Footer */}
      <div className="relative z-10 flex justify-between items-center">
        <p className="text-sm font-bold text-slate-500 uppercase tracking-tighter">
          — {poetName}
        </p>
        <div className="flex gap-4">
          <button className="text-slate-500 hover:text-pink-500 transition-colors">
            <Heart size={18} />
          </button>
          <button
            onClick={(e) => {
            e.preventDefault();
            e.stopPropagation();
            onShare(e, poemId, title);
          }}
            className="text-slate-500 hover:text-blue-400 transition-colors">
            <Share2 size={18} />
          </button>
          <Link href={`/poems/${poemId}`} className="text-emerald-500 hover:scale-125 transition-transform ml-2">
            <ArrowRight size={20} />
          </Link>
        </div>
      </div>
    </motion.div>
  );
};

export default PoemCard;