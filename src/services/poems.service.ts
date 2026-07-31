import { API } from "@/lib/api";

// Get all poems
export const fetchAllPoems = async (page: number = 1) => {
  try {
    const res = await API.get(`/poems?page=${page}`);
    return res.data;
  } catch (error) {
    console.error("Fetch all poems error:", error);
    return null;
  }
};

// Get featured poems
export const fetchFeaturedPoems = async () => {
  try {
    const res = await API.get("/poems/featured");
    return res.data;
  } catch (error) {
    console.error("Fetch featured poems error:", error);
    return null;
  }
};

// Get poem by ID
export const fetchPoemById = async (id: string) => {
  try {
    const res = await API.get(`/poems/${id}`);
    return res.data;
  } catch (error) {
    console.error("Fetch poem error:", error);
    return null;
  }
};

// Get poems by poet
export const fetchPoemsByPoet = async (poetId: string, page = 1) => {
  try {
    const res = await API.get(`/poems/poet/${poetId}?page=${page}`);
    return res.data;
  } catch (error) {
    console.error("Fetch poems by poet error:", error);
    return null;
  }
};

// Get poems by category (IMPORTANT)
export const fetchPoemsByCategory = async (categoryId: string, page = 1) => {
  try {
    const res = await API.get(`/poems/category/${categoryId}?page=${page}`);
    return res.data;
  } catch (error) {
    console.error("Fetch poems by category error:", error);
    return null;
  }
};

// Get audio status for a poem
export const fetchPoemAudioStatus = async (poemId: string) => {
  try {
    const res = await API.get(`/poems/${poemId}/audio`);
    return res.data;
  } catch (error) {
    console.error("Fetch audio status error:", error);
    return null;
  }
};

// --- ADMIN / MUTATION METHODS ---

// Upload/Create audio for a poem (Admin Only)
export const uploadPoemAudio = async (poemId: string, data: { url: string; startTime?: string | number; endTime?: string | number }) => {
  try {
    const res = await API.post(`/poems/${poemId}/audio`, data);
    return res.data;
  } catch (error: any) {
    console.error("Upload audio error:", error);
    throw error.response?.data || error;
  }
};

// Delete audio from a poem (Admin Only)
export const deletePoemAudio = async (poemId: string) => {
  try {
    const res = await API.delete(`/poems/${poemId}/audio`);
    return res.data;
  } catch (error) {
    console.error("Delete audio error:", error);
    throw error;
  }
};