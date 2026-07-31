"use client";

import { ImageIcon, Sun, Maximize, Droplets } from "lucide-react";

export default function BackgroundSelector({
  setCustomBg, customBg,
  bgZoom, setBgZoom,
  bgBlur, setBgBlur,
  bgBrightness, setBgBrightness // Added for legibility
}: any) {

  const handleUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    // createObjectURL is faster and uses less memory than FileReader
    const imageUrl = URL.createObjectURL(file);
    setCustomBg(imageUrl);
  };

  return (
    <div className="space-y-6">
      {/* Upload Button */}
      <label className="group w-full py-4 border-2 border-dashed border-slate-700 rounded-2xl text-slate-400 text-xs flex flex-col items-center justify-center gap-2 hover:bg-slate-800 hover:border-emerald-500/50 cursor-pointer transition-all">
        <div className="p-2 bg-slate-800 group-hover:bg-emerald-500/10 rounded-full transition-colors">
          <ImageIcon size={18} className="group-hover:text-emerald-500" />
        </div>
        <span className="font-medium">{customBg ? "Change Background" : "Upload Background"}</span>
        <input type="file" accept="image/*" onChange={handleUpload} className="hidden" />
      </label>

      {customBg && (
        <div className="grid grid-cols-1 gap-5 p-4 bg-slate-800/30 rounded-2xl border border-slate-800">
          
          {/* Zoom Control */}
          <ControlSlider 
            label="Zoom" 
            icon={<Maximize size={12}/>} 
            val={bgZoom} 
            set={setBgZoom} 
            min={1} max={3} step={0.1} suffix="x" 
          />

          {/* Blur Control */}
          <ControlSlider 
            label="Blur" 
            icon={<Droplets size={12}/>} 
            val={bgBlur} 
            set={setBgBlur} 
            min={0} max={20} step={1} suffix="px" 
          />

          {/* Brightness Control - Essential for text contrast! */}
          <ControlSlider 
            label="Darken" 
            icon={<Sun size={12}/>} 
            val={bgBrightness} 
            set={setBgBrightness} 
            min={0.2} max={1} step={0.1} suffix="" 
          />
        </div>
      )}
    </div>
  );
}

// Reusable slider component to keep code DRY
function ControlSlider({ label, icon, val, set, min, max, step, suffix }: any) {
  return (
    <div className="space-y-2">
      <div className="flex justify-between items-center text-[10px] uppercase tracking-wider text-slate-500 font-bold">
        <div className="flex items-center gap-1.5">
          {icon} {label}
        </div>
        <span className="text-emerald-500">{val}{suffix}</span>
      </div>
      <input
        type="range"
        min={min}
        max={max}
        step={step}
        value={val}
        onChange={(e) => set(parseFloat(e.target.value))}
        className="w-full h-1 bg-slate-700 rounded-lg appearance-none cursor-pointer accent-emerald-500"
      />
    </div>
  );
}