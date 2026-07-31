import { v2 as cloudinary } from "cloudinary";
import { create } from "youtube-dl-exec";
import { exec } from "child_process";
import path from "path";
import fs from "fs";
import Poem from "@/backend/models/poem";
import { NextResponse } from "next/server";
import connectDB from "@/backend/config/db";

// Cloudinary Configuration
cloudinary.config({
    cloud_name: process.env.CLOUDINARY_CLOUD_NAME,
    api_key: process.env.CLOUDINARY_API_KEY,
    api_secret: process.env.CLOUDINARY_API_SECRET,
});

const FFMPEG_PATH = process.env.FFMPEG_PATH || 'ffmpeg';
const YTDLP_PATH = process.env.YTDLP_PATH || 'yt-dlp';
const bin = create(YTDLP_PATH);

// ================= UPLOAD/UPDATE AUDIO =================
/**
 * Audio upload flow:
 * 1. Download full audio from YouTube using yt-dlp
 * 2. If trimming needed, use ffmpeg to trim the audio
 * 3. Upload the final audio file to Cloudinary
 * 4. Update the poem record with audio URL
 * 5. Clean up temporary files
 */
export const handleAudioUpload = async (request, { params }) => {
    try {
        await connectDB();
        const { poemId } = params;
        const { url, startTime, endTime } = await request.json();

        if (startTime && endTime && startTime >= endTime) {
            return NextResponse.json(
                { message: "Start time must be less than end time" },
                { status: 400 }
            );
        }

        // Validate time format (should be HH:MM:SS or MM:SS or just seconds)
        const timeRegex = /^(\d{1,2}:)?\d{1,2}:\d{2}$|^\d+$/;
        if (startTime && !timeRegex.test(startTime)) {
            return NextResponse.json(
                { message: "Invalid start time format. Use HH:MM:SS, MM:SS, or seconds" },
                { status: 400 }
            );
        }
        if (endTime && !timeRegex.test(endTime)) {
            return NextResponse.json(
                { message: "Invalid end time format. Use HH:MM:SS, MM:SS, or seconds" },
                { status: 400 }
            );
        }

        if (!url) {
            return NextResponse.json({ message: "YouTube URL is required" }, { status: 400 });
        }

        const fullYoutubeUrl = url.includes("youtube.com") || url.includes("youtu.be")
            ? url
            : `https://www.youtube.com/watch?v=${url}`;

        const poem = await Poem.findById(poemId);
        if (!poem) {
            return NextResponse.json({ message: "Poem not found" }, { status: 404 });
        }

        const fileName = `${poemId}.mp3`;
        const tempPath = path.join(process.cwd(), "public", "audio", fileName);
        const trimmedPath = startTime || endTime ? path.join(process.cwd(), "public", "audio", `${poemId}_trimmed.mp3`) : tempPath;

        // Ensure directory exists
        const dir = path.dirname(tempPath);
        if (!fs.existsSync(dir)) fs.mkdirSync(dir, { recursive: true });

        // 1. Download full audio from YouTube
        const ytdlpOptions = {
            extractAudio: true,
            audioFormat: "mp3",
            output: tempPath,
            ffmpegLocation: FFMPEG_PATH,
        };
        await bin(fullYoutubeUrl, ytdlpOptions);

        // 2. Trim audio if startTime or endTime provided
        if (startTime || endTime) {
            const safeTempPath = tempPath.replace(/\\/g, '/');
            const safeTrimmedPath = trimmedPath.replace(/\\/g, '/');

            const ffmpegCommand = `"${FFMPEG_PATH}" -y -i "${safeTempPath}" -ss ${startTime || '0'} ${endTime ? `-to ${endTime}` : ''} -acodec libmp3lame "${safeTrimmedPath}"`;

            await new Promise((resolve, reject) => {
                exec(ffmpegCommand, (error, stdout, stderr) => {
                    if (error) {
                        console.error('FFmpeg error:', error);
                        console.error('FFmpeg stderr:', stderr);
                        reject(new Error(`Audio trimming failed: ${stderr || error.message}`));
                    } else {
                        resolve();
                    }
                });
            });
            console.log("Audio trimmed to:", trimmedPath);
            // Clean up original file after successful trimming
            if (fs.existsSync(tempPath)) fs.unlinkSync(tempPath);
        }
        console.log("Final audio file ready for upload:", trimmedPath);

        // 3. Upload to Cloudinary
        const fileToUpload = (startTime || endTime) ? trimmedPath : tempPath;
        console.log("Uploading audio to Cloudinary from file:", fileToUpload);
        const uploadResponse = await cloudinary.uploader.upload(fileToUpload, {
            resource_type: "video",
            folder: "sukhan/poems",
            public_id: poemId,
            overwrite: true,
        });
        console.log("Cloudinary upload response:", uploadResponse);

        // 4. Cleanup files
        if (startTime || endTime) {
            // If trimmed, clean up both original and trimmed files
            if (fs.existsSync(tempPath)) fs.unlinkSync(tempPath);
            if (fs.existsSync(trimmedPath)) fs.unlinkSync(trimmedPath);
        } else {
            // If not trimmed, clean up the single file
            if (fs.existsSync(tempPath)) fs.unlinkSync(tempPath);
        }

        // 4. Update Database
        poem.audioUrl = uploadResponse.secure_url;
        poem.hasAudio = true;
        await poem.save()

        return NextResponse.json({
            success: true,
            message: "Audio processed and uploaded successfully",
            audioUrl: poem.audioUrl
        });

    } catch (error) {
        console.error("Audio Upload Error:", error);
        return NextResponse.json({ message: error.message || "Failed to process audio" }, { status: 500 });
    }
};

// ================= DELETE AUDIO =================
export const handleAudioDelete = async (request, { params }) => {
    try {
        await connectDB();
        const { poemId } = params;

        const poem = await Poem.findById(poemId);
        if (!poem || !poem.audioUrl) {
            return NextResponse.json({ message: "Audio not found for this poem" }, { status: 404 });
        }

        // 1. Delete from Cloudinary
        const publicId = `sukhan/poems/${poemId}`;
        // await cloudinary.uploader.destroy(publicId, { resource_type: "video" });

        console.log("Deleting Cloudinary ID:", publicId);
        console.log("Audio URL:", poem.audioUrl);

        try {

            await cloudinary.uploader.destroy(
                publicId,
                {
                    resource_type: "video",
                    invalidate: true
                }
            );

        } catch (error) {

            console.error("Cloudinary delete failed:", error);

        }

        // 2. Update DB
        poem.audioUrl = null;
        poem.hasAudio = false;
        await poem.save();

        return NextResponse.json({ success: true, message: "Audio deleted successfully" });

    } catch (error) {
        console.error("Audio Delete Error:", error);
        return NextResponse.json({ message: "Failed to delete audio" }, { status: 500 });
    }
};

// ================= GET AUDIO (Status Check) =================
export const getAudioStatus = async (request, { params }) => {
    try {
        await connectDB();
        const { poemId } = params;

        const poem = await Poem.findById(poemId).select("audioUrl hasAudio title");
        if (!poem) {
            return NextResponse.json({ message: "Poem not found" }, { status: 404 });
        }

        return NextResponse.json({
            hasAudio: poem.hasAudio,
            audioUrl: poem.audioUrl,
            title: poem.title
        });

    } catch (error) {
        return NextResponse.json({ message: "Failed to fetch audio status" }, { status: 500 });
    }
};