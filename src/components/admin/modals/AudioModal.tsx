"use client";
import { useState } from "react";
import { Loader2, Music, Youtube, X, Link2 } from "lucide-react";
import { toast } from "sonner";
import { uploadPoemAudio } from "@/services/poems.service";

interface AudioModalProps {
    poem: any;
    isOpen: boolean;
    onClose: () => void;
    onSuccess: () => void;
}

export default function AudioModal({ poem, isOpen, onClose, onSuccess }: AudioModalProps) {
    const [ytUrl, setYtUrl] = useState("");
    const [loading, setLoading] = useState(false);
    const [startTime, setStartTime] = useState("");
    const [endTime, setEndTime] = useState("");

    if (!isOpen) return null;

    const handleClose = () => {
        setYtUrl("");
        setStartTime("");  
        setEndTime("");    
        onClose();    
    };

    const handleUpload = async () => {
        if (!ytUrl) return toast.error("Please enter YouTube URL or ID");

        setLoading(true);
        try {
            await uploadPoemAudio(poem._id, {
                url: ytUrl,
                startTime: startTime.trim() || undefined, 
                endTime: endTime.trim() || undefined
            });
            toast.success("Audio synthesized and uploaded!");
            setYtUrl("");
            setStartTime('');
            setEndTime('');
            onSuccess();
            onClose();
        } catch (error: any) {
            toast.error(error.response?.data?.message || "Failed to process audio");
        } finally {
            setLoading(false);
        }
    };

    return (
        <div onClick={handleClose} className="fixed inset-0 z-[100] flex items-center justify-center bg-black/80 backdrop-blur-md p-4">
            <div onClick={(e) => e.stopPropagation()} className="w-full max-w-md bg-[#111] border border-white/10 rounded-3xl shadow-2xl overflow-hidden animate-in fade-in zoom-in duration-200">
                {/* Header */}
                <div className="px-6 py-5 border-b border-white/5 flex justify-between items-center bg-white/[0.02]">
                    <div className="flex items-center gap-3">
                        <div className="p-2 bg-indigo-500/20 rounded-xl">
                            <Youtube className="w-5 h-5 text-indigo-400" />
                        </div>
                        <h3 className="font-bold text-gray-100">Attach Audio</h3>
                    </div>
                    <button onClick={handleClose} className="p-2 hover:bg-white/5 rounded-full text-gray-500 hover:text-gray-300 transition-colors">
                        <X className="w-5 h-5" />
                    </button>
                </div>

                <div className="p-8">
                    <div className="mb-8">
                        <label className="text-[10px] uppercase tracking-widest text-indigo-400 font-bold mb-2 block">Processing Poem</label>
                        <h2 className="text-xl font-medium text-gray-200 line-clamp-1">{poem.title}</h2>
                        <p className="text-sm text-gray-500 italic mt-1">— {poem.poet?.name}</p>
                    </div>

                    <div className="space-y-6">
                        <div>
                            <div className="flex justify-between items-center mb-2">
                                <label className="text-sm font-medium text-gray-400 flex items-center gap-2">
                                    Source URL
                                </label>
                                <span className="text-[10px] text-gray-600 bg-white/5 px-2 py-0.5 rounded">YT-DLP Pipeline</span>
                            </div>
                            <div className="relative group">
                                <div className="absolute inset-y-0 left-0 pl-4 flex items-center pointer-events-none">
                                    <Link2 className="h-4 w-4 text-gray-600 group-focus-within:text-indigo-400 transition-colors" />
                                </div>
                                <input
                                    type="text"
                                    placeholder="Paste YouTube Link or Video ID"
                                    className="block w-full pl-11 pr-4 py-3.5 bg-[#0a0a0a] border border-white/5 rounded-2xl focus:ring-2 focus:ring-indigo-500/40 focus:border-indigo-500/50 outline-none text-sm text-gray-200 transition-all placeholder:text-gray-700"
                                    value={ytUrl}
                                    onChange={(e) => setYtUrl(e.target.value)}
                                />
                            </div>
                            <div className="grid grid-cols-2 gap-4 m-2">
                                <div>
                                    <label className="text-xs text-gray-500 mb-1 block">
                                        Start Time <span className="text-[9px] opacity-50">(Optional)</span>
                                    </label>
                                    <input
                                        type="text"
                                        placeholder="00:00:00"
                                        value={startTime}
                                        onChange={(e) => setStartTime(e.target.value)}
                                        className="w-full px-3 py-2 bg-[#0a0a0a] border border-white/5 rounded-xl text-sm text-gray-200"
                                    />
                                </div>

                                <div>
                                    <label className="text-xs text-gray-500 mb-1 block">
                                        End Time <span className="text-[9px] opacity-50">(Optional)</span>
                                    </label>
                                    <input
                                        type="text"
                                        placeholder="00:02:10"
                                        value={endTime}
                                        onChange={(e) => setEndTime(e.target.value)}
                                        className="w-full px-3 py-2 bg-[#0a0a0a] border border-white/5 rounded-xl text-sm text-gray-200"
                                    />
                                </div>
                            </div>
                        </div>

                        <button
                            onClick={handleUpload}
                            disabled={loading}
                            className="w-full group flex items-center justify-center gap-3 bg-indigo-600 hover:bg-indigo-500 disabled:bg-indigo-900 disabled:text-gray-400 text-white py-4 rounded-2xl font-bold transition-all shadow-lg shadow-indigo-500/20 active:scale-[0.98]"
                        >
                            {loading ? (
                                <>
                                    <Loader2 className="w-5 h-5 animate-spin" />
                                    <span>Processing Stream...</span>
                                </>
                            ) : (
                                <>
                                    <Music className="w-5 h-5 group-hover:animate-pulse" />
                                    <span>{poem.hasAudio ? "Replace Audio Track" : "Generate Audio Track"}</span>
                                </>
                            )}
                        </button>

                        <p className="text-[10px] text-center text-gray-600 px-4 leading-relaxed">
                            System will automatically extract MP3, normalize loudness, and host it on Cloudinary.
                        </p>
                    </div>
                </div>
            </div>
        </div>
    );
}