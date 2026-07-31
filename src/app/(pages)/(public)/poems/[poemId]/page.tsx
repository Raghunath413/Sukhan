"use client";

import React, { use, useState, useEffect } from "react";
import { motion, AnimatePresence } from "framer-motion";
import {
  Heart,
  User,
  Copy,
  Check,
  Eye,
  MessageCircle,
  Feather,
  Bookmark,
  Sparkles,
  ImageIcon,
  XIcon,
  Plus,
  Share2,
  Volume2,
  Pause,
  Loader2
} from "lucide-react";
import Link from "next/link";
import { fetchPoemById } from "@/services/poems.service";
import { toast } from "sonner";
import { useDispatch, useSelector } from "react-redux";
import { toggleLike, toggleSave } from "@/redux/slices/authSlice";
import { RootState, AppDispatch } from "@/redux/store";
import { fetchStreamingPoetryAnalysis, fetchWordMeaning } from "@/services/ai.service";
import MeaningCard from "@/components/MeaningCard";
// import CardGenerator from "@/components/poemCard/CardGenerator";
import { transliterate } from "@/utils/transliterate";
import CommentSection from "@/components/CommentSection";
import AksEShayariModal from "@/components/AksEShayariModal";
import WordMeaningCard from "@/components/WordMeaningCard";

interface PageProps {
  params: Promise<{ poemId: string }>;
}

export default function SinglePoemPage({ params }: PageProps) {
  const { poemId } = use(params);
  const dispatch = useDispatch<AppDispatch>();
  const { user, isAuthenticated, likedPoems, savedPoems } = useSelector((state: RootState) => state.auth)
  const [poem, setPoem] = useState<any>(null);
  const [loading, setLoading] = useState(true);
  const [activeTab, setActiveTab] = useState<"hindi" | "roman" | "urdu">("hindi");
  const [copied, setCopied] = useState(false);
  // const [isCardModalOpen, setIsCardModalOpen] = useState(false);
  const [isAksModalOpen, setIsAksModalOpen] = useState(false);
  const [isMenuOpen, setIsMenuOpen] = useState(false);

  const isLiked = likedPoems?.some((p: any) => p._id === poemId || p === poemId);
  const isSaved = savedPoems?.some((p: any) => p._id === poemId || p === poemId);
  const [isMeaningOpen, setIsMeaningOpen] = useState(false);
  const [aiAnalysis, setAiAnalysis] = useState("");
  const [aiLoading, setAiLoading] = useState(false);
  const [isMounted, setIsMounted] = useState(false);

  const [isPlaying, setIsPlaying] = useState(false);
  const [audioInstance, setAudioInstance] = useState<HTMLAudioElement | null>(null);
  const [audioLoading, setAudioLoading] = useState(false);
  const [selectedWord, setSelectedWord] = useState<string>("");
  const [wordMeaning, setWordMeaning] = useState<string>("");
  const [wordLoading, setWordLoading] = useState<boolean>(false);
  const [isWordCardOpen, setIsWordCardOpen] = useState<boolean>(false);

  const hasAudio = poem?.hasAudio === true && !!poem?.audioUrl;

  const handleToggleAudio = () => {
    if (!poem?.audioUrl) return;

    if (isPlaying) {
      audioInstance?.pause();
      setIsPlaying(false);
    } else {
      if (audioInstance) {
        audioInstance.play();
        setIsPlaying(true);
      } else {
        setAudioLoading(true);
        const newAudio = new Audio(poem.audioUrl);
        
        newAudio.play().then(() => {
          setAudioLoading(false);
          setIsPlaying(true);
        }).catch((err) => {
          setAudioLoading(false);
          console.error("Audio Playback Error:", err);
          toast.error("Audio play nahi ho saka!");
        });

        newAudio.onended = () => setIsPlaying(false);
        setAudioInstance(newAudio);
      }
    }
  };

  useEffect(() => {
    return () => {
      if (audioInstance) {
        audioInstance.pause();
        audioInstance.src = "";
      }
    };
  }, [audioInstance]);

  const commentRef = React.useRef<HTMLDivElement>(null);

  const scrollToComments = () => {
    commentRef.current?.scrollIntoView({ behavior: "smooth" });
  };

  useEffect(() => {
    setIsMounted(true);
  }, []);


  // Is logic ko render se pehle rakhein
  const getPoemBody = () => {
    const hindiText = poem?.content?.hindi || "";
    // Jab tak mount na ho, sirf Hindi dikhao (Server match)
    if (!isMounted || activeTab === "hindi") return hindiText;

    if (activeTab === "urdu") {
      const response = transliterate(hindiText, "urdu");
      console.log(response);
      return response;
    }
    if (activeTab === "roman") return poem?.content?.roman || transliterate(hindiText, "roman");
    return hindiText;
  };

  const displayTitle = activeTab === "hindi" ? poem?.title : transliterate(poem?.title, activeTab);

  const handleShare = async (e: React.MouseEvent, id: string, displayTitle: string) => {
    e.preventDefault();
    const shareUrl = `${window.location.origin}/poems/${id}`;
    const shareText = `Kulliyat-e-Sukhan par ye khoobsurat kalaam padhein: "${displayTitle}"\nPadhne ke liye niche click karein:`;

    if (navigator.share) {
      try {
        await navigator.share({
          title: displayTitle,
          text: shareText,
          url: shareUrl,
        });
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

  const handleWordClick = async (word: string) => {
    const cleanedWord = word.replace(/[.,\/#!$%\^&\*;:{}=\-_`~()?"'।']/g, "").trim();
    if (!cleanedWord) return;

    setSelectedWord(cleanedWord);
    setIsWordCardOpen(true);
    setWordLoading(true);
    setWordMeaning("");

    try {
      const fullContent = await getPoemBody();
      const response = await fetchWordMeaning(cleanedWord, fullContent);
      setWordMeaning(response.meaning || response); 
    } catch (error) {
      toast.error("Lafz ka matlab nahi mil saka.");
      setIsWordCardOpen(false);
    } finally {
      setWordLoading(false);
    }
  };

  const handleShowMeaning = async () => {

    setIsMeaningOpen(true);

    if (aiAnalysis) return;

    setAiLoading(true);

    setAiAnalysis("");

    try {

      let fullText = "";

      await fetchStreamingPoetryAnalysis(
        {
          title: poem.title,
          content:
            activeTab === "hindi"
              ? poem.content?.hindi
              : poem.content?.roman,
          poet: poem.poet?.name,
        },

        (chunk) => {
          fullText += chunk;

          setAiAnalysis(fullText);
        }
      );

    } catch (error) {

      toast.error("AI Analysis failed.");

      setIsMeaningOpen(false);

    } finally {

      setAiLoading(false);
    }
  };

  useEffect(() => {
    const getPoem = async () => {
      try {
        const data = await fetchPoemById(poemId);
        if (data) setPoem(data);
      } catch (err) {
        console.error("Error loading poem:", err);
      } finally {
        setLoading(false);
      }
    };
    getPoem();
  }, [poemId]);

  // Copy Function
  const handleCopy = () => {
    const textToCopy = getPoemBody();

    if (textToCopy) {
      navigator.clipboard.writeText(textToCopy);
      setCopied(true);

      const scriptName = activeTab.charAt(0).toUpperCase() + activeTab.slice(1);
      toast.success(`Poem copied in ${scriptName} script!`);
      setTimeout(() => setCopied(false), 2000);
    }
  };

  // Like Toggle Function
  const handleLike = async () => {
    if (!isAuthenticated) {
      toast.error("Please login to like poems");
      return;
    }

    try {
      await dispatch(toggleLike(poemId)).unwrap();
      if (isLiked) {
        toast.success("Removed from liked poems");
      } else {
        toast.success("Added to liked poems");
      }
    } catch (error) {
      toast.error("Something went wrong");
    }
  };

  // Save Toggle Function
  const handleSave = async () => {
    if (!isAuthenticated) {
      toast.error("Please login to save poems");
      return;
    }

    try {
      await dispatch(toggleSave(poemId)).unwrap();
      if (isSaved) {
        toast.success("Removed from bookmarks");
      } else {
        toast.success("Saved to bookmarks");
      }
    } catch (error) {
      toast.error("Failed to save poem");
    }
  };

  if (loading) return (
    <div className="h-screen bg-[#020617] flex flex-col items-center justify-center gap-4">
      <div className="w-12 h-12 border-4 border-emerald-500/20 border-t-emerald-500 rounded-full animate-spin" />
      <p className="text-slate-500 font-serif italic">Harf chune ja rahe hain...</p>
    </div>
  );

  if (!poem) return <div className="h-screen bg-[#020617] text-white flex items-center justify-center">Poem not found.</div>;

  return (
    <main className="min-h-screen bg-[#020617] text-slate-200 pb-20 pt-24 selection:bg-emerald-500/30">
      {/* FLOATING ACTION MENU */}
      <div className="fixed bottom-8 right-8 z-50 flex flex-col-reverse items-end gap-4">
        {/* Main Trigger Button */}
        <button
          onClick={() => setIsMenuOpen(!isMenuOpen)}
          className="w-14 h-14 bg-emerald-500 text-white rounded-full shadow-[0_0_20px_rgba(16,185,129,0.4)] flex items-center justify-center active:scale-90 transition-all z-50 hover:bg-emerald-400"
        >
          {isMenuOpen ? <XIcon size={24} /> : <Plus size={24} />}
        </button>

        {/* Options List */}
        <AnimatePresence>
          {isMenuOpen && (
            <motion.div
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: 20 }}
              className="flex flex-col gap-3 mb-2 items-end"
            >
              {hasAudio && (
                <motion.div
                  initial={{ opacity: 0, x: 20 }}
                  animate={{ opacity: 1, x: 0 }}
                  className="flex items-center gap-3 group cursor-pointer"
                  onClick={(e) => {
                    e.stopPropagation();
                    handleToggleAudio();
                  }}
                >
                  <span className="bg-slate-900/90 backdrop-blur-md text-white text-[10px] font-bold uppercase tracking-widest px-3 py-1.5 rounded-lg border border-slate-800 shadow-xl lg:opacity-0 lg:group-hover:opacity-100 transition-opacity duration-200">
                    {audioLoading ? "Buffering..." : isPlaying ? "Pause Audio" : "Suniye (Audio)"}
                  </span>
                  
                  <div className={`p-3 rounded-full bg-slate-900 border border-slate-800 shadow-2xl transition-all hover:border-emerald-500/50 hover:scale-110 
                    ${isPlaying ? "text-emerald-400 border-emerald-500/50 shadow-[0_0_15px_rgba(16,185,129,0.3)]" : "text-purple-400"}`}>
                    {audioLoading ? (
                      <Loader2 size={20} className="animate-spin" />
                    ) : isPlaying ? (
                      <Pause size={20} fill="currentColor" />
                    ) : (
                      <Volume2 size={20} />
                    )}
                  </div>
                </motion.div>
              )}
              {/* Menu Items Array for cleaner code */}
              {[
                { icon: <Heart size={20} fill={isLiked ? "currentColor" : "none"} />, label: "Like", color: isLiked ? "text-pink-500 bg-pink-500/10" : "text-slate-400", action: () => handleLike() },
                { icon: <Bookmark size={20} fill={isSaved ? "currentColor" : "none"} />, label: "Save", color: isSaved ? "text-amber-500 bg-amber-500/10" : "text-slate-400", action: () => handleSave() },
                { icon: <Sparkles size={20} />, label: "AI Meaning", color: "text-emerald-400", action: () => handleShowMeaning() },
                // { icon: <ImageIcon size={20} />, label: "Create Card", color: "text-blue-400", action: () => setIsCardModalOpen(true) },
                { icon: <ImageIcon size={20} className="text-pink-400" />, label: "Aks-e-Shayari (AI)", color: "text-pink-400", action: () => setIsAksModalOpen(true) },
                { icon: <Copy size={20} />, label: copied ? "Copied!" : "Copy Poem", color: "text-slate-400", action: () => handleCopy() },
                { icon: <Share2 size={20} />, label: "Share", color: "text-slate-400", action: (e: React.MouseEvent) => handleShare(e, poem._id, poem.title) },
                { icon: <MessageCircle size={20} />, label: "Comments", color: "text-purple-400", action: () => scrollToComments()},
              ].map((item, index) => (
                <motion.div
                  key={index}
                  initial={{ opacity: 0, x: 20 }}
                  animate={{ opacity: 1, x: 0 }}
                  transition={{ delay: index * 0.05 }}
                  className="flex items-center gap-3 group cursor-pointer"
                  onClick={(e) => {
                    item.action(e);
                    setIsMenuOpen(false);
                  }}
                >
                  {/* TOOLTIP / LABEL: Desktop par group-hover par dikhega, Mobile par hamesha dikhega */}
                  <span className="bg-slate-900/90 backdrop-blur-md text-white text-[10px] font-bold uppercase tracking-widest px-3 py-1.5 rounded-lg border border-slate-800 shadow-xl opacity-100 lg:opacity-0 lg:group-hover:opacity-100 transition-opacity duration-200 whitespace-nowrap">
                    {item.label}
                  </span>

                  {/* BUTTON ICON */}
                  <div className={`p-3 rounded-full bg-slate-900 border border-slate-800 shadow-2xl transition-all hover:border-emerald-500/50 hover:scale-110 ${item.color}`}>
                    {item.icon}
                  </div>
                </motion.div>
              ))}
            </motion.div>
          )}
        </AnimatePresence>
      </div>

      {/* POEM CONTENT SECTION */}
      <section className="max-w-4xl mx-auto px-6 mt-12">
        <div className="text-center mb-16">
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            className="inline-block px-4 py-1.5 rounded-full bg-emerald-500/10 border border-emerald-500/20 text-emerald-400 text-[10px] font-black uppercase tracking-widest mb-6"
          >
            {poem.category?.name || "Kalaam"}
          </motion.div>

          <motion.h1
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.1 }}
            className={`text-lg md:text-4xl font-serif font-bold text-white mb-6 italic tracking-tight ${activeTab === 'urdu' ? 'font-urdu' : ''}`}
          >
            {displayTitle}
          </motion.h1>

          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            transition={{ delay: 0.2 }}
            className="flex items-center justify-center gap-6 text-slate-500 text-xs font-medium"
          >
            <Link href={`/poets/${poem.poet?._id}`} className="flex items-center gap-2 hover:text-emerald-400 transition-colors">
              <User size={14} className="text-emerald-500" /> {activeTab === 'urdu' ? transliterate(poem.poet?.name, 'urdu') : poem?.poet?.name}
            </Link>
            {/* <div className="flex items-center gap-2">
              <Eye size={14} /> {poem.views || 0} Views
            </div> */}
            <div className="flex items-center gap-2">
              <MessageCircle size={14} /> {poem.commentsCount || 0}
            </div>
          </motion.div>
        </div>

        {/* CONTENT SWITCHER (Hindi / Roman) */}
        <div className="flex justify-center mb-12">
          <div className="p-1 bg-slate-900 border border-slate-800 rounded-2xl flex gap-1">
            {['hindi', 'roman', 'urdu'].map((tab) => (
              <button
                key={tab}
                onClick={() => setActiveTab(tab as any)}
                className={`px-6 py-2 rounded-xl text-[10px] font-black uppercase tracking-widest transition-all ${activeTab === tab ? "bg-emerald-600 text-white shadow-lg" : "text-slate-500 hover:text-slate-200"}`}
              >
                {tab}
              </button>
            ))}
          </div>
        </div>

        {/* THE SHAYARI BLOCK */}
        <div className="relative">
          <QuoteIcon className="absolute -top-10 -left-10 text-slate-800/20 w-32 h-32" />

          <motion.div
            key={activeTab}
            dir={activeTab === "urdu" ? "rtl" : "ltr"}
            initial={{ opacity: 0, x: activeTab === 'hindi' ? -20 : 20 }}
            animate={{ opacity: 1, x: 0 }}
            transition={{ duration: 0.4 }}
            className={`relative z-10 bg-slate-900/20 border border-slate-800/40 rounded-[3rem] p-12 md:p-20 text-center ${activeTab === "urdu" ? "font-urdu" : "font-serif"}`}
          >
            <div className={`whitespace-pre-line leading-[2.5] md:leading-[3] text-slate-200 italic ${activeTab === "urdu" ? "text-xl md:text-2xl md:text-4xl font-urdu" : "font-serif text-xl md:text-2xl"}`}>
              {getPoemBody().split("\n").map((line: string, lineIndex: number) => (
                <div key={lineIndex} className="mb-2">
                  {line.split(" ").map((word: string, wordIndex: number) => {
                    return (
                      <span
                        key={wordIndex}
                        onClick={() => handleWordClick(word)}
                        className="inline-block cursor-pointer mx-1 px-0.5 rounded transition-all duration-200 hover:bg-emerald-500/20 hover:text-emerald-300 active:scale-95 select-none"
                        title="Click for meaning"
                      >
                        {word}
                      </span>
                    );
                  })}
                </div>
              ))}
            </div>

            <div className="mt-16 flex justify-center">
              <div className="w-16 h-1 bg-gradient-to-r from-transparent via-emerald-500/50 to-transparent" />
            </div>
          </motion.div>
        </div>
      </section>

      {/* FOOTER POET MINI-CARD */}
      <section className="max-w-2xl mx-auto px-6 mt-20">
        <Link href={`/poets/${poem.poet?._id}`} className="group p-8 bg-gradient-to-br from-slate-900 to-slate-950 border border-slate-800 rounded-[2rem] flex items-center gap-6 hover:border-emerald-500/30 transition-all">
          <div className="w-16 h-16 rounded-2xl overflow-hidden grayscale group-hover:grayscale-0 transition-all">
            <img src={poem.poet?.image || "/api/placeholder/100/100"} alt={poem.poet?.name} className="w-full h-full object-cover" />
          </div>
          <div>
            <p className="text-[10px] font-black text-emerald-500 uppercase tracking-widest mb-1">Written By</p>
            <h3 className="text-xl font-serif text-white group-hover:text-emerald-400 transition-colors">{poem.poet?.name}</h3>
            <p className="text-sm text-slate-500">Read more from this poet</p>
          </div>
          <div className="ml-auto p-3 rounded-xl bg-slate-800 group-hover:bg-emerald-500 transition-colors">
            <Feather size={20} className="text-white" />
          </div>
        </Link>
      </section>

      <section ref={commentRef} className="px-6">
        <CommentSection poemId={poemId} userId={user?._id} />
      </section>

      {/* MEANING MODAL */}
      <MeaningCard
        isOpen={isMeaningOpen}
        onClose={() => setIsMeaningOpen(false)}
        content={aiAnalysis}
        loading={aiLoading}
      />

      {/* <CardGenerator
        isOpen={isCardModalOpen}
        onClose={() => setIsCardModalOpen(false)}
        poem={{
          title: poem?.title,
          content: activeTab === "hindi" ? poem?.content?.hindi : poem?.content?.roman,
          poet: poem.poet?.name
        }}
      /> */}
      <AksEShayariModal
        isOpen={isAksModalOpen}
        onClose={() => setIsAksModalOpen(false)}
        poem={{
          title: poem?.title,
          content: activeTab === "hindi" ? poem?.content?.hindi : activeTab === "urdu" ? transliterate(poem?.content?.hindi, "urdu") : poem?.content?.roman,
          poet: poem.poet?.name || "Unknown"
        }}
      />

      {/* WORD MEANING POPUP CARD */}
      <WordMeaningCard
        isOpen={isWordCardOpen}
        onClose={() => setIsWordCardOpen(false)}
        word={selectedWord}
        content={wordMeaning}
        loading={wordLoading}
      />
    </main>
  );
}

// Background Decorative Icon
function QuoteIcon({ className }: { className?: string }) {
  return (
    <svg viewBox="0 0 24 24" fill="currentColor" className={className} xmlns="http://www.w3.org/2000/svg">
      <path d="M14.017 21L14.017 18C14.017 16.8954 14.9124 16 16.017 16H19.017C19.5693 16 20.017 15.5523 20.017 15V9C20.017 8.44772 19.5693 8 19.017 8H16.017C14.9124 8 14.017 7.10457 14.017 6V3L14.017 3C14.017 1.89543 14.9124 1 16.017 1H19.017C21.2261 1 23.017 2.79086 23.017 5V15C23.017 18.3137 20.3307 21 17.017 21H14.017ZM1 21L1 18C1 16.8954 1.89543 16 3 16H6C6.55228 16 7 15.5523 7 15V9C7 8.44772 6.55228 8 6 8H3C1.89543 8 1 7.10457 1 6V3L1 3C1 1.89543 1.89543 1 3 1H6C8.20914 1 10 2.79086 10 5V15C10 18.3137 7.31371 21 4 21H1Z" />
    </svg>
  );
}