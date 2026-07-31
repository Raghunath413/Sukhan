import {
    getAllPoems,
    getPoemById,
    getPoemsByPoet,
    getPoemsByCategory,
    getFeaturedPoems
} from "@/backend/controllers/poems.controller";
import * as audioController from '@/backend/controllers/audio.controller';
import authMiddleware from '@/backend/middlewares/auth.middleware'
import { NextResponse } from "next/server";

// Auth Helper for Admin actions
async function withAdmin(request) {
    const auth = await authMiddleware(request);
    if (auth instanceof Response) return auth;
    if (auth.user.role !== "admin") {
        return NextResponse.json({ message: "Admin only" }, { status: 403 });
    }
    return { request, user: auth.user };
}

export async function GET(request, { params }) {
    const resolvedParams = await params;
    const slug = resolvedParams.slug || [];

    // /api/poems
    if (!slug || slug.length === 0) {
        return getAllPoems(request);
    }

    // /api/poems/featured
    if (slug.length === 1 && slug[0] === 'featured') {
        return getFeaturedPoems(request);
    }

    // /api/poems/:poemId/audio (Audio Status Fetch)
    if (slug.length === 2 && slug[1] === 'audio') {
        return audioController.getAudioStatus(request, { params: { poemId: slug[0] } });
    }

    // /api/poems/:id
    if (slug.length === 1) {
        return getPoemById(request, { params: { id: slug[0] } });
    }

    // /api/poems/poet/:id
    if (slug.length === 2 && slug[0] === 'poet') {
        return getPoemsByPoet(request, { params: { poetId: slug[1] } });
    }

    // /api/poems/category/:id
    if (slug.length === 2 && slug[0] === 'category') {
        return getPoemsByCategory(request, { params: { categoryId: slug[1] } });
    }

    return NextResponse.json({ message: "Invalid Route" }, { status: 404 });
}

export async function POST(request, { params }) {
    const { slug = [] } = await params;

    // POST /api/poems/:poemId/audio
    if (slug.length === 2 && slug[1] === 'audio') {
        const result = await withAdmin(request);
        if (result instanceof Response) return result;
        return audioController.handleAudioUpload(request, { params: { poemId: slug[0] } });
    }

    return NextResponse.json({ message: "Method not allowed" }, { status: 405 });
}

export async function DELETE(request, { params }) {
    const { slug = [] } = await params;

    // DELETE /api/poems/:poemId/audio
    if (slug.length === 2 && slug[1] === 'audio') {
        const result = await withAdmin(request);
        if (result instanceof Response) return result;
        return audioController.handleAudioDelete(request, { params: { poemId: slug[0] } });
    }

    return NextResponse.json({ message: "Method not allowed" }, { status: 405 });
}