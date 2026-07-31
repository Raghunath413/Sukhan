"use client";

import { useState } from "react";
import { toast } from "sonner";

export default function SukhanCloudinaryTest() {
  const [url, setUrl] = useState("");
  const [audioUrl, setAudioUrl] = useState("");
  const [loading, setLoading] = useState(false);

  const handleExtractAndUpload = async () => {
    if (!url) return toast.error("Please enter a YouTube URL");
    
    setLoading(true);
    setAudioUrl("");
    
    try {
      // Humne aapke banaye huye '/api/test-upload' ko call kiya
      const res = await fetch("/api/extract-audio", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ url }),
      });

      const data = await res.json();

      if (data.success) {
        setAudioUrl(data.audioUrl);
        toast.success("Poetry extracted and uploaded to Cloudinary!");
      } else {
        toast.error("Extraction failed: " + data.error);
      }
    } catch (err) {
      console.error("Frontend Error:", err);
      toast.error("Something went wrong while connecting to server");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen flex flex-col items-center justify-center bg-black text-white p-4">
      <h1 className="text-3xl mb-6 font-serif text-amber-100 tracking-wide">
        Sukhan Audio Tester
      </h1>
      
      <div className="flex flex-col items-center w-full max-w-md gap-4">
        <input 
          className="bg-stone-900 text-white p-4 w-full rounded-2xl border border-stone-700 focus:outline-none focus:border-amber-500 transition-all shadow-inner" 
          placeholder="Paste YouTube Link (Ghalib, Gulzar, etc.)..."
          value={url}
          onChange={(e) => setUrl(e.target.value)} 
        />
        
        <button 
          className={`w-full py-4 rounded-full border border-amber-100 font-medium transition-all 
            ${loading 
              ? 'opacity-50 cursor-not-allowed bg-stone-800' 
              : 'hover:bg-amber-100 hover:text-black active:scale-95'
            }`} 
          onClick={handleExtractAndUpload}
          disabled={loading}
        >
          {loading ? (
            <span className="flex items-center justify-center gap-2">
              <span className="animate-spin h-4 w-4 border-2 border-white border-t-transparent rounded-full"></span>
              Processing Poetry...
            </span>
          ) : "Test Voice"}
        </button>
      </div>

      {audioUrl && (
        <div className="mt-12 p-6 bg-stone-900 rounded-2xl shadow-2xl border border-amber-900/30 animate-in fade-in slide-in-from-bottom-4 duration-500">
          <p className="text-sm text-amber-200 mb-4 text-center italic">
            Ready to listen to the extracted audio:
          </p>
          <audio 
            controls 
            src={audioUrl} 
            className="w-full h-12"
            autoPlay 
          />
          <div className="mt-4 pt-4 border-t border-stone-800">
            <p className="text-[10px] text-stone-500 break-all text-center">
              Cloudinary Path: {audioUrl}
            </p>
          </div>
        </div>
      )}
    </div>
  );
}