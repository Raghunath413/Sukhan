import { getHomeData } from "@/backend/controllers/data.controller";

export async function GET(request, { params }) {
    const resolvedParams = await params;
    const slug = resolvedParams.slug || [];

    // /api/data/home
    if (slug.length === 1 && slug[0] === 'home') {
        return getHomeData();
    }

    return Response.json({ message: "Invalid Route" }, { status: 404 });
}