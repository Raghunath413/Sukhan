import { NextResponse } from "next/server";
import authMiddleware from "@/backend/middlewares/auth.middleware";
import * as admin from "@/backend/controllers/admin";

// ================= AUTH =================
async function runAuth(request) {
    const authRes = await authMiddleware(request);
    if (authRes instanceof Response) return authRes;
    return authRes;
}

async function withAdmin(request) {
    const auth = await runAuth(request);
    if (auth instanceof Response) return auth;

    if (auth.user.role !== "admin") {
        return NextResponse.json({ message: "Admin only" }, { status: 403 });
    }

    const newRequest = new Request(request.url, {
        method: request.method,
        headers: auth.headers,
        body: request.body,
        duplex: 'half'
    });

    return { request: newRequest, user: auth.user };
}


// ================= GET =================
export async function GET(request, { params }) {
    const resolvedParams = await params;
    const slug = resolvedParams?.slug || [];

    const result = await withAdmin(request);
    if (result instanceof Response) return result;

    const req = result.request;

    // IMPORTANT: specific first
    if (slug[0] === "payments" && slug[1] === "stats") {
        return admin.getPaymentStats(req);
    }

    if (slug[0] === "payments" && slug[1]) {
        return admin.getPaymentByIdAdmin(req, { params: { id: slug[1] } });
    }

    switch (slug[0]) {
        case "dashboard":
            return admin.dashboard(req);

        case "poet-owners":
            return admin.getAllPoetOwners(req);

        case "poet-ownership":
            if (slug[1] === "requests") {
                return admin.getPoetOwnershipRequests(req);
            }
            break;

        case "payments":
            return admin.getAllPayments(req);

        default:
            return NextResponse.json({ message: "Route not found" }, { status: 404 });
    }
}


// ================= POST =================
export async function POST(request, { params }) {
    const resolvedParams = await params;
    const slug = resolvedParams?.slug || [];

    const result = await withAdmin(request);
    if (result instanceof Response) return result;

    const req = result.request;

    switch (slug[0]) {
        case "poets":
            return admin.createPoet(req);

        case "poems":
            return admin.createPoem(req);

        case "collections":
            return admin.createCollection(req);

        case "books":
            return admin.createBook(req);

        case "categories":
            return admin.createCategory(req);

        case "payments":
            if (slug[1] === "refund") {
                return admin.refundPayment(req);
            }
            break;

        case "stats":
            if (slug[1] === "reset") return admin.resetStats(req);
            if (slug[1] === "sync") return admin.syncStats(req);
            break;

        case "poet-ownership":
            if (slug[1] === "requests" && slug[3] === "approve") {
                return admin.approvePoetOwnership(req, {
                    params: { requestId: slug[2] }
                });
            }
            if (slug[1] === "requests" && slug[3] === "reject") {
                return admin.rejectPoetOwnership(req, {
                    params: { requestId: slug[2] }
                });
            }
            break;

        case "poet-owners":
            if (slug[2] === "revoke") {
                return admin.revokePoetOwner(req, {
                    params: { poetId: slug[1] }
                });
            }
            break;

        default:
            return NextResponse.json({ message: "Route not found" }, { status: 404 });
    }
}


// ================= PUT =================
export async function PUT(request, { params }) {
    const resolvedParams = await params;
    const slug = resolvedParams?.slug || [];

    const result = await withAdmin(request);
    if (result instanceof Response) return result;

    const req = result.request;

    switch (slug[0]) {
        case "poets":
            return admin.updatePoet(req, { params: { id: slug[1] } });

        case "poems":
            return admin.updatePoem(req, { params: { id: slug[1] } });

        case "collections":
            if (slug[2] === "poems") {
                return admin.addPoemToCollection(req, {
                    params: { id: slug[1] }
                });
            }
            return admin.updateCollection(req, { params: { id: slug[1] } });

        case "books":
            return admin.updateBook(req, { params: { id: slug[1] } });

        case "categories":
            return admin.updateCategory(req, { params: { id: slug[1] } });

        default:
            return NextResponse.json({ message: "Route not found" }, { status: 404 });
    }
}


// ================= DELETE =================
export async function DELETE(request, { params }) {
    const resolvedParams = await params;
    const slug = resolvedParams?.slug || [];

    const result = await withAdmin(request);
    if (result instanceof Response) return result;

    const req = result.request;

    switch (slug[0]) {
        case "poets":
            return admin.deletePoet(req, { params: { id: slug[1] } });

        case "poems":
            return admin.deletePoem(req, { params: { id: slug[1] } });

        case "collections":
            if (slug[2] === "poems") {
                return admin.removePoemFromCollection(req, {
                    params: { id: slug[1] }
                });
            }
            return admin.deleteCollection(req, { params: { id: slug[1] } });

        case "books":
            return admin.deleteBook(req, { params: { id: slug[1] } });

        case "categories":
            return admin.deleteCategory(req, { params: { id: slug[1] } });

        default:
            return NextResponse.json({ message: "Route not found" }, { status: 404 });
    }
}