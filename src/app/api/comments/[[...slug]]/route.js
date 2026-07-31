import { NextResponse } from "next/server";
import authMiddleware from "@/backend/middlewares/auth.middleware";
import * as comments from "@/backend/controllers/comments.controller";


// ================= AUTH =================
async function runAuth(request) {
    const authRes = await authMiddleware(request);
    if (authRes instanceof Response) return authRes;
    return authRes;
}

async function withAuth(request) {
    const auth = await runAuth(request);
    if (auth instanceof Response) return auth;

    const newRequest = new Request(request.url, {
        method: request.method,
        headers: auth.headers,
        body: request.body,
        duplex: "half"
    });

    return { request: newRequest, user: auth.user };
}


// ================= GET =================
// /api/comments/:poemId
export async function GET(request, { params }) {
    const resolvedParams = await params;
    const slug = resolvedParams.slug || [];

    if (slug.length === 1) {
        return comments.getPoemComments(request, {
            params: { id: slug[0] }
        });
    }

    return NextResponse.json({ message: "Route not found" }, { status: 404 });
}


// ================= POST =================
// /api/comments
export async function POST(request) {
    const result = await withAuth(request);
    if (result instanceof Response) return result;

    return comments.postComment(result.request);
}


// ================= PATCH =================
// /api/comments/:id
export async function PATCH(request, { params }) {
    const resolvedParams = await params;
    const slug = resolvedParams.slug || [];

    const result = await withAuth(request);
    if (result instanceof Response) return result;

    if (slug.length === 1) {
        return comments.updateComment(result.request, {
            params: { id: slug[0] }
        });
    }

    return NextResponse.json({ message: "Route not found" }, { status: 404 });
}


// ================= DELETE =================
// /api/comments/:id
export async function DELETE(request, { params }) {
    const resolvedParams = await params;
    const slug = resolvedParams.slug || [];

    const result = await withAuth(request);
    if (result instanceof Response) return result;

    if (slug.length === 1) {
        return comments.deleteComment(result.request, {
            params: { id: slug[0] }
        });
    }

    return NextResponse.json({ message: "Route not found" }, { status: 404 });
}