"use client";

import React from "react";
import { motion } from "framer-motion";
import { User, Globe, Calendar, ArrowRight, Share2 } from "lucide-react";
import Link from "next/link";

interface PoetCardProps {
  poet: any;
  onShare: (e: React.MouseEvent, id: string, name: string) => void;
}

const PoetCard = ({ poet, onShare }: PoetCardProps) => {
  return (
    <motion.div
      key={poet._id}
      initial={{ opacity: 0, scale: 0.95 }}
      whileInView={{ opacity: 1, scale: 1 }}
      whileHover={{ y: -8 }}
      transition={{ duration: 0.3 }}
      viewport={{ once: true }}
      className="group relative bg-slate-900/40 rounded-[2.5rem] border border-slate-800/60 overflow-hidden flex flex-col h-full"
    >
      {/* Card Header (Image/Placeholder) */}
      <div className="h-64 bg-slate-800 relative overflow-hidden">
        {poet.image ? (
          <img
            src={poet.image}
            alt={poet.name}
            className="w-full h-full object-cover grayscale group-hover:grayscale-0 transition-all duration-700"
          />
        ) : (
          <div className="w-full h-full flex items-center justify-center bg-gradient-to-br from-slate-800 to-slate-900">
            <User size={64} className="text-slate-700" />
          </div>
        )}

        <button
          onClick={(e) => {
            e.stopPropagation();
            onShare(e, poet._id, poet.name);
          }}
          className="absolute top-5 left-5 z-20 p-3 bg-slate-950/40 backdrop-blur-md border border-white/10 rounded-full text-white/70 hover:text-emerald-400 hover:border-emerald-500/50 hover:bg-slate-950/80 transition-all shadow-xl opacity-0 group-hover:opacity-100 transform -translate-x-2 group-hover:translate-x-0"
        >
          <Share2 size={18} />
        </button>
        
        {/* Popular Badge */}
        <div className="absolute top-4 right-4">
          {poet.popular && (
            <div className="bg-emerald-500 text-slate-950 text-[10px] font-black px-3 py-1 rounded-full uppercase">
              Popular
            </div>
          )}
        </div>

        {/* Era Badge */}
        <div className="absolute bottom-0 left-0 right-0 p-6 bg-gradient-to-t from-slate-950 to-transparent">
          <span className="text-[10px] font-black text-emerald-400 uppercase tracking-widest bg-emerald-500/10 px-2 py-1 rounded">
            {poet.era || "Classic"} Era
          </span>
        </div>
      </div>

      {/* Card Content */}
      <div className="p-8 flex-grow">
        <h3 className="text-3xl font-serif italic text-white mb-4 group-hover:text-emerald-400 transition-colors">
          {poet.name}
        </h3>
        
        {/* Bio with line clamp to keep cards even */}
        <p className="text-slate-400 text-sm font-serif italic leading-relaxed line-clamp-3 mb-6">
          {poet.bio ? `"${poet.bio}"` : "No biography available for this poet."}
        </p>

        {/* Metadata Grid */}
        <div className="grid grid-cols-2 gap-4 border-t border-slate-800/50 pt-6 mt-auto">
          <div className="flex items-center gap-2 text-slate-500">
            <Globe size={14} />
            <span className="text-xs font-bold uppercase tracking-tighter">
              {poet.country || "Unknown"}
            </span>
          </div>
          <div className="flex items-center gap-2 text-slate-500">
            <Calendar size={14} />
            <span className="text-xs font-bold uppercase tracking-tighter">
              {poet.birthYear || '?'} - {poet.deathYear || 'Present'}
            </span>
          </div>
        </div>
      </div>

      {/* Card Footer CTA */}
      <Link
        href={`/poets/${poet._id}`}
        className="p-6 bg-slate-900/50 border-t border-slate-800/50 flex justify-between items-center group-hover:bg-emerald-600 transition-all cursor-pointer"
      >
        <span className="text-xs font-black uppercase tracking-widest text-slate-400 group-hover:text-white">
          View Profile
        </span>
        <ArrowRight size={18} className="text-emerald-500 group-hover:text-white group-hover:translate-x-2 transition-all" />
      </Link>
    </motion.div>
  );
};

export default PoetCard;