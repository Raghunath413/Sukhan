
import { NextResponse } from "next/server";

const adminOnlyMiddleware = async (user) => {
  if (!user || user.role !== "admin") {
    return NextResponse.json(
      { message: "Forbidden: Admin access required" }, 
      { status: 403 }
    );
  }
  return null;
};

export default adminOnlyMiddleware;
