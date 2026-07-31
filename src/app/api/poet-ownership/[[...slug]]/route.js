import { NextResponse } from "next/server";
import authMiddleware from "@/backend/middlewares/auth.middleware";
import * as owner from "@/backend/controllers/poetOwnership.controller";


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


// ================= POST =================
// /api/poet-ownership/claim
// /api/poet-ownership/:poetId/poems
export async function POST(request, { params }) {
    const resolvedParams = await params;
    const slug = resolvedParams.slug || [];

    const result = await withAuth(request);
    if (result instanceof Response) return result;

    const req = result.request;

    // claim ownership
    if (slug[0] === "claim") {
        return owner.submitClaim(req);
    }

    // create poem
    if (slug[1] === "poems") {
        return owner.createPoem(req, {
            params: { id: slug[0] }
        });
    }

    return NextResponse.json({ message: "Route not found" }, { status: 404 });
}


// ================= PUT =================
// /api/poet-ownership/:poetId
// /api/poet-ownership/poems/:poemId
export async function PUT(request, { params }) {
    const resolvedParams = await params;
    const slug = resolvedParams.slug || [];

    const result = await withAuth(request);
    if (result instanceof Response) return result;

    const req = result.request;

    // update poet
    if (slug.length === 1) {
        return owner.updatePoet(req, {
            params: { id: slug[0] }
        });
    }

    // update poem
    if (slug[0] === "poems" && slug[1]) {
        return owner.updatePoem(req, {
            params: { poemId: slug[1] }
        });
    }

    return NextResponse.json({ message: "Route not found" }, { status: 404 });
}