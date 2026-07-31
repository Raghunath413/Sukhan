import { NextResponse } from "next/server";
import jwt from "jsonwebtoken";
import User from "@/backend/models/user";
import redisClient from "@/backend/config/redis";
import { cookies } from "next/headers";
import connectDB from '@/backend/config/db';

const authMiddleware = async (req) => {
  try {
    await connectDB();
    // 1. Token nikalna (Next.js cookies server component/action se)
    const cookieStore = await cookies();
    const token = cookieStore.get("token")?.value;

    if (!token) {
      return NextResponse.json({ message: "Authentication required" }, { status: 401 });
    }

    // 2. JWT Verify karna
    const payload = jwt.verify(token, process.env.JWT_KEY);
    const { _id } = payload;

    if (!_id) {
      return NextResponse.json({ message: "Invalid token" }, { status: 401 });
    }

    // 3. Redis Blacklist Check
    const isBlocked = await redisClient.exists(`token:${token}`);
    if (isBlocked) {
      return NextResponse.json({ message: "Token invalidated. Please login again." }, { status: 401 });
    }

    // 4. User Check
    const user = await User.findById(_id);
    if (!user) {
      return NextResponse.json({ message: "User not found" }, { status: 401 });
    }

    // 5. User data ko forward karna
    // Next.js mein hum request headers mein user ID daal sakte hain taaki controller use kar sake
    const requestHeaders = new Headers(req.headers);
    requestHeaders.set("x-user-id", user._id.toString());
    requestHeaders.set("x-user-role", user.role); // Agar admin check ke liye chahiye

    return { user, headers: requestHeaders };

  } catch (error) {
    console.error("Auth middleware error:", error);
    const msg = error.name === "TokenExpiredError" ? "Token expired" : "Invalid token";
    return NextResponse.json({ message: msg }, { status: 401 });
  }
};

export default authMiddleware;
