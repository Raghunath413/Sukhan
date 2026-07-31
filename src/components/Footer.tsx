import Link from "next/link";
import { Feather, Heart, Instagram, Twitter, Mail, MapPin, Globe } from "lucide-react";

const Footer = () => {
  return (
    <footer className="bg-slate-950 text-slate-400 py-20 px-6 border-t border-slate-900 shadow-2xl">
      <div className="max-w-7xl mx-auto grid grid-cols-1 md:grid-cols-4 gap-12">
        
        {/* 1. Brand & Tagline */}
        <div className="space-y-6">
          <Link href="/" className="flex flex-col group">
            <span className="text-3xl font-black tracking-tighter text-emerald-500 leading-none group-hover:text-emerald-400 transition-colors italic">
              SUKHAN
            </span>
            <span className="text-[10px] font-bold text-slate-600 uppercase tracking-[0.3em] mt-1">
              Adab-e-Urdu Initiative
            </span>
          </Link>
          <p className="text-sm leading-relaxed font-serif italic text-slate-500">
            "Humne toh sirf jazbaat likhe hain, magar duniya usey shayari samajhti hai." Ek aisi jagah jahan alfaaz dil ko chhu lete hain.
          </p>
          <div className="flex gap-4">
            <Link href="#" className="p-2.5 bg-slate-900 rounded-xl border border-slate-800 hover:text-emerald-400 hover:border-emerald-500/30 transition-all"><Instagram size={18}/></Link>
            <Link href="#" className="p-2.5 bg-slate-900 rounded-xl border border-slate-800 hover:text-emerald-400 hover:border-emerald-500/30 transition-all"><Twitter size={18}/></Link>
            <Link href="#" className="p-2.5 bg-slate-900 rounded-xl border border-slate-800 hover:text-emerald-400 hover:border-emerald-500/30 transition-all"><Mail size={18}/></Link>
          </div>
        </div>

        {/* 2. Adab (Categories) */}
        <div>
          <h3 className="text-white font-black text-xs uppercase tracking-widest mb-8">Sannaf (Categories)</h3>
          <ul className="space-y-4 text-sm font-medium">
            <li><Link href="#" className="hover:text-emerald-400 transition-colors flex items-center gap-2 group"><span className="w-1 h-1 bg-slate-700 rounded-full group-hover:bg-emerald-500 transition-all"/> Ghazals</Link></li>
            <li><Link href="#" className="hover:text-emerald-400 transition-colors flex items-center gap-2 group"><span className="w-1 h-1 bg-slate-700 rounded-full group-hover:bg-emerald-500 transition-all"/> Nazms & Rubai</Link></li>
            <li><Link href="#" className="hover:text-emerald-400 transition-colors flex items-center gap-2 group"><span className="w-1 h-1 bg-slate-700 rounded-full group-hover:bg-emerald-500 transition-all"/> Sufi Poetry</Link></li>
            <li><Link href="#" className="hover:text-emerald-400 transition-colors flex items-center gap-2 group"><span className="w-1 h-1 bg-slate-700 rounded-full group-hover:bg-emerald-500 transition-all"/> Modern Verse</Link></li>
          </ul>
        </div>

        {/* 3. Community Links */}
        <div>
          <h3 className="text-white font-black text-xs uppercase tracking-widest mb-8">Community</h3>
          <ul className="space-y-4 text-sm font-medium">
            <li><Link href="#" className="hover:text-emerald-400 transition-colors">Submit Poetry</Link></li>
            <li><Link href="#" className="hover:text-emerald-400 transition-colors">Poets Directory</Link></li>
            <li><Link href="#" className="hover:text-emerald-400 transition-colors">Literature Events</Link></li>
            <li><Link href="#" className="hover:text-emerald-400 transition-colors text-emerald-500">Donate for Art</Link></li>
          </ul>
        </div>

        {/* 4. Contact & Identity */}
        <div>
          <h3 className="text-white font-black text-xs uppercase tracking-widest mb-8">Connect With Us</h3>
          <ul className="space-y-5 text-sm text-slate-400">
            <li className="flex items-start gap-4">
              <MapPin size={18} className="text-emerald-500 shrink-0"/>
              <span className="leading-relaxed">Virtual Hub for Literature, <br/> New Delhi, India</span>
            </li>
            <li className="flex items-center gap-4">
              <Globe size={18} className="text-emerald-500 shrink-0"/>
              <span className="font-bold tracking-tight">://sukhan.com</span>
            </li>
            <li className="pt-4">
              <div className="p-4 rounded-2xl bg-emerald-500/5 border border-emerald-500/10 text-emerald-400 text-[10px] font-bold uppercase tracking-widest text-center">
                Spreading Adab Worldwide
              </div>
            </li>
          </ul>
        </div>

      </div>

      {/* Bottom Bar */}
      <div className="max-w-7xl mx-auto mt-20 pt-8 border-t border-slate-900 flex flex-col md:flex-row justify-between items-center gap-6">
        <p className="text-[10px] font-black uppercase tracking-[0.4em] text-slate-600">
          © 2024 SUKHAN. Crafted with <Heart size={10} className="inline mx-1 text-emerald-600"/> for Poetry Lovers.
        </p>
        <div className="flex gap-8 text-[9px] font-black uppercase tracking-widest text-slate-600">
          <Link href="#" className="hover:text-white transition-colors">Privacy Policy</Link>
          <Link href="#" className="hover:text-white transition-colors">Terms of Art</Link>
        </div>
      </div>
    </footer>
  );
};

export default Footer;
