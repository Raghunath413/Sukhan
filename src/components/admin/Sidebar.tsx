"use client";
import { useState } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { motion, AnimatePresence } from "framer-motion";
import { 
  LayoutDashboard, UserRound, PenTool, Library, 
  BookOpen, CreditCard, ShieldCheck, MoreHorizontal, X,
  LifeBuoy, ExternalLink,
  Volume2
} from "lucide-react";

const menuItems = [
  { name: "Dashboard", icon: LayoutDashboard, href: "/admin/dashboard", group: "Overview" },
  { name: "Poets", icon: UserRound, href: "/admin/poets", group: "Management" },
  { name: "Poems", icon: PenTool, href: "/admin/poems", group: "Management" },
  { name: "Collections", icon: Library, href: "/admin/collections", group: "Management" },
  { name: "Audio", icon: Volume2, href: "/admin/audio", group: "Management" },
  { name: "Books", icon: BookOpen, href: "/admin/books", group: "Assets" },
  { name: "Ownerships", icon: ShieldCheck, href: "/admin/poet-ownership", group: "Assets" },
  { name: "Payments", icon: CreditCard, href: "/admin/payments", group: "Sales" },
];

export default function AdminSidebar() {
  const pathname = usePathname();
  const [showMore, setShowMore] = useState(false);

  const mainItems = menuItems.slice(0, 4);
  const otherItems = menuItems.slice(4);
  
  // Groups array
  const groups = ["Overview", "Management", "Assets", "Sales"];

  return (
    <>
      {/* DESKTOP SIDEBAR */}
      <aside className="hidden md:flex w-64 bg-slate-950 border-r border-white/5 flex-col p-4 h-full overflow-hidden">
        <div className="mb-10 px-4 mt-2">
          <h2 className="text-2xl font-bold bg-gradient-to-r from-emerald-400 to-amber-500 bg-clip-text text-transparent leading-none">
            Sukhan <span className="text-[10px] font-light text-white/40 uppercase tracking-widest block mt-1">Admin Panel</span>
          </h2>
        </div>

        <nav className="flex-1 space-y-8 overflow-y-auto pr-2 custom-scrollbar">
          {groups.map((group) => {
            const filteredItems = menuItems.filter(item => item.group === group);
            
            if (filteredItems.length === 0) return null;

            return (
              <div key={group} className="space-y-2">
                <p className="px-4 text-[10px] font-bold text-zinc-600 uppercase tracking-[0.2em]">{group}</p>
                <div className="space-y-1">
                  {filteredItems.map((item) => {
                    const isActive = pathname === item.href;
                    return (
                      <Link key={item.name} href={item.href}>
                        <div className={`relative flex items-center gap-3 px-4 py-2.5 rounded-xl transition-all duration-300 group
                          ${isActive ? 'text-emerald-400 bg-emerald-500/5' : 'text-zinc-400 hover:text-white hover:bg-white/5'}`}>
                          {isActive && (
                            <motion.div 
                              layoutId="active-pill" 
                              className="absolute inset-0 bg-emerald-500/10 rounded-xl border border-emerald-500/20" 
                            />
                          )}
                          <item.icon size={18} className={isActive ? "text-emerald-400" : "group-hover:scale-110 transition-transform"} />
                          <span className="text-sm font-medium tracking-tight">{item.name}</span>
                        </div>
                      </Link>
                    );
                  })}
                </div>
              </div>
            );
          })}
          {/* Support Card */}
          <div className="mt-8 mb-6 px-2">
            <div className="p-4 rounded-2xl bg-gradient-to-br from-zinc-900 to-[#0a0a0a] border border-white/5 relative overflow-hidden group">
              <div className="absolute -right-2 -top-2 w-16 h-16 bg-emerald-500/10 rounded-full blur-2xl group-hover:bg-emerald-500/20 transition-all" />
              <p className="text-xs font-bold text-white mb-1">Need help?</p>
              <p className="text-[10px] text-zinc-500 mb-3 leading-relaxed">Check our documentation.</p>
              <button className="w-full py-2 bg-white/5 hover:bg-white/10 border border-white/10 rounded-lg text-[10px] font-bold uppercase tracking-wider transition-all flex items-center justify-center gap-2">
                <LifeBuoy size={12} /> Docs
              </button>
            </div>
          </div>
        </nav>


        {/* Profile */}
        <div className="mt-auto border-t border-white/5 pt-4 px-2">
          <div className="flex items-center justify-between p-2 rounded-xl hover:bg-white/5 transition-colors">
            <div className="flex items-center gap-3">
              <div className="w-8 h-8 rounded-lg bg-emerald-500/20 flex items-center justify-center text-emerald-400 text-xs font-bold shadow-inner">AD</div>
              <div className="flex flex-col">
                <p className="text-xs font-bold text-white">Admin</p>
                <span className="text-[9px] text-zinc-500">v1.2.0</span>
              </div>
            </div>
            <Link href="/" className="text-zinc-500 hover:text-emerald-400 transition-colors">
              <ExternalLink size={14} />
            </Link>
          </div>
        </div>
      </aside>

      {/* MOBILE BOTTOM NAV & DRAWER (Remains same as your working version) */}
      <div className="fixed bottom-0 left-0 right-0 md:hidden z-[100]">
        <div className="bg-[#0a0a0a]/90 backdrop-blur-xl border-t border-white/10 px-2 py-2 flex justify-around items-center pb-safe">
          {mainItems.map((item) => {
            const isActive = pathname === item.href;
            return (
              <Link key={item.name} href={item.href} className="flex flex-col items-center flex-1">
                <div className={`p-2 rounded-xl transition-colors ${isActive ? "text-emerald-400 bg-emerald-500/10" : "text-zinc-500"}`}>
                  <item.icon size={20} />
                </div>
                <span className={`text-[9px] mt-1 ${isActive ? "text-emerald-400 font-bold" : "text-zinc-600"}`}>{item.name}</span>
              </Link>
            );
          })}
          <button onClick={() => setShowMore(true)} className="flex flex-col items-center flex-1">
            <div className="p-2 text-zinc-500"><MoreHorizontal size={20} /></div>
            <span className="text-[9px] text-zinc-600">More</span>
          </button>
        </div>
      </div>

      <AnimatePresence>
        {showMore && (
          <>
            <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} onClick={() => setShowMore(false)} className="fixed inset-0 bg-black/60 z-[110] md:hidden" />
            <motion.div initial={{ y: "100%" }} animate={{ y: 0 }} exit={{ y: "100%" }} transition={{ type: "spring", damping: 20, stiffness: 150 }} className="fixed bottom-0 left-0 right-0 bg-[#0a0a0a] border-t border-emerald-500/20 rounded-t-[2.5rem] p-8 pb-24 z-[120] md:hidden shadow-[0_-10px_40px_rgba(0,0,0,0.8)]">
              <div className="w-12 h-1.5 bg-white/10 rounded-full mx-auto mb-6" />
              <div className="flex justify-between items-center mb-8">
                <h3 className="text-lg font-bold text-white tracking-tight">Tools</h3>
                <button onClick={() => setShowMore(false)} className="p-3 bg-white/5 rounded-2xl text-zinc-400"><X size={20} /></button>
              </div>
              <div className="grid grid-cols-3 gap-3">
                {otherItems.map((item) => (
                  <Link key={item.name} href={item.href} onClick={() => setShowMore(false)} className="flex flex-col items-center justify-center p-5 rounded-3xl bg-zinc-900/50 border border-white/5 active:bg-emerald-500/10 transition-all group">
                    <div className="w-12 h-12 rounded-2xl bg-white/5 flex items-center justify-center mb-3 group-active:scale-90 transition-transform">
                      <item.icon size={24} className="text-emerald-400" />
                    </div>
                    <span className="text-[10px] text-center font-bold text-zinc-400 tracking-wide uppercase">{item.name}</span>
                  </Link>
                ))}
              </div>
            </motion.div>
          </>
        )}
      </AnimatePresence>
    </>
  );
}