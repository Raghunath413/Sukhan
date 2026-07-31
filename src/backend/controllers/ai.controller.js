import { GoogleGenAI } from "@google/genai";
import { NextResponse } from "next/server";


// Initialize Gemini
const ai = new GoogleGenAI({ apiKey: process.env.GEMINI_API_KEY });

export const getPoetryAnalysis = async (request) => {
    try {
        const { title, content, poet } = await request.json();

        if (!content) {
            return NextResponse.json({ message: "Poetry content is required" }, { status: 400 });
        }

        // Custom Prompt for Deep Meaning
        const prompt = `
            You are an expert literary critic and scholar of Urdu/Hindi poetry (Sukhan-fahm).
            Analyze the following poem:
            
            Title: ${title || "Untitled"}
            Poet: ${poet || "Unknown"}
            Content: "${content}"
            
            Please provide:
            1. Short Meaning: A simple explanation of the lines.
            2. Commentary (Tashreeh): The deep, hidden, and metaphorical meaning (what the poet really wants to convey).
            3. Cultural Context: Any symbolic elements used (like 'Bulbul', 'Saqi', 'Zulmat' etc.).
            
            Reply in a soulful and respectful tone, suitable for a professional poetry website. 
            Use the language of the poem (Hindi/Urdu/Roman) for the explanation.
        `;

        const response = await ai.models.generateContent({ model: "gemini-3-flash-preview", contents: prompt });
        const text = response.text

        return NextResponse.json({
            success: true,
            analysis: text
        }, { status: 200 });

    } catch (error) {
        console.error("Gemini AI Error:", error);
        return NextResponse.json({
            message: "AI analysis failed. Please try again later.",
            error: error.message
        }, { status: 500 });
    }
};


export async function streamPoetryAnalysis(request) {

    try {

        const { title, content, poet } = await request.json();

        if (!content) {
            return new Response("Poetry content is required", {
                status: 400,
            });
        }

        const prompt = `You are an expert literary critic and scholar of Urdu/Hindi poetry (Sukhan-fahm).
        Analyze the following poem deeply.

        Title: ${title || "Untitled"}
        Poet: ${poet || "Unknown"}

        Poem:
        ${content}

        ---
        CRITICAL LANGUAGE & SCRIPT INSTRUCTIONS (STRICT COMPLIANCE REQUIRED):
        1. Detect the script and language of the provided 'Poem' content above.
        2. If the poem is in ROMAN script (e.g., "andhera tha tabhi to roshni...", Hinglish/Urdu text in English alphabets):
        - You MUST write the entire analysis in standard ENGLISH language using roman script. Do NOT reply in Roman Hindi/Urdu.
        3. If the poem is in DEVANAGARI script (Hindi script, e.g., "अंधेरा था तभी तो रोशनी..."):
        - You MUST write the entire analysis in HINDI language using Devanagari script.
        - WARNING: Keep the language simple, natural, and conversational (colloquial/aam bolchal ki bhasha). Do NOT use overly complex, archaic, or pure Sanskritized words that make it hard to read.
        4. If the poem is in URDU script (e.g., "اندھیرا تھا تبھی تو روشنی..."):
        - You MUST write the entire analysis in URDU language using Urdu script (Nastaliq style matching text format).

        OUTPUT FORMAT:
        Provide the response using beautiful Markdown headers, bold terms, and clean bullet points containing:
        - Short Meaning
        - Deep Commentary (Tashreeh)
        - Symbolism & Cultural Context

        Ensure the overall tone remains soulful, elegant, yet extremely easy to understand for a general reader.`;

        const result = await ai.models.generateContentStream({
            model: "gemini-3-flash-preview",
            contents: prompt,
        });

        const encoder = new TextEncoder();

        const stream = new ReadableStream({
            async start(controller) {

                for await (const chunk of result) {

                    const text = chunk.text;

                    controller.enqueue(encoder.encode(text));
                }

                controller.close();
            },
        });

        return new Response(stream, {
            headers: {
                "Content-Type": "text/plain; charset=utf-8",
            },
        });

    } catch (error) {

        console.error("Streaming AI Error:", error);

        return new Response("Streaming failed", {
            status: 500,
        });
    }
}




export async function imagePromptGenerator(request) {
  try {
    const { title ,content , poet } = await request.json();

    if (!content) {
      return NextResponse.json({ error: "Poetry content is required" }, { status: 400 });
    }

    // 1. Gemini ko system prompt dekar ek perfect image prompt nikalwana
    const systemInstruction = `
      You are an expert art director who understands Urdu/Hindi poetry (Shayari or kavita). 
      Your job is to read the given poetry, understand its deep emotional meaning (sadness, love, philosophy, mysticism, loneliness, etc.), 
      and create a highly detailed, professional visual prompt for an AI Image Generator (like Stable Diffusion).
      
      Rules:
      - The prompt MUST be in English.
      - Describe the background environment, colors, lighting (e.g., cinematic lighting, moody, twilight, golden hour), and art style (e.g., surrealism, oil painting, minimalist minimalist photograph, digital art).
      - Do NOT include any text, letters, or poetry words inside the image itself. The background must be clean so text can be written on top of it later.
      - CRITICAL: Keep the final prompt concise, punchy, and under 150 words (around 800 characters). Use descriptive keywords separated by commas rather than long paragraphs.
      - Output ONLY the final image prompt string. Do not give any introduction or explanations.
    `;

    const userPrompt = `Title: "${title || "Unknown"}"\nPoetry: "${content}"\nPoet: "${poet || "Unknown"}"`;

    const response = await ai.models.generateContent({
      model: "gemini-3-flash-preview",
      contents: [
        { role: "user", parts: [{ text: `${systemInstruction}\n\n${userPrompt}` }] }
      ],
    });

    const generatedVisualPrompt = response.text?.trim();

    if (!generatedVisualPrompt) {
      throw new Error("Failed to generate prompt from Gemini");
    }

    // 2. Pollinations AI ki URL taiyar karna (Yeh completely free hai aur client-side par seedhe render ho sakti hai)
    // EncodeURIComponent zaroori hai taaki spaces aur commas URL ko break na karein
    const imageUrl = `https://image.pollinations.ai/p/${encodeURIComponent(generatedVisualPrompt)}?width=1080&height=1350&enhance=true&seed=${Math.floor(Math.random() * 100000)}`;

    return NextResponse.json({ 
      success: true, 
      imageUrl: imageUrl, 
      aiPrompt: generatedVisualPrompt 
    });

  } catch (error) {
    console.error("Aks-e-Shayari Error:", error);
    return NextResponse.json({ error: "Something went wrong" }, { status: 500 });
  }
}


export const wordMeaningGenerator = async (request) => {
    try {
        const { word, content } = await request.json();
        if (!word || !content) {
            return NextResponse.json({ message: "Word and content are required" }, { status: 400 });
        }
        const prompt = `You are an expert Urdu/Hindi lexicographer and poet (Sukhan-fahm).

        The word "${word}" is used in the following poetic context:
        "${content}"

        Please provide a detailed explanation of the meaning of the word "${word}" in this specific poetic context.
        Focus on the literal meaning, emotional nuance, and symbolic significance of the word as used in this poem.

        ---
        CRITICAL LANGUAGE & SCRIPT INSTRUCTIONS (STRICT COMPLIANCE REQUIRED):
        1. Detect the script and language of the provided poetic context above.
        2. If the text is in ROMAN script (e.g., English alphabets like "andhera", "khushi"):
        - You MUST write the entire explanation in standard ENGLISH language using English script. Do NOT reply in Roman Hindi/Urdu.
        3. If the text is in DEVANAGARI script (Hindi script, e.g., "अंधेरा", "खुशी"):
        - You MUST write the entire explanation in HINDI language using Devanagari script.
        - WARNING: Keep the language simple, natural, and conversational (aam bolchal ki bhasha). Avoid overly complex or pure Sanskritized words.
        4. If the text is in URDU script (e.g., "اندھیرا", "خوشی"):
        - You MUST write the entire explanation in URDU language using Urdu script.

        OUTPUT FORMAT:
        Provide the response using clean Markdown formatting (bold terms, clear layout) structured as:
        - **Lafz/Word**: ${word}
        - **Literal Meaning** (Lughwi Maini)
        - **Contextual Poetic Meaning & Nuance** (Shu'ari Tashreeh)

        Ensure the tone is soulful, elegant, yet extremely easy to understand for a general poetry lover.`;

        const response = await ai.models.generateContent({ model: "gemini-3-flash-preview", contents: prompt });
        const text = response.text;
        return NextResponse.json({
            success: true,
            meaning: text
        }, { status: 200 });
    } catch (error) {
        console.error("Word Meaning Error:", error);
        return NextResponse.json({
            message: "Failed to generate meaning. Please try again later.",
            error: error.message
        }, { status: 500 });
    }
};




















































// import { GoogleGenAI } from "@google/genai";

// const ai = new GoogleGenAI({ apiKey: process.env.GEMINI_API_KEY });

// async function main() {
//   const response = await ai.models.generateContent({
//     model: "gemini-3-flash-preview",
//     contents: "Explain how AI works in a few words",
//   });
//   console.log(response.text);
// }

// main();