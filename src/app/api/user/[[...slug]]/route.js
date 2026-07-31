import { NextResponse } from "next/server";
import authMiddleware from "@/backend/middlewares/auth.middleware";
import { 
    loadUser,
    getLikedPoems, 
    getSavedPoems, 
    getProfile, 
    register, 
    login, 
    googleAuth, 
    logout, adminRegister, 
    toggleLike, 
    toggleSave, 
    updateProfile, 
    changePassword, 
    deleteProfile } from "@/backend/controllers/user";

// --- AUTH HELPERS ---
async function runAuth(req) {
    const authRes = await authMiddleware(req);
    if (authRes instanceof Response) return authRes; // Return 401 if auth fails
    return authRes; // Returns { user, headers }
}

async function withAuth(request) {
    const auth = await runAuth(request);
    if (auth instanceof Response) return auth;

    const newRequest = new Request(request.url, {
        method: request.method,
        headers: auth.headers,
        body: request.body,
        duplex: 'half'
    });

    return { request: newRequest, user: auth.user };
}


// --- GET REQUESTS ---
export async function GET(request, { params }) {
    const resolvedParams = await params;
    const slug = resolvedParams.slug || [];

    const result = await withAuth(request);
    if (result instanceof Response) return result;

    switch (slug?.[0]) {
        case "loadUser":
            return loadUser(result.request);
        case "likedPoems":
            return getLikedPoems(result.request);
        case "savedPoems":
            return getSavedPoems(result.request);
        case "profile":
            return getProfile(result.request);
        default:
            return NextResponse.json({ message: "Route not found" }, { status: 404 });
    }
}


// --- POST REQUESTS ---
export async function POST(request, { params }) {
    const resolvedParams = await params;
    const slug = resolvedParams.slug;

    // Public POST Routes
    if (slug?.[0] === "register") return register(request);
    if (slug?.[0] === "login") return login(request);
    if (slug?.[0] === "google") return googleAuth(request);

    // Auth Protected POST Routes
    const result = await withAuth(request);
    if (result instanceof Response) return result;

    const { request: newRequest, user } = result;

    if (slug?.[0] === "logout") return logout(newRequest);


    // /api/user/admin/register
    if (slug?.[0] === "admin" && slug?.[1] === "register") {
        if (user.role !== 'admin') return NextResponse.json({ message: "Admin only" }, { status: 403 });
        return adminRegister(newRequest);
    }

    // /api/user/like/:poemId
    if (slug?.[0] === "like" && slug?.[1]) {
        return toggleLike(newRequest, { params: { poemId: slug[1] } });
    }

    // /api/user/save/:poemId
    if (slug?.[0] === "save" && slug?.[1]) {
        return toggleSave(newRequest, { params: { poemId: slug[1] } });
    }

    return NextResponse.json({ message: "Route not found" }, { status: 404 });
}


// --- PUT REQUESTS ---
export async function PUT(request, { params }) {
    const resolvedParams = await params;
    const slug = resolvedParams.slug;
    const result = await withAuth(request);
    if (result instanceof Response) return result;
    
    const { request: newRequest } = result;

    if (slug?.[0] === "profile") return updateProfile(newRequest);
    if (slug?.[0] === "change-password") return changePassword(newRequest);

    return NextResponse.json({ message: "Route not found" }, { status: 404 });
}

// --- DELETE REQUESTS ---
export async function DELETE(request, { params }) {
    const resolvedParams = await params;
    const slug = resolvedParams.slug;

    const result = await withAuth(request);
    if (result instanceof Response) return result;
    const { request: newRequest } = result;

    if (slug?.[0] === "profile") return deleteProfile(newRequest);

    return NextResponse.json({ message: "Route not found" }, { status: 404 });
}
