
import userValidator from "@/backend/utils/userValidator";
import connectDB from "@/backend/config/db";
import User from "@/backend/models/user";
import Stat from "@/backend/models/stat";
import { NextResponse } from "next/server";
import redisClient from "@/backend/config/redis";
import verifyGoogleToken from "@/backend/utils/googleVerify";
import { cookies } from "next/headers";
import ms from "ms";
import jwt from "jsonwebtoken";
import bcrypt from "bcrypt";

const tokenValidity = "7d"; // 7 days

const sendTokenResponse = async (user) => {
    const token = jwt.sign(
        { _id: user._id, email: user.email, role: user.role }, 
        process.env.JWT_KEY, 
        { expiresIn: tokenValidity });
    const cookieStore = await cookies();
    cookieStore.set("token", token, {
        httpOnly: true,
        secure: process.env.NODE_ENV === "production",
        sameSite: "lax",
        maxAge: ms(tokenValidity)/1000,
        path: "/"
    });
}

// Register
export const register = async (request) => {
  try {
    await connectDB();
    const { name, email, password } = await request.json();
    userValidator({ name, email, password });

    const existingUser = await User.findOne({ email });
    if (existingUser) {
      return NextResponse.json({ message: "User already exists with this email" }, { status: 409 });
    }

    const hashedPassword = await bcrypt.hash(password, 10);
    const user = await User.create({ name, email, password: hashedPassword, role: 'user' });
    await sendTokenResponse(user);

    await Stat.findByIdAndUpdate(
        'GLOBAL_STATS',
        { $inc: { users: 1 } },
        { upsert: true }
    );
    const response = {
        _id: user._id,
        name: user.name,
        email: user.email,
        role: user.role,
        likedPoems: user.likedPoems || [],
        savedPoems: user.savedPoems || []
    };
    return NextResponse.json({
        user: response,
        message: "Registered Successfully!"
    }, { status: 200 });
    } catch (error) {
        console.error("Registration error:", error);
        return NextResponse.json({ message: error.message || "Internal server error" }, { status: 500 });
    }
}

// Login
export const login = async (request) => {
    try{
        await connectDB();
        const { email, password } = await request.json();
        if (!email || !password) {
            return NextResponse.json({ message: "Email and password are required" }, { status: 400 });
        }

        const user = await User.findOne({ email });
        if (!user) 
            return NextResponse.json({ message: "Invalid email or password" }, { status: 401 });

        const verified = await bcrypt.compare(password, user.password);
        if (!verified) 
            return NextResponse.json({ message: "Invalid email or password" }, { status: 401 });

        await sendTokenResponse(user);

        const response = {
            _id: user._id,
            name: user.name,
            email: user.email,
            role: user.role,
            likedPoems: user.likedPoems || [],
            savedPoems: user.savedPoems || []
        };


        return NextResponse.json({
            user: response,
            message: "Logged in Successfully!"
        }, { status: 200 });
    } catch(error){
        console.error("Login error:", error);
        return NextResponse.json({ message: "Internal server error" }, { status: 500 });
    }
    
}

// Logout
export const logout = async (request) => {
    try{
        const cookieStore = await cookies();
        const tokenObject = cookieStore.get("token");
        const token = tokenObject?.value;
        if(!token)
            return NextResponse.json({ message: "Already logged out" }, { status: 200 });

        try{
            const payload = jwt.decode(token);
            if(payload && payload.exp){
                const expiryTime = parseInt(payload.exp);
                await redisClient.set(`token:${token}`, 'Blocked');
                await redisClient.expireAt(`token:${token}`, expiryTime);
            }
        } catch(redisError){
            console.error("Redis Client Error", redisError);
        }
        cookieStore.delete("token", { path: "/" });

        return NextResponse.json({ message: "Logged out successfully!" }, { status: 200 });
    } catch(error){
        console.error("Logout error:", error);
        return NextResponse.json({ message: "Error during logout" }, { status: 500 });
    }
}

// Google Login
export const googleAuth = async (request) => {
  try {
    await connectDB();
    const { token } = await request.json();
    if (!token) {
      return NextResponse.json({ message: 'Google token required' }, { status: 400 });
    }

    // Google se verify
    const payload = await verifyGoogleToken(token);
    const { email, name, picture } = payload;

    //  find User
    let user = await User.findOne({ email });

    // if coming first time from the google
    if (!user) {
        user = await User.create({
            name,
            email,
            avatar: picture,
            role: 'user',
            provider: 'google',
            isVerified: true
        });

        await Stat.findByIdAndUpdate(
            'GLOBAL_STATS',
            { $inc: { users: 1 } },
            { upsert: true }
        );
    } else if(user.provider !== 'google') {
        user.provider = 'google';
        if (!user.avatar) user.avatar = picture;
        await user.save();
    }

    await sendTokenResponse(user);

    const response = {
      _id: user._id,
      name: user.name,
      email: user.email,
      role: user.role,
      likedPoems: user.likedPoems || [],
      savedPoems: user.savedPoems || []
    };

    return NextResponse.json({
      user: response,
      message: "Google login successful"
    }, { status: 200 });

  } catch (error) {
    console.error("Google auth error:", error);
    return NextResponse.json({ message: "Google authentication failed" }, { status: 401 });
  }
};