import { NextResponse } from "next/server";
import * as searchController from "@/backend/controllers/search.controller";

// --- ROUTE MAP ---
const GET_ROUTES = {
  global: searchController.globalSearch,
  poets: searchController.searchPoets,
  poems: searchController.searchPoems,
  collections: searchController.searchCollections,
  categories: searchController.searchCategories,
  books: searchController.searchBooks,

  // admin-like lightweight search
  "poets-admin": searchController.searchPoetsAdmin,
  "poems-admin": searchController.searchPoemsAdmin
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