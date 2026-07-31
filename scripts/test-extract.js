import youtubedl from 'youtube-dl-exec';
import path from 'path';

const url = 'https://www.youtube.com/watch?v=h7IbTyuaYEY';

async function testGhalib() {
    console.log("--- Ghalib ki awaaz extract ho rahi hai (yt-dlp) ---");
    try {
        await youtubedl(url, {
            extractAudio: true,
            audioFormat: 'mp3',
            output: path.join(process.cwd(), 'verify-audio.mp3'),
            // Agar cookies ki zarurat ho toh ye line use karein:
            // cookies: path.join(process.cwd(), 'cookies.txt') 
        });

        console.log("✅ SUCCESS! Aapke folder mein 'verify-audio.mp3' ban gayi hai.");
    } catch (error) {
        console.error("❌ ERROR:", error.message);
    }
}

testGhalib();