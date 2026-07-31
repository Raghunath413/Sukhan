import { NextResponse } from "next/server";
import connectDB from "@/backend/config/db";
import User from "@/backend/models/user";
import bcrypt from "bcrypt";
import jwt from "jsonwebtoken";
import ms from "ms";
import { cookies } from "next/headers";
import Stat from "@/backend/models/stat";
import userValidator from "@/backend/utils/userValidator";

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

// Admin Register
export const adminRegister = async (request) => {
    try{
        await connectDB();
        const {name, email, password} = await request.json();
        userValidator({name, email, password});
        // Check if user already exists
        const existingUser = await User.findOne({ email });
        if (existingUser) 
            return NextResponse.json({ message: "User already exists with this email" }, { status: 409 });

        const hashedPassword = await bcrypt.hash(password, 10);
        const newUser = await User.create({ name, email, hashedPassword, role: 'admin' });
        await sendTokenResponse(newUser);

        const response = {
            _id: newUser._id,
            name: newUser.name,
            email: newUser.email,
            role: newUser.role
        }
        
        await Stat.findByIdAndUpdate(
            'GLOBAL_STATS',
            { $inc: { users: 1 } },
            { upsert: true }
        );

        return NextResponse.json({
            user: response,
            message: "Registered Successfully!"
        }, { status: 200 });

    } catch(error){
        console.error("Admin registration error:", error);
        
        // Handle duplicate key error
        if (error.code === 11000) {
            return NextResponse.json({ message: "Email already exists" }, { status: 409 });
        }
        
        // Handle validation errors
        if (error.name === 'ValidationError') {
            return NextResponse.json({ message: error.message }, { status: 400 });
        }
        
        return NextResponse.json({ message: "Internal server error" }, { status: 500 });
    }
}