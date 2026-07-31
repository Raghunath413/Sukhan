"use client";
import React, { useState, useRef, useMemo } from "react";
import { motion, AnimatePresence } from "framer-motion";
import CardPreview from "./CardPreview";
import FontSelector from "./controls/FontSelector";
import BackgroundSelector from "./controls/BackgroundSelector";
import { X, Palette, AlignLeft, AlignCenter, AlignRight, Sparkles, Paintbrush, Zap, Layers3, Scan } from "lucide-react";
import { exportAsImage } from "@/lib/exportAsImage";
import { toast } from "sonner";

const THEMES = [
  { id: "vintage", name: "Old Paper", bg: "bg-[#fdf6e3]", text: "text-stone-900", style: { backgroundImage: "url('https://www.transparenttextures.com/patterns/parchment.png')" } },
  { id: "royal", name: "Royal Night", bg: "bg-slate-950", text: "text-amber-200", glow: "#f59e0b" },
  { id: "mystic", name: "Mystic Sufi", bg: "bg-[#061a14]", text: "text-emerald-100/90", glow: "#10b981" },
];

const PRESET_COLORS = ["#ffffff", "#000000", "#f59e0b", "#10b981", "#3b82f6", "#ef4444"];

export default function CardGenerator({ isOpen, onClose, poem }: any) {
  const cardRef = useRef<HTMLDivElement>(null);
  const [isExporting, setIsExporting] = useState(false);

  // --- TYPOGRAPHY STATE ---
  const [fontSize, setFontSize] = useState(24);
  const [lineHeight, setLineHeight] = useState(1.6);
  const [letterSpacing, setLetterSpacing] = useState(0);
  const [fontFamily, setFontFamily] = useState("serif");
  const [textAlign, setTextAlign] = useState<"center" | "left" | "right">("center");
  const [fontColor, setFontColor] = useState("");

  // --- BACKGROUND STATE ---
  const [activeTheme, setActiveTheme] = useState(THEMES[1]); 
  const [customBg, setCustomBg] = useState<string | null>(null);
  const [bgZoom, setBgZoom] = useState(1);
  const [bgBlur, setBgBlur] = useState(0);
  const [bgBrightness, setBgBrightness] = useState(0.7); 
  const [overlayOpacity, setOverlayOpacity] = useState(0.2);
  
  // --- EFFECTS STATE ---
  const [isGlowActive, setIsGlowActive] = useState(false);
  const [isGlassActive, setIsGlassActive] = useState(false);
  const [frameStyle, setFrameStyle] = useState("classic");
  const [overlayTexture, setOverlayTexture] = useState<'none' | 'grain'>('none');
  const [cardScale, setCardScale] = useState(0.9);

  const derivedFontColor = useMemo(() => fontColor || (activeTheme.text.includes('amber') ? '#fde68a' : '#ffffff'), [fontColor, activeTheme]);
  const glowColor = useMemo(() => isGlowActive ? (fontColor || activeTheme.glow || '#ffffff') : null, [isGlowActive, fontColor, activeTheme.glow]);

  const handleDownload = async () => {
    if (!cardRef.current) return;
    setIsExporting(true);
    try {
      await exportAsImage(cardRef.current, `Sukhan-${poem.poet}`);
      toast.success("Artwork saved to your device!");
    } catch (err) {
      toast.error("Failed to save image.");
    } finally {
      setIsExporting(false);
    }
  };

  return (
    <AnimatePresence>
      {isOpen && (
        <div className="fixed inset-0 z-[110] flex items-center justify-center sm:p-4 overflow-hidden">
          <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} onClick={onClose} className="absolute inset-0 bg-black/95 backdrop-blur-xl" />

          {/* MAIN MODAL CONTAINER */}
          <motion.div initial={{ scale: 0.95, opacity: 0 }} animate={{ scale: 1, opacity: 1 }} exit={{ scale: 0.95, opacity: 0 }} className="relative bg-[#0f172a] border border-slate-800 w-full max-w-6xl sm:rounded-[2.5rem] overflow-hidden flex flex-col md:flex-row h-full md:h-[85vh] shadow-3xl">
            
            {/* PREVIEW AREA: Adjusted height and scaling for mobile */}
            <div className="flex-1 bg-black p-4 flex items-center justify-center relative overflow-hidden min-h-[320px] xs:min-h-[400px] md:min-h-full">
              <div className="scale-[0.55] xs:scale-[0.65] sm:scale-[0.8] md:scale-[0.9] lg:scale-100 origin-center transition-transform duration-500">
                <div 
                  style={{ transform: `scale(${cardScale})` }} 
                  className="origin-center transition-transform duration-300"
                >
                <CardPreview
                  poem={poem}
                  cardRef={cardRef}
                  activeTheme={activeTheme}
                  customBg={customBg}
                  bgZoom={bgZoom}
                  bgBlur={bgBlur}
                  bgBrightness={bgBrightness}
                  overlayOpacity={overlayOpacity}
                  frameStyle={frameStyle}
                  fontSize={fontSize}
                  lineHeight={lineHeight}
                  fontFamily={fontFamily}
                  textAlign={textAlign}
                  fontColor={fontColor}
                  derivedFontColor={derivedFontColor}
                  glowColor={glowColor}
                  isGlassActive={isGlassActive}
                  overlayTexture={overlayTexture}
                  letterSpacing={letterSpacing}
                />
                </div>
              </div>
            </div>

            {/* CONTROLS SIDEBAR: w-full on mobile, scrollable panel */}
            <div className="w-full md:w-[400px] bg-slate-900 border-t md:border-t-0 md:border-l border-slate-800 flex flex-col h-[55vh] md:h-auto overflow-hidden">
              <div className="p-5 md:p-6 border-b border-slate-800 flex justify-between items-center bg-slate-900/50 backdrop-blur-md sticky top-0 z-10">
                <h3 className="text-white font-bold tracking-tight text-sm md:text-base">Sukhan Studio</h3>
                <button onClick={onClose} className="text-slate-500 hover:text-white p-2 hover:bg-slate-800 rounded-full"><X size={18}/></button>
              </div>

              <div className="flex-1 overflow-y-auto p-5 md:p-6 space-y-8 pb-32">

                
                {/* 1. Theme & Background */}
                <section className="space-y-4">
                  <label className="text-[10px] font-black text-emerald-500 uppercase tracking-widest flex items-center gap-2">
                    <Layers3 size={12} /> Appearance
                  </label>
                  <div className="grid grid-cols-3 gap-2">
                    {THEMES.map((t) => (
                      <button key={t.id} onClick={() => { setActiveTheme(t); setCustomBg(null); }} className={`py-2 rounded-xl border text-[10px] font-bold transition-all ${activeTheme.id === t.id && !customBg ? 'border-emerald-500 bg-emerald-500/10 text-emerald-400' : 'border-slate-800 text-slate-500 hover:bg-slate-800'}`}>
                        {t.name}
                      </button>
                    ))}
                  </div>
                  <BackgroundSelector 
                    customBg={customBg} setCustomBg={setCustomBg} 
                    bgZoom={bgZoom} setBgZoom={setBgZoom} 
                    bgBlur={bgBlur} setBgBlur={setBgBlur}
                    bgBrightness={bgBrightness} setBgBrightness={setBgBrightness}
                  />
                </section>

                {/* 2. Text Effects */}
                <section className="space-y-4">
                  <label className="text-[10px] font-black text-amber-500 uppercase tracking-widest flex items-center gap-2">
                    <Scan size={12} /> Visual Style
                  </label>
                  <div className="grid grid-cols-2 gap-2">
                    <button onClick={() => setIsGlowActive(!isGlowActive)} className={`flex items-center justify-center gap-2 p-3 rounded-xl border text-xs font-bold transition-all ${isGlowActive ? 'bg-amber-500 border-amber-500 text-white' : 'border-slate-800 text-slate-500'}`}><Zap size={14} /> Glow</button>
                    <button onClick={() => setIsGlassActive(!isGlassActive)} className={`flex items-center justify-center gap-2 p-3 rounded-xl border text-xs font-bold transition-all ${isGlassActive ? 'bg-emerald-500 border-emerald-500 text-white' : 'border-slate-800 text-slate-500'}`}><Layers3 size={14} /> Glass</button>
                  </div>
                  
                  <div className="flex flex-wrap gap-2 py-2">
                    {PRESET_COLORS.map(c => (
                      <button key={c} onClick={() => setFontColor(c)} className={`w-8 h-8 rounded-full border-2 ${fontColor === c ? 'border-emerald-500 scale-110' : 'border-transparent'}`} style={{ backgroundColor: c }} />
                    ))}
                    <div className="relative w-8 h-8 rounded-full bg-slate-800 flex items-center justify-center border border-slate-700">
                        <input type="color" onChange={(e) => setFontColor(e.target.value)} className="absolute inset-0 opacity-0 cursor-pointer" />
                        <Palette size={12} className="text-slate-400" />
                    </div>
                  </div>
                </section>

                {/* 3. Typography */}
                <FontSelector 
                  fontSize={fontSize} setFontSize={setFontSize}
                  lineHeight={lineHeight} setLineHeight={setLineHeight}
                  fontFamily={fontFamily} setFontFamily={setFontFamily}
                  letterSpacing={letterSpacing} setLetterSpacing={setLetterSpacing}
                />

                {/* 4. Alignment */}
                <section className="space-y-4 pb-4">
                    <div className="flex bg-slate-800 p-1 rounded-xl">
                        {(['left', 'center', 'right'] as const).map((align) => (
                            <button key={align} onClick={() => setTextAlign(align)} className={`flex-1 flex justify-center py-2 rounded-lg transition-all ${textAlign === align ? 'bg-emerald-500 text-white' : 'text-slate-400'}`}>
                                {align === 'left' && <AlignLeft size={16}/>}
                                {align === 'center' && <AlignCenter size={16}/>}
                                {align === 'right' && <AlignRight size={16}/>}
                            </button>
                        ))}
                    </div>
                </section>

                {/* 5. Canvas/Card Size Control */}
                <section className="space-y-4">
                  <label className="text-[10px] font-black text-blue-500 uppercase tracking-widest flex items-center gap-2">
                    <Scan size={12} /> Card Size / Zoom
                  </label>
                  
                  <div className="space-y-3">
                    <div className="flex justify-between items-center text-[10px] text-slate-500 font-bold uppercase">
                      <span>Small</span>
                      <span className="text-blue-400">{Math.round(cardScale * 100)}%</span>
                      <span>Full</span>
                    </div>
                    <input
                      type="range"
                      min="0.5"   // 50% minimum chhota
                      max="1.2"   // 120% maximum bada
                      step="0.05"
                      value={cardScale}
                      onChange={(e) => setCardScale(parseFloat(e.target.value))}
                      className="w-full h-1.5 bg-slate-800 rounded-lg appearance-none cursor-pointer accent-blue-500"
                    />
                  </div>
                </section>
              </div>

              {/* ACTION FOOTER: Sticky for both mobile and desktop */}
              <div className="p-5 md:p-6 bg-slate-900 border-t border-slate-800 sticky bottom-0 z-20">
                <button 
                  onClick={handleDownload}
                  disabled={isExporting}
                  className="w-full py-4 bg-emerald-600 hover:bg-emerald-500 disabled:opacity-50 text-white rounded-2xl font-bold text-xs uppercase tracking-widest flex items-center justify-center gap-2 transition-all active:scale-95 shadow-lg shadow-emerald-900/20"
                >
                  {isExporting ? "Processing..." : <><Sparkles size={16} /> Save Poem Card</>}
                </button>
              </div>
            </div>
          </motion.div>
        </div>
      )}
    </AnimatePresence>
  );
}