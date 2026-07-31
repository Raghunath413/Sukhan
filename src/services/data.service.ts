import { API } from "@/lib/api";

export const fetchHomeData = async () => {
  try {
    const res = await API.get("/data/home");
    return res.data;
  } catch (error) {
    console.error("Home fetch error:", error);
    return null;
  }
};

export const fetchStats = async () => { 
  try{
    const res = await API.get('/stats');
    return res.data;
  } catch(error) {
    console.error("Stats fetch error:", error);
    return null;
  }
}