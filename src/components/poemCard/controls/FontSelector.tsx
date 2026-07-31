"use client";

import { Type, AlignLeft, Palette } from "lucide-react";

export default function FontSelector({
  fontSize, setFontSize,
  lineHeight, setLineHeight,
  fontFamily, setFontFamily,
  letterSpacing, setLetterSpacing,
  textAlign, setTextAlign // New suggestion
}: any) {
  
  const controls = [
    { label: "Size", min: 12, max: 48, step: 1, val: fontSize, set: setFontSize },
    { label: "Spacing", min: -1, max: 10, step: 0.5, val: letterSpacing, set: setLetterSpacing },
    { label: "Height", min: 1, max: 2.5, step: 0.1, val: lineHeight, set: setLineHeight },
  ];

  return (
    <section className="space-y-6 p-4 bg-slate-900/50 rounded-xl border border-slate-800">
      <header className="flex items-center gap-2 mb-2">
        <Type size={14} className="text-emerald-500" />
        <h3 className="text-[10px] font-black text-emerald-500 uppercase tracking-widest">
          Typography
        </h3>
      </header>

      <div className="space-y-5">
        {controls.map((ctrl) => (
          <div key={ctrl.label} className="space-y-2">
            <div className="flex justify-between text-[10px] text-slate-400 font-medium">
              <span>{ctrl.label}</span>
              <span className="text-emerald-400">{ctrl.val}</span>
            </div>
            <input
              type="range"
              min={ctrl.min}
              max={ctrl.max}
              step={ctrl.step}
              value={ctrl.val}
              onChange={(e) => ctrl.set(parseFloat(e.target.value))}
              className="w-full h-1.5 bg-slate-700 rounded-lg appearance-none cursor-pointer accent-emerald-500"
            />
          </div>
        ))}

        <div className="space-y-2">
          <span className="text-[10px] text-slate-400 font-medium">Typeface</span>
          <select
            value={fontFamily}
            onChange={(e) => setFontFamily(e.target.value)}
            className="w-full bg-slate-800 text-slate-200 text-xs p-2.5 rounded-lg border border-slate-700 focus:ring-1 focus:ring-emerald-500 outline-none"
          >
            <option value="serif">Classic Serif</option>
            <option value="sans-serif">Modern Sans</option>
            <option value="'Playfair Display', serif">Elegant (Premium)</option>
            <option value="'Dancing Script', cursive">Handwritten</option>
          </select>
        </div>
      </div>
    </section>
  );
}