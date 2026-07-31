import { NextResponse } from "next/server";
import { getAllCategories, getCategoryStats, getCategoryById, getPoemsByCategory } from "@/backend/controllers/categories.controller";

// ================== GET ==================
export async function GET(request, { params }) {
  const resolvedParams = await params;
  const slug = resolvedParams.slug || [];

  // /api/categories
  if (slug.length === 0) {
    return getAllCategories(request);
  }

  // /api/categories/stats
  if (slug[0] === "stats") {
    return getCategoryStats(request);
  }

  // /api/categories/:id
  if (slug.length === 1) {
    return getCategoryById(request, {
      params: { id: slug[0] }
    });
  }

  return NextResponse.json({ message: "Route not found" }, { status: 404 });
}