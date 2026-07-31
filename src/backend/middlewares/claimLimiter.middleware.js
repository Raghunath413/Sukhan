import { NextResponse } from "next/server";
import redisClient from "@/backend/config/redis";

const claimLimiter = async (user) => {
  try {
    if (!user || !user._id) {
      return NextResponse.json({ message: "User not found" }, { status: 401 });
    }

    const key = `claim:${user._id}`;
    const window = 24 * 60 * 60; // 24 hours
    const max = 4;

    const current = await redisClient.incr(key);

    if (current === 1) {
      await redisClient.expire(key, window);
    }

    if (current > max) {
      return NextResponse.json(
        { message: "Too many ownership claims. Try again later." },
        { status: 429 }
      );
    }

    // Sab sahi hai toh null return karein (error nahi hai)
    return null;
  } catch (error) {
    console.error("Rate Limiter Error:", error);
    // Redis fail hone par hum generally request allow kar dete hain taaki user block na ho
    return null; 
  }
};

export default claimLimiter;
