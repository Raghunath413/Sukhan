import { API } from "@/lib/api";

/* ============================
   TYPES
============================ */

export interface Suggestion {
  id: string;
  label: string;
  type: "poem" | "poet" | "collection" | "category" | "book";
}

export interface SuggestionResponse {
  suggestions: Suggestion[];
  message: string;
}

/* ============================
   BOOKS SEARCH (AUTOCOMPLETE)
============================ */

export const fetchBookSuggestions = async (
  query: string,
  limit: number = 20
): Promise<Suggestion[]> => {
  try {
    if (!query || query.trim().length < 2) return [];

    const res = await API.get<SuggestionResponse>(
      `/suggestions/books?q=${encodeURIComponent(query)}&limit=${limit}`
    );

    return res.data?.suggestions || [];
  } catch (error) {
    console.error("Global search error:", error);
    return [];
  }
};

/* ============================
   POEMS SEARCH (AUTOCOMPLETE)
============================ */

export const fetchPoemSuggestions = async (
  query: string,
  limit: number = 20
): Promise<Suggestion[]> => {
  try {
    if (!query || query.trim().length < 2) return [];

    const res = await API.get<SuggestionResponse>(
      `/suggestions/poems?q=${encodeURIComponent(query)}&limit=${limit}`
    );

    return res.data?.suggestions || [];
  } catch (error) {
    console.error("Global search error:", error);
    return [];
  }
};

/* ============================
   POETS SEARCH (AUTOCOMPLETE)
============================ */

export const fetchPoetSuggestions = async (
  query: string,
  limit: number = 20
): Promise<Suggestion[]> => {
  try {
    if (!query || query.trim().length < 2) return [];

    const res = await API.get<SuggestionResponse>(
      `/suggestions/poets?q=${encodeURIComponent(query)}&limit=${limit}`
    );

    return res.data?.suggestions || [];
  } catch (error) {
    console.error("Global search error:", error);
    return [];
  }
};

/* ============================
   COLLECTIONS SEARCH (AUTOCOMPLETE)
============================ */

export const fetchCollectionSuggestions = async (
  query: string,
  limit: number = 20
): Promise<Suggestion[]> => {
  try {
    if (!query || query.trim().length < 2) return [];

    const res = await API.get<SuggestionResponse>(
      `/suggestions/collections?q=${encodeURIComponent(query)}&limit=${limit}`
    );

    return res.data?.suggestions || [];
  } catch (error) {
    console.error("Global search error:", error);
    return [];
  }
};

/* ============================
   CATEGORIES SEARCH (AUTOCOMPLETE)
============================ */

export const fetchCategorySuggestions = async (
  query: string,
  limit: number = 20
): Promise<Suggestion[]> => {
  try {
    if (!query || query.trim().length < 2) return [];

    const res = await API.get<SuggestionResponse>(
      `/suggestions/categories?q=${encodeURIComponent(query)}&limit=${limit}`
    );

    return res.data?.suggestions || [];
  } catch (error) {
    console.error("Global search error:", error);
    return [];
  }
};



