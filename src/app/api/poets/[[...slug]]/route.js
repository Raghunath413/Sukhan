import {
    getAllPoets,
    getPoetById,
    getPoetsByEra,
    getPopularPoets
} from "@/backend/controllers/poets.controller";

export async function GET(request, { params }) {
    const resolvedParams = await params;
    const slug = resolvedParams.slug || [];

    // /api/poets
    if (!slug || slug.length === 0) {
        return getAllPoets(request);
    }

    // /api/poets/popular
    if (slug.length === 1 && slug[0] === 'popular') {
        return getPopularPoets(request);
    }

    // /api/poets/era/:era
    if (slug.length === 2 && slug[0] === 'era') {
        return getPoetsByEra(request, { params: { era: slug[1] } });
    }

    // /api/poets/:id
    if (slug.length === 1) {
        return getPoetById(request, { params: { id: slug[0] } });
    }

    return Response.json({ message: "Invalid Route" }, { status: 404 });
}