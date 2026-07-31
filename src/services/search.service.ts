import { API } from "@/lib/api";

/* ============================
   TYPES
============================ */

export interface Suggestion {
  id: string;
  label: string;
  type: "poem" | "poet" | "collection" | "category" | "book";
}

export interface GlobalSearchResponse {
  suggestions: Suggestion[];
  message: string;
}

/* ============================
   GLOBAL SEARCH (AUTOCOMPLETE)
============================ */

export const fetchGlobalSuggestions = async (
  query: string,
  limit: number = 20
): Promise<Suggestion[]> => {
  try {
    if (!query || query.trim().length < 2) return [];

    const res = await API.get<GlobalSearchResponse>(
      `/search/global?q=${encodeURIComponent(query)}&limit=${limit}`
    );

    return res.data?.suggestions || [];
  } catch (error) {
    console.error("Global search error:", error);
    return [];
  }
};

/* ============================
   FULL SEARCH APIs (OPTIONAL)
   (future use ke liye ready)
============================ */

// POETS
export const searchPoets = async (query: string, page = 1) => {
  try {
    const res = await API.get(`/search/poets?q=${query}&page=${page}`);
    return res.data;
  } catch (error) {
    console.error("Search poets error:", error);
    throw error;
  }
};

//  POEMS
export const searchPoems = async (query: string, page = 1) => {
  try {
    const res = await API.get(`/search/poems?q=${query}&page=${page}`);
    return res.data;
  } catch (error) {
    console.error("Search poems error:", error);
    throw error;
  }
};

//  COLLECTIONS
export const searchCollections = async (query: string, page = 1) => {
  try {
    const res = await API.get(`/search/collections?q=${query}&page=${page}`);
    return res.data;
  } catch (error) {
    console.error("Search collections error:", error);
    throw error;
  }
};

// CATEGORIES
export const searchCategories = async (query: string, page = 1) => {
  try {
    const res = await API.get(`/search/categories?q=${query}&page=${page}`);
    return res.data;
  } catch (error) {
    console.error("Search categories error:", error);
    throw error;
  }
};

//  BOOKS
export const searchBooks = async (query: string, page = 1) => {
  try {
    const res = await API.get(`/search/books?q=${query}&page=${page}`);
    return res.data;
  } catch (error) {
    console.error("Search books error:", error);
    throw error;
  }
};

/* ============================
   ADMIN SEARCH (OPTIONAL)
============================ */

// POETS ADMIN
export const searchPoetsAdmin = async (query: string) => {
  try {
    const res = await API.get(`/search/poets-admin?q=${query}`);
    return res.data;
  } catch (error) {
    console.error("Admin poet search error:", error);
    throw error;
  }
};

// POEMS ADMIN
export const searchPoemsAdmin = async (query: string, page = 1) => {
  try {
    const res = await API.get(`/search/poems-admin?q=${query}&page=${page}`);
    return res.data;
  } catch (error) {
    console.error("Admin poem search error:", error);
    throw error;
  }
};