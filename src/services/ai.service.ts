import { API } from "@/lib/api";

export const fetchPoetryAnalysis = async (poemData: { title: string, content: string, poet: string }) => {
  try {
    const res = await API.post("/ai/analyze", poemData);
    return res.data;
  } catch (error) {
    console.error("AI Analysis Fetch Error:", error);
    throw error;
  }
};

// export const fetchStreamingPoetryAnalysis = async (
//   poemData: {
//     title: string;
//     content: string;
//     poet: string;
//   },
//   onChunk: (chunk: string) => void
// ) => {

//   const response = await fetch("/api/ai/stream", {
//     method: "POST",
//     headers: {
//       "Content-Type": "application/json",
//     },
//     body: JSON.stringify(poemData),
//   });

//   if (!response.body) {
//     throw new Error("No response body");
//   }

//   const reader = response.body.getReader();

//   const decoder = new TextDecoder();

//   let done = false;

//   while (!done) {
//     const { value, done: doneReading } = await reader.read();

//     done = doneReading;

//     const chunk = decoder.decode(value);

//     onChunk(chunk);
//   }
// };


export const fetchStreamingPoetryAnalysis = async (
  poemData: { title: string; content: string; poet: string },
  onChunk: (chunk: string) => void
) => {
  try {
    let lastResponseLength = 0;

    await API.post("/ai/stream", poemData, {
      onDownloadProgress: (progressEvent) => {
        const rawResponse = progressEvent.event.target.response;
        
        const newChunk = rawResponse.slice(lastResponseLength);
        lastResponseLength = rawResponse.length;

        if (newChunk) {
          onChunk(newChunk);
        }
      },
    });
  } catch (error) {
    console.error("Streaming AI Fetch Error:", error);
    throw error;
  }
};

/**
 * 3. Aks-e-Shayari Image Prompt Generator
 */
export const generateAksEShayari = async (poemData: { 
  title: string; 
  content: string; 
  poet: string; 
  }) => {
    try {
      const res = await API.post("/ai/aks-e-shayari", poemData);
      return res.data;
    } catch (error) {
      console.error("Aks-e-Shayari Fetch Error:", error);
      throw error;
    }
};

export const fetchWordMeaning = async (word: string, content: string) => {
  try {
    const res = await API.post("/ai/wordMeaning", { content, word });
    return res.data;
  } catch (error) {
    console.error("Word Meaning Fetch Error:", error);
    throw error;
  }
};