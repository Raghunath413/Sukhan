import { NextResponse } from "next/server";
import * as suggestionController from "@/backend/controllers/suggestions.controller";

// --- ROUTE MAP ---
const GET_ROUTES = {
  poets: suggestionController.poetSuggestions,
  poems: suggestionController.poemSuggestions,
  collections: suggestionController.collectionSuggestions,
  categories: suggestionController.categorySuggestions,
  books: suggestionController.bookSuggestions,
};

// --- GET HANDLER ---
export async function GET(request, { params }) {
  const resolvedParams = await params;
  const slug = resolvedParams.slug || [];

  const routeKey = slug[0];

  const handler = GET_ROUTES[routeKey];

  if (handler) {
    return handler(request);
  }

  return NextResponse.json(
    { message: "Route not found" },
    { status: 404 }
  );
}