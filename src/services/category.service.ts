import { API } from "@/lib/api";

// Get all categories
export const fetchAllCategories = async () => {
  try {
    const res = await API.get("/categories");
    return res.data;
  } catch (error) {
    console.error("Fetch categories error:", error);
    return null;
  }
};

// Get category stats
export const fetchCategoryStats = async () => {
  try {
    const res = await API.get("/categories/stats");
    return res.data;
  } catch (error) {
    console.error("Fetch category stats error:", error);
    return null;
  }
};

// Get category by ID
export const fetchCategoryById = async (id: string) => {
  try {
    const res = await API.get(`/categories/${id}`);
    return res.data;
  } catch (error) {
    console.error("Fetch category error:", error);
    return null;
  }
};