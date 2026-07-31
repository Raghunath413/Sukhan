import jwt from "jsonwebtoken";
import User from "@/backend/models/user";
import { cookies } from "next/headers";

const optionalAuthMiddleware = async () => {
  try {
    // 1. Next.js cookies se token nikalna
    const cookieStore = await cookies();
    const token = cookieStore.get("token")?.value;

    if (!token) {
      return null; // User logged in nahi hai
    }

    // 2. JWT Verify karna
    const decoded = jwt.verify(token, process.env.JWT_KEY);

    // 3. User find karna (sirf zaroori fields)
    const user = await User.findById(decoded._id).select("_id role");

    return user || null;

  } catch (error) {
    // Token expire ya invalid hone par bhi null return karein
    return null;
  }
};

export default optionalAuthMiddleware;
