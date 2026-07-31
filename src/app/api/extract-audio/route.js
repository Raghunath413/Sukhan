import { NextResponse } from "next/server";
import { v2 as cloudinary } from "cloudinary";
import { create } from "youtube-dl-exec";
import path from "path";
import fs from "fs";

const ytDlpPath = "C:/ffmpeg/yt-dlp.exe";
const bin = create(ytDlpPath);

export async function POST(req) {
  try {
    // 1. Config ko function ke andar load karein
    cloudinary.config({
      cloud_name: process.env.CLOUDINARY_CLOUD_NAME,
      api_key: process.env.CLOUDINARY_API_KEY,
      api_secret: process.env.CLOUDINARY_API_SECRET,
    });
    console.log("Config Check:", {
        name: !!process.env.CLOUDINARY_CLOUD_NAME,
        key: !!process.env.CLOUDINARY_API_KEY,     
        secret: !!process.env.CLOUDINARY_API_SECRET
    });

    const { url } = await req.json();
    if (!url) return NextResponse.json({ error: "URL missing" }, { status: 400 });

    const fileName = `test-${Date.now()}.mp3`;
    const tempPath = path.join(process.cwd(), "public", "audio", fileName);

    // Extraction
    console.log("Extracting...");
    await bin(url, {
      extractAudio: true,
      audioFormat: "mp3",
      output: tempPath,
      ffmpegLocation: "C:/ffmpeg/ffmpeg.exe",
    });

    // 2. Sabse Simple Upload Call (Signature errors se bachne ke liye)
    console.log("Uploading to Cloudinary...");
    const uploadResponse = await cloudinary.uploader.upload(tempPath, {
      resource_type: "auto", // 'video' ki jagah 'auto' try karein
      folder: "sukhan/test",
      // Humne yahan use_filename hata diya hai taaki extra params na jayein
    });

    // Cleanup
    if (fs.existsSync(tempPath)) {
      fs.unlinkSync(tempPath);
    }

    return NextResponse.json({ 
      success: true, 
      audioUrl: uploadResponse.secure_url 
    });

  } catch (err) {
    console.error("FULL ERROR:", err);
    return NextResponse.json({ 
      success: false, 
      error: err.message 
    }, { status: 500 });
  }
}