"use client";

import React, { useEffect, useState } from "react";
import { useDispatch, useSelector } from "react-redux";
import { RootState, AppDispatch } from "@/redux/store";
import { deleteProfile, getLikedPoems, getSavedPoems, logout } from "@/redux/slices/authSlice";
import { 
  User as UserIcon, 
  Heart, 
  Bookmark, 
  LogOut, 
  Settings, 
  Feather,
  ChevronRight,
  ShieldCheck,
  Languages,
  Trash2,
  Lock,
  Mail
} from "lucide-react";
import Link from "next/link";
import { toast } from "sonner";
import { motion, AnimatePresence } from "framer-motion";
import ConfirmModal from "@/components/ConfirmModal";

export default function ProfilePage() {
  const dispatch = useDispatch<AppDispatch>();
  const { user, likedPoems, savedPoems, isAuthenticated } = useSelector((state: RootState) => state.auth);
  
  const [activeTab, setActiveTab] = useState<"liked" | "saved" | "settings">("liked");
  const [modalType, setModalType] = useState<"logout" | "delete" | null>(null);
  const [loadingAction, setLoadingAction] = useState(false);

  useEffect(() => {
    if (isAuthenticated) {
      dispatch(getLikedPoems());
      dispatch(getSavedPoems());
    }
  }, [isAuthenticated, dispatch]);

  const handleLogout = async () => {
    setLoadingAction(true);
    try {
      await dispatch(logout()).unwrap();
      toast.success("Logged out successfully");
    } catch {
      toast.error("Logout failed");
    } finally {
      setLoadingAction(false);
      setModalType(null);
    }
  };

  const handleDeleteAccount = async () => {
    setLoadingAction(true);
    try {
      await dispatch(deleteProfile()).unwrap();
      toast.success("Account deleted");
    } catch {
      toast.error("Delete failed");
    } finally {
      setLoadingAction(false);
      setModalType(null);
    }
  };

  if (!isAuthenticated) {
    return (
      <div className="h-screen flex flex-col items-center justify-center bg-[#020617] text-white p-6">
        <div className="w-20 h-20 bg-slate-900 rounded-full flex items-center justify-center mb-6 border border-slate-800">
           <UserIcon size={32} className="text-slate-600" />
        </div>
        <h2 className="text-2xl font-serif mb-2">Shayeri ka safar ruka hai...</h2>
        <p className="text-slate-500 mb-8 text-center max-w-xs">Apne mehboob kalaam aur bookmarks dekhne ke liye login karein.</p>
        <Link href="/login" className="px-10 py-4 bg-emerald-600 hover:bg-emerald-500 transition-colors rounded-2xl font-black uppercase text-[11px] tracking-[0.2em] shadow-lg shadow-emerald-900/20">
          Login Karein
        </Link>
      </div>
    );
  }

  return (
    <main className="min-h-screen bg-[#020617] text-slate-200 pt-28 pb-24 selection:bg-emerald-500/30">
      <div className="max-w-5xl mx-auto px-6">
        
        {/* HEADER SECTION */}
        <div className="relative overflow-hidden bg-gradient-to-br from-slate-900/80 to-slate-950 border border-slate-800 p-8 md:p-12 rounded-[3rem] mb-12 flex flex-col md:flex-row items-center gap-10">
          {/* Background Glow */}
          <div className="absolute -top-24 -right-24 w-64 h-64 bg-emerald-500/5 blur-[100px] rounded-full" />
          
          <div className="relative group">
            <div className="w-36 h-36 rounded-[2.5rem] bg-slate-800 border-2 border-slate-700 p-1 group-hover:border-emerald-500/50 transition-all duration-500">
              <div className="w-full h-full rounded-[2.2rem] bg-slate-900 overflow-hidden flex items-center justify-center">
                {user?.avatar ? (
                  <img src={user.avatar} alt={user.name} className="w-full h-full object-cover" />
                ) : (
                  <UserIcon size={48} className="text-slate-700" />
                )}
              </div>
            </div>
          </div>
          
          <div className="flex-1 text-center md:text-left z-10">
            <div className="flex flex-wrap justify-center md:justify-start gap-3 mb-4">
              <span className="px-3 py-1 bg-emerald-500/10 border border-emerald-500/20 rounded-lg text-[9px] font-black uppercase tracking-widest text-emerald-500">
                {user?.role || "Member"}
              </span>
              {user?.isVerified && <span className="px-3 py-1 bg-blue-500/10 border border-blue-500/20 rounded-lg text-[9px] font-black uppercase tracking-widest text-blue-400 flex items-center gap-1">
                <ShieldCheck size={10} /> Verified
              </span>}
            </div>
            <h1 className="text-4xl md:text-5xl font-serif font-bold text-white mb-3 italic">{user?.name}</h1>
            <p className="text-slate-500 flex items-center justify-center md:justify-start gap-2 text-sm">
              <Mail size={14} className="text-slate-700" /> {user?.email}
            </p>
          </div>

          <div className="flex flex-col gap-3">
             <button onClick={() => setModalType("logout")} className="flex items-center gap-3 px-6 py-3 bg-slate-800/50 hover:bg-red-500/10 hover:text-red-500 border border-slate-700 hover:border-red-500/30 rounded-2xl text-[10px] font-black uppercase tracking-widest transition-all">
                <LogOut size={16} /> Logout
             </button>
          </div>
        </div>

        {/* TAB NAVIGATION */}
        <div className="flex gap-3 mb-10 overflow-x-auto pb-2 no-scrollbar justify-center md:justify-start">
          {[
            { id: "liked", icon: Heart, label: "Likes" },
            { id: "saved", icon: Bookmark, label: "Bookmarks" },
            { id: "settings", icon: Settings, label: "Edit Profile" }
          ].map((tab) => (
            <button
              key={tab.id}
              onClick={() => setActiveTab(tab.id as any)}
              className={`flex items-center gap-3 px-8 py-4 rounded-2xl text-[10px] font-black uppercase tracking-widest transition-all border ${
                activeTab === tab.id 
                ? "bg-emerald-600 border-emerald-500 text-white shadow-xl shadow-emerald-900/20 scale-105" 
                : "bg-slate-900/50 border-slate-800 text-slate-500 hover:text-slate-200"
              }`}
            >
              <tab.icon size={16} />
              {tab.label}
            </button>
          ))}
        </div>

        {/* CONTENT AREA */}
        <div className="min-h-[400px]">
          <AnimatePresence mode="wait">
            {activeTab === "liked" && (
              <motion.div key="liked" initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="grid grid-cols-1 md:grid-cols-2 gap-4">
                {likedPoems.length > 0 ? (
                  likedPoems.map((p) => <PoemCard key={p._id} poem={p} />)
                ) : (
                  <div className="md:col-span-2"><EmptyState message="Abhi tak koi kalaam pasand nahi aaya?" /></div>
                )}
              </motion.div>
            )}

            {activeTab === "saved" && (
              <motion.div key="saved" initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="grid grid-cols-1 md:grid-cols-2 gap-4">
                {savedPoems.length > 0 ? (
                  savedPoems.map((p) => <PoemCard key={p._id} poem={p} />)
                ) : (
                  <div className="md:col-span-2"><EmptyState message="Pehla bookmark kijiye..." icon={Bookmark} /></div>
                )}
              </motion.div>
            )}

            {activeTab === "settings" && (
              <motion.div key="settings" initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} className="space-y-8">
                
                {/* 1. Basic Info Section */}
                <div className="bg-slate-900/30 border border-slate-800 rounded-[2.5rem] p-8 md:p-12">
                   <h3 className="text-xl font-serif text-white mb-8 flex items-center gap-3">
                     <UserIcon size={20} className="text-emerald-500" /> Basic Information
                   </h3>
                   <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
                      <div className="space-y-2">
                         <label className="text-[10px] font-black uppercase text-slate-500 tracking-widest ml-1">Full Name</label>
                         <input type="text" defaultValue={user?.name} className="w-full bg-slate-950/50 border border-slate-800 rounded-2xl px-6 py-4 text-white focus:border-emerald-500 outline-none transition-colors shadow-inner" />
                      </div>
                      <div className="space-y-2">
                         <label className="text-[10px] font-black uppercase text-slate-500 tracking-widest ml-1">Email Address</label>
                         <input type="email" readOnly value={user?.email} className="w-full bg-slate-950/30 border border-slate-800 rounded-2xl px-6 py-4 text-slate-500 cursor-not-allowed italic" />
                      </div>
                      <div className="md:col-span-2 space-y-2">
                         <label className="text-[10px] font-black uppercase text-slate-500 tracking-widest ml-1">Bio / Introduction</label>
                         <textarea placeholder="Shayeri ke baare mein apne khayal likhein..." className="w-full bg-slate-950/50 border border-slate-800 rounded-2xl px-6 py-4 text-white focus:border-emerald-500 outline-none h-32 resize-none" />
                      </div>
                   </div>
                   <button className="mt-8 px-10 py-4 bg-emerald-600 hover:bg-emerald-500 transition-all rounded-2xl font-black uppercase text-[10px] tracking-widest">
                      Update Profile
                   </button>
                </div>

                {/* 2. Preferences Row */}
                <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
                   {/* Security */}
                   <div className="bg-slate-900/30 border border-slate-800 rounded-[2.5rem] p-8">
                      <h3 className="text-lg font-serif text-white mb-6 flex items-center gap-3">
                         <Lock size={18} className="text-amber-500" /> Account Security
                      </h3>
                      <button className="w-full p-4 bg-slate-800/40 hover:bg-slate-800 border border-slate-700 rounded-2xl text-left flex items-center justify-between group transition-all">
                         <span className="text-[10px] font-black uppercase tracking-widest text-slate-300">Change Password</span>
                         <ChevronRight size={16} className="text-slate-600 group-hover:translate-x-1 transition-transform" />
                      </button>
                   </div>

                   {/* Preferences */}
                   <div className="bg-slate-900/30 border border-slate-800 rounded-[2.5rem] p-8">
                      <h3 className="text-lg font-serif text-white mb-6 flex items-center gap-3">
                         <Languages size={18} className="text-blue-500" /> Display Preference
                      </h3>
                      <div className="flex gap-2 p-1 bg-slate-950 border border-slate-800 rounded-xl">
                         <button className="flex-1 py-3 rounded-lg text-[10px] font-black uppercase tracking-widest bg-emerald-600 text-white">Hindi</button>
                         <button className="flex-1 py-3 rounded-lg text-[10px] font-black uppercase tracking-widest text-slate-500">Roman</button>
                      </div>
                   </div>
                </div>

                {/* 3. Danger Zone */}
                <div className="bg-red-500/5 border border-red-500/10 rounded-[2.5rem] p-8 flex flex-col md:flex-row items-center justify-between gap-6">
                   <div>
                      <h3 className="text-lg font-serif text-red-500 mb-1">Danger Zone</h3>
                      <p className="text-xs text-slate-500">Account delete karne se saara data hamesha ke liye khatam ho jayega.</p>
                   </div>
                   <button onClick={() => setModalType("delete")} className="px-8 py-3 bg-red-500/10 hover:bg-red-500 text-red-500 hover:text-white border border-red-500/20 rounded-xl text-[10px] font-black uppercase tracking-widest transition-all flex items-center gap-2">
                      <Trash2 size={14} /> Delete Account
                   </button>
                </div>

              </motion.div>
            )}
          </AnimatePresence>
        </div>
      </div>
      <AnimatePresence>
        {modalType === "logout" && (
          <ConfirmModal
            title="Logout?"
            message="Kya aap apne account se logout karna chahte hain?"
            confirmText="Logout"
            onConfirm={handleLogout}
            onCancel={() => setModalType(null)}
            variant="info"
            loading={loadingAction}
          />
        )}

        {modalType === "delete" && (
          <ConfirmModal
            title="Delete Account"
            message="Ye action irreversible hai. Aapka saara data delete ho jayega."
            confirmText="Delete"
            onConfirm={handleDeleteAccount}
            onCancel={() => setModalType(null)}
            variant="error"
            loading={loadingAction}
          />
        )}
      </AnimatePresence>
    </main>
  );
}


// Reusable Components
function PoemCard({ poem }: { poem: any }) {
  return (
    <Link href={`/poems/${poem._id}`} className="group p-5 bg-slate-900/40 border border-slate-800 rounded-2xl hover:border-emerald-500/30 transition-all flex items-center gap-4">
      <div className="w-12 h-12 bg-slate-800 rounded-xl flex items-center justify-center text-emerald-500 group-hover:bg-emerald-500 group-hover:text-white transition-all duration-300">
        <Feather size={20} />
      </div>
      <div className="flex-1 min-w-0">
        <h3 className="text-sm font-serif text-white truncate mb-0.5">{poem.title}</h3>
        <p className="text-[10px] text-slate-500 font-bold uppercase tracking-tight">{poem.poet?.name}</p>
      </div>
      <ChevronRight size={16} className="text-slate-700 group-hover:text-emerald-500 transition-colors" />
    </Link>
  );
}

function EmptyState({ message, icon: Icon = Heart }: { message: string; icon?: any }) {
  return (
    <div className="flex flex-col items-center justify-center py-24 bg-slate-900/10 border-2 border-dashed border-slate-800/50 rounded-[3rem]">
      <div className="p-5 bg-slate-900/50 rounded-full mb-4">
        <Icon size={32} className="text-slate-700" />
      </div>
      <p className="text-slate-500 font-serif italic text-sm text-center">{message}</p>
    </div>
  );
}