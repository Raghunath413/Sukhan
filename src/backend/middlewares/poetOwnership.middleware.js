import { NextResponse } from "next/server";
import Poet from "@/backend/models/poet";

const poetOwnershipMiddleware = async (req, user, poetIdFromParams) => {
  try {
    // 1. Poet ID nikalna (URL params ya Query se)
    const { searchParams } = new URL(req.url);
    const poetId = poetIdFromParams || searchParams.get("poetId");

    if (!poetId) {
      return NextResponse.json({ message: "Poet ID is required" }, { status: 400 });
    }

    // 2. Poet find karna
    const poet = await Poet.findById(poetId);

    if (!poet || !poet.isActive) {
      return NextResponse.json({ message: "Poet not found" }, { status: 404 });
    }

    // 3. Ownership Check (Admin ya Owner)
    const isAdmin = user.role === "admin";
    const isOwner = poet.owner && poet.owner.toString() === user._id.toString();

    if (isAdmin || isOwner) {
      return { poet }; // Authorization successful
    }

    return NextResponse.json(
      { message: "You are not authorized to manage this poet" }, 
      { status: 403 }
    );

  } catch (error) {
    console.error("Poet ownership middleware error:", error);
    return NextResponse.json(
      { message: "Failed to verify poet ownership" }, 
      { status: 500 }
    );
  }
};

export default poetOwnershipMiddleware;
