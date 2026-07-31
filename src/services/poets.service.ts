import { API } from '@/lib/api'

/* ============================
   GET ALL POETS
   → /api/poets
============================ */
export const fetchAllPoets = async (page: number) => {
  try {
    const res = await API.get(`/poets?page=${page}`);
    return res.data;
  } catch (error: any) {
    console.error("Error fetching all poets:", error);
    return null;
  }
};

/* ============================
   GET POPULAR POETS
   → /api/poets/popular
============================ */
export const fetchPopularPoets = async () => {
  try {
    const res = await API.get("/poets/popular");
    return res.data;
  } catch (error: any) {
    console.error("Error fetching popular poets:", error);
    return null;
  }
};

/* ============================
   GET POETS BY ERA
   → /api/poets/era/:era
============================ */
export const fetchPoetsByEra = async (era: string, page: number) => {
  try {
    const res = await API.get(`/poets/era/${era}?page=${page}`);
    return res.data;
  } catch (error: any) {
    console.error("Error fetching poets by era:", error);
    return null;
  }
};

/* ============================
   GET POET BY ID
   → /api/poets/:id
============================ */
export const fetchPoetById = async (id: string) => {
  try {
    const res = await API.get(`/poets/${id}`);
    return res.data;
  } catch (error: any) {
    console.error("Error fetching poet by id:", error);
    return null;
  }
};