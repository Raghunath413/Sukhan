import { API } from "@/lib/api";

const BASE_URL = "/admin"; // Aapka admin routes ka base path

export const adminService = {
  // ================= DASHBOARD & STATS =================
  getDashboard: async () => {
    const res = await API.get(`${BASE_URL}/dashboard`);
    return res.data;
  },

  getPaymentStats: async () => {
    const res = await API.get(`${BASE_URL}/payments/stats`);
    return res.data;
  },

  resetStats: async () => {
    const res = await API.post(`${BASE_URL}/stats/reset`);
    return res.data;
  },

  syncStats: async () => {
    const res = await API.post(`${BASE_URL}/stats/sync`);
    return res.data;
  },

  // ================= POETS =================
  createPoet: async (data: any) => {
    const res = await API.post(`${BASE_URL}/poets`, data);
    return res.data;
  },

  updatePoet: async (id: string, data: any) => {
    const res = await API.put(`${BASE_URL}/poets/${id}`, data);
    return res.data;
  },

  deletePoet: async (id: string) => {
    const res = await API.delete(`${BASE_URL}/poets/${id}`);
    return res.data;
  },

  // ================= POEMS =================
  createPoem: async (data: any) => {
    const res = await API.post(`${BASE_URL}/poems`, data);
    return res.data;
  },

  updatePoem: async (id: string, data: any) => {
    const res = await API.put(`${BASE_URL}/poems/${id}`, data);
    return res.data;
  },

  deletePoem: async (id: string) => {
    const res = await API.delete(`${BASE_URL}/poems/${id}`);
    return res.data;
  },

  // ================= COLLECTIONS =================
  createCollection: async (data: any) => {
    const res = await API.post(`${BASE_URL}/collections`, data);
    return res.data;
  },

  updateCollection: async (id: string, data: any) => {
    const res = await API.put(`${BASE_URL}/collections/${id}`, data);
    return res.data;
  },

  deleteCollection: async (id: string) => {
    const res = await API.delete(`${BASE_URL}/collections/${id}`);
    return res.data;
  },

  addPoemToCollection: async (collectionId: string, poemData: any) => {
    const res = await API.put(`${BASE_URL}/collections/${collectionId}/poems`, poemData);
    return res.data;
  },

  removePoemFromCollection: async (collectionId: string, poemData: any) => {
    const res = await API.delete(`${BASE_URL}/collections/${collectionId}/poems`, { data: poemData });
    return res.data;
  },

  // ================= PAYMENTS =================
  getAllPayments: async () => {
    const res = await API.get(`${BASE_URL}/payments`);
    return res.data;
  },

  getPaymentById: async (id: string) => {
    const res = await API.get(`${BASE_URL}/payments/${id}`);
    return res.data;
  },

  refundPayment: async (data: any) => {
    const res = await API.post(`${BASE_URL}/payments/refund`, data);
    return res.data;
  },

  // ================= POET OWNERSHIP =================
  getOwnershipRequests: async () => {
    const res = await API.get(`${BASE_URL}/poet-ownership/requests`);
    return res.data;
  },

  approveOwnership: async (requestId: string) => {
    const res = await API.post(`${BASE_URL}/poet-ownership/requests/${requestId}/approve`);
    return res.data;
  },

  rejectOwnership: async (requestId: string) => {
    const res = await API.post(`${BASE_URL}/poet-ownership/requests/${requestId}/reject`);
    return res.data;
  },

  getAllPoetOwners: async () => {
    const res = await API.get(`${BASE_URL}/poet-owners`);
    return res.data;
  },

  revokePoetOwner: async (poetId: string) => {
    const res = await API.post(`${BASE_URL}/poet-owners/${poetId}/revoke`);
    return res.data;
  },

  // ================= BOOKS & CATEGORIES =================
  createBook: async (data: any) => {
    const res = await API.post(`${BASE_URL}/books`, data);
    return res.data;
  },

  deleteBook: async (id: string) => {
    const res = await API.delete(`${BASE_URL}/books/${id}`);
    return res.data;
  },

  createCategory: async (data: any) => {
    const res = await API.post(`${BASE_URL}/categories`, data);
    return res.data;
  },

  deleteCategory: async (id: string) => {
    const res = await API.delete(`${BASE_URL}/categories/${id}`);
    return res.data;
  }
};