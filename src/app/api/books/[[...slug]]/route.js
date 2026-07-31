import { NextResponse } from "next/server";
import { getAllBooks, getTrendingBooks, getBookById, trackBookClick } from "@/backend/controllers/books.controller";


// --- GET HANDLER ---
export async function GET(request, { params }) {
  const resolvedParams = await params;
  const slug = resolvedParams.slug || [];

  // /api/books
  if (slug.length === 0) {
    return getAllBooks(request);
  }

  // /api/books/trending
  if (slug[0] === "trending") {
    return getTrendingBooks(request);
  }

  // /api/books/:id
  if (slug.length === 1) {
    return getBookById(request, {
      params: { id: slug[0] }
    });
  }

  return NextResponse.json(
    { message: "Route not found" },
    { status: 404 }
  );
}


// --- POST HANDLER ---
export async function POST(request, { params }) {
  const resolvedParams = await params;
  const slug = resolvedParams.slug || [];

  // /api/books/:id/click
  if (slug.length === 2 && slug[1] === "click") {
    return trackBookClick(request, {
      params: { id: slug[0] }
    });
  }

  return NextResponse.json(
    { message: "Route not found" },
    { status: 404 }
  );
}