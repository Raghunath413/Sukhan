import { getStats } from "@/backend/controllers/stats.controller";

export async function GET(request) {
    return getStats(request);
}