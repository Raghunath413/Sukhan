"use client";

import { motion } from "framer-motion";
import { Feather, Heart, Share2, PenTool, ArrowRight, Search, BookOpen } from "lucide-react";
import { fetchHomeData } from '@/services/data.service';
import Link from "next/link";
import { useEffect, useState } from "react";
import PoemCard from "@/components/cards/PoemCard";
import { toast } from "sonner";
// import dynamic from 'next/dynamic';


type Sher = {
  _id: string;
  content: string;
  poet: string;
};

type Poetry = {
  _id: string;
  title: string;
  poet: string;
  category: string;
  hindi: string;
};

type Book = {
  _id: string;
  title: string;
  author: string;
  coverImage: string;
  price: number;
  affiliateLink: string;
};

type HomeData = {
  sher: Sher;
  poetryOfCategories: Poetry[];
  featuredBooks: Book[];
};

export default function SukhanHome() {

  const [data, setData] = useState<HomeData | null>(null);
  const [loadingData, setLoadingData] = useState(true);

  const handleShare = async (e: React.MouseEvent, id: string, title: string) => {
    e.preventDefault(); 
    const shareUrl = `${window.location.origin}/poems/${id}`;

    if (navigator.share) {
      try {
        await navigator.share({
          title: title,
          text: `Kulliyat-e-Sukhan par ye khoobsurat kalaam padhein: "${title}"`,
          url: shareUrl,
        });
        toast.success("Poem shared successfully!");
      } catch (err) {
        if ((err as Error).name !== 'AbortError') {
          toast.error("Problem in sharing the poem!");
        }
      }
    } else {
      try {
        await navigator.clipboard.writeText(shareUrl);
        toast.success("Link copied to clipboard!");
      } catch (err) {
        toast.error("Link not copied!");
      }
    }
  };

  // const Scene = dynamic(() => import('@/components/Scene'), { 
  //   ssr: false,
  //   loading: () => <p className="text-white">Loading 3D Experience...</p>
  // });


  useEffect(() => {
    const loadData = async () => {
      try {
        const today = new Date().toISOString().split("T")[0]; // YYYY-MM-DD

        const cached = localStorage.getItem("homeData");

        if (cached) {
          const parsed = JSON.parse(cached);
          const data = parsed.data;

          // same date → use cache
          if (parsed.date === today && data) {
            setData(data);
            setLoadingData(false);
            return;
          }
        }

        // fetch new data
        const res = await fetchHomeData();

        setData(res);
        setLoadingData(false);

        // save to localStorage
        localStorage.setItem(
          "homeData",
          JSON.stringify({
            date: today,
            data: res,
          })
        );

      } catch (error) {
        console.error("Home load error:", error);
        setLoadingData(false);
      }
    };

    loadData();
  }, []);


  return (
    <main className="bg-slate-950 text-slate-200 min-h-screen">

      {/* 1. HERO SECTION (Deep Slate with Emerald Glow) */}
      <section className="relative py-28 px-6 bg-slate-950 overflow-hidden border-b border-slate-800/50">
        <div className="absolute top-0 right-0 w-[600px] h-[600px] bg-emerald-500/5 blur-[120px] -z-10 rounded-full" />

        <div className="max-w-7xl mx-auto grid md:grid-cols-2 gap-16 items-center">
          <motion.div
            initial={{ opacity: 0, x: -30 }}
            whileInView={{ opacity: 1, x: 0 }}
            transition={{ duration: 0.6 }}
          >
            <div className="inline-flex items-center gap-2 px-4 py-1.5 rounded-full bg-emerald-500/10 border border-emerald-500/20 text-emerald-400 text-[10px] font-black uppercase tracking-widest mb-8">
              <span className="w-2 h-2 rounded-full bg-emerald-500 animate-pulse" />
              Where words find their meaning
            </div>
            <h1 className="text-6xl md:text-8xl font-black mb-6 text-white leading-[1.1]">
              Sukhan <br />
              <span className="text-emerald-500 italic font-medium tracking-tight text-5xl md:text-7xl">Adab-e-Urdu.</span>
            </h1>
            <p className="text-lg text-slate-400 mb-10 max-w-md leading-relaxed font-serif italic">
              "Humne toh sirf jazbaat likhe hain, magar duniya usey shayari samajhti hai." - Explore the world of deep poetry.
            </p>
            <div className="flex flex-wrap gap-5">
              <button className="bg-emerald-600 hover:bg-emerald-500 text-white px-8 py-4 rounded-2xl font-bold transition-all shadow-xl shadow-emerald-950/20 flex items-center gap-2">
                Read Poetry <BookOpen size={18} />
              </button>
              <button className="bg-slate-800/50 hover:bg-slate-800 border border-slate-700 text-white px-8 py-4 rounded-2xl font-bold transition-all">
                Submit Your Ghazal
              </button>
            </div>
          </motion.div>

          {/* Featured Image or Visual */}
          <div className="relative group">
            <div className="absolute -inset-1 bg-gradient-to-r from-emerald-600 to-teal-600 rounded-3xl blur opacity-20 group-hover:opacity-40 transition duration-1000"></div>
            <div className="relative rounded-[2.5rem] bg-slate-900 border border-slate-800 p-8 h-[450px] flex flex-col justify-center text-center shadow-2xl overflow-hidden">
              <Feather className="absolute -top-10 -right-10 text-emerald-500/10 w-64 h-64 rotate-12" />
              <h2 className="text-3xl font-serif italic text-emerald-400 mb-6">Shayar-e-Hafta</h2>
              <p className="text-2xl font-serif leading-loose text-slate-200 px-6">
                {data?.sher?.content?.split('\n').slice(0, 1)}
              </p>
              <p className="text-2xl font-serif leading-loose text-slate-200 px-6">
                {data?.sher?.content?.split('\n').slice(1, 2)}
              </p>
              <p className="mt-8 text-sm font-bold text-emerald-500/60 uppercase tracking-widest">— {data?.sher?.poet}</p>
            </div>
          </div>
        </div>
      </section>

      {/* 2. CATEGORIES SECTION (Balanced Slate-900) */}
      <section className="py-20 bg-slate-900/50">
        <div className="max-w-7xl mx-auto px-6 grid grid-cols-2 md:grid-cols-4 gap-6 text-center">
          {[
            { icon: <PenTool className="text-emerald-500" />, t: "Ghazals", d: "Deep emotions" },
            { icon: <Feather className="text-emerald-500" />, t: "Nazms", d: "Modern narratives" },
            { icon: <Heart className="text-emerald-500" />, t: "Sufism", d: "Divine connection" },
            { icon: <Search className="text-emerald-500" />, t: "Archives", d: "Old classics" },
          ].map((item, i) => (
            <div key={i} className="p-8 rounded-[2rem] bg-slate-900 border border-slate-800 hover:border-emerald-500/30 transition-all group cursor-pointer">
              <div className="mb-4 flex justify-center group-hover:scale-110 transition-transform">{item.icon}</div>
              <h3 className="text-lg font-bold text-white mb-1">{item.t}</h3>
              <p className="text-xs text-slate-500">{item.d}</p>
            </div>
          ))}
        </div>
      </section>

      {/* 3. POETRY GRID (Premium Dark Cards) */}
      <section id="poetry" className="py-24 px-6 bg-slate-950">
        <div className="max-w-7xl mx-auto">
          <div className="flex flex-col md:flex-row justify-between items-end mb-16 gap-6">
            <div>
              <h2 className="text-4xl font-black text-white mb-4">Intikhab-e-Sukhan</h2>
              <p className="text-slate-500 italic font-serif">Selected masterpieces for the soulful reader.</p>
            </div>
            <Link href={'/poems'} className="text-emerald-500 font-bold flex items-center gap-2 hover:underline decoration-emerald-500/30 underline-offset-8 transition-all">
              View All Poems <ArrowRight size={18} />
            </Link>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
            {data?.poetryOfCategories?.map((p) => (
              <PoemCard
                key={p._id}
                p={p}
                onShare={(e, id, title) => handleShare(e, id, title)}
              />
            ))}
          </div>
        </div>
      </section>

      {/* 4. BOOKS SECTION (Premium Dark Cards) */}
      <section id="books" className="py-24 px-6 bg-slate-950 border-t border-slate-800/50">
        <div className="max-w-7xl mx-auto">

          {/* Header */}
          <div className="flex flex-col md:flex-row justify-between items-end mb-16 gap-6">
            <div>
              <h2 className="text-4xl font-black text-white mb-4">Kutub-e-Sukhan</h2>
              <p className="text-slate-500 italic font-serif">
                Timeless books to deepen your literary soul.
              </p>
            </div>

            <button className="text-emerald-500 font-bold flex items-center gap-2 hover:underline decoration-emerald-500/30 underline-offset-8 transition-all">
              View All Books <ArrowRight size={18} />
            </button>
          </div>

          {/* Grid */}
          <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-4 gap-8">
            {data?.featuredBooks?.map((book, i) => (
              <motion.div
                key={i}
                whileHover={{ y: -6 }}
                className="group bg-slate-900/40 rounded-[2rem] p-5 border border-slate-800/60 hover:bg-slate-900 hover:border-emerald-500/20 transition-all relative overflow-hidden"
              >

                {/* Glow Effect */}
                <div className="absolute inset-0 bg-gradient-to-br from-emerald-500/5 to-transparent opacity-0 group-hover:opacity-100 transition-all" />

                {/* Book Cover */}
                <div className="relative z-10 mb-5 overflow-hidden rounded-xl">
                  <img
                    src={book.coverImage}
                    alt={book.title}
                    className="w-full h-56 object-contain group-hover:scale-105 transition-transform duration-300"
                  />
                </div>

                {/* Content */}
                <div className="relative z-10">
                  <h3 className="text-lg font-semibold text-white line-clamp-2 mb-2">
                    {book.title}
                  </h3>

                  <p className="text-sm text-slate-400 mb-3 italic">
                    — {book.author}
                  </p>

                  {/* Price + CTA */}
                  <div className="flex justify-between items-center mt-4">
                    <span className="text-emerald-400 font-bold text-sm">
                      {book.price ? `₹${book.price}` : "Explore"}
                    </span>

                    <a
                      href={book.affiliateLink}
                      target="_blank"
                      className="text-xs font-bold text-slate-400 hover:text-emerald-400 transition"
                    >
                      View →
                    </a>
                  </div>
                </div>

              </motion.div>
            ))}
          </div>
        </div>
      </section>

      {/* 5. CALL TO ACTION (Balanced Deep Contrast) */}
      <section className="py-24 px-6">
        <div className="max-w-6xl mx-auto bg-gradient-to-br from-slate-900 to-slate-800 rounded-[3.5rem] p-12 md:p-24 text-center relative overflow-hidden border border-slate-700/50 shadow-2xl">
          <div className="absolute top-0 left-0 w-64 h-64 bg-emerald-500/5 blur-[100px] -z-10" />

          <div className="relative z-10">
            <h2 className="text-4xl md:text-6xl font-black text-white mb-8 tracking-tight">Apne Alfaaz Shaya Karein</h2>
            <p className="text-slate-400 text-lg mb-12 max-w-2xl mx-auto leading-relaxed font-serif">
              Sukhan sirf ek website nahi, ek tehreek hai. Agar aap bhi shayari likhte hain, toh aaj hi hamare sath judiye.
            </p>
            <div className="flex flex-col md:flex-row justify-center items-center gap-8">
              <button className="group flex items-center gap-4 bg-emerald-600 text-white px-10 py-5 rounded-2xl font-black text-xl hover:bg-emerald-500 transition-all shadow-xl shadow-emerald-950/40">
                Write Your Poetry
              </button>
              <div className="text-slate-500 font-bold uppercase tracking-widest text-[10px]">Over 10,000 Ghazals Shared</div>
            </div>
          </div>
        </div>
      </section>

    </main>
  );
}
