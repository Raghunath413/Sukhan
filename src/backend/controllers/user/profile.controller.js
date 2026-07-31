import { NextResponse } from "next/server";
import User from '@/backend/models/user';
import connectDB from '@/backend/config/db';
import bcrypt from 'bcrypt';
import jwt from 'jsonwebtoken';
import Stat from '@/backend/models/stat';
import redisClient from '@/backend/config/redis';
import { cookies } from "next/headers";


// Load User
export const loadUser = async (request) => {
    try {
        await connectDB();
        const userId = request.headers.get("x-user-id");
        if (!userId) 
            return NextResponse.json({ message: "Unauthorized" }, { status: 401 });
        const user = await User.findById(userId).select('-password');
        if (!user) 
            return NextResponse.json({ message: "User not found" }, { status: 404 });

        const response = {
            _id: user._id,
            name: user.name,
            email: user.email,
            role: user.role,
            avatar: user.avatar,
            likedPoems: user.likedPoems,
            savedPoems: user.savedPoems,
            isPoetOwner: user.isPoetOwner,
            ownedPoet: user.ownedPoet,
            preferredLanguage: user.preferredLanguage
        };

        return NextResponse.json({
            user: response
        }, { status: 200 });

    } catch (error) {
        console.error("Load user error:", error);
        return NextResponse.json({ message: "Failed to load user" }, { status: 500 });
    }
};

// getProfile
export const getProfile = async (request) => {
    try {
        await connectDB();
        // User is already attached by userMiddleware
        const userId = request.headers.get("x-user-id");
        if (!userId) 
            return NextResponse.json({ message: "Unauthorized" }, { status: 401 });

        const user = await User.findById(userId).select('-password');
        if (!user) 
            return NextResponse.json({ message: "User not found" }, { status: 404 });

        // Use getPublicProfile method if available, otherwise exclude password manually
        const userProfile = user.getPublicProfile ? user.getPublicProfile() : {
            _id: user._id,
            name: user.name,
            email: user.email,
            avatar: user.avatar,
            bio: user.bio,
            location: user.location,
            preferredLanguage: user.preferredLanguage,
            notificationSettings: user.notificationSettings,
            role: user.role,
            isVerified: user.isVerified,
            stats: user.stats
        };

        return NextResponse.json({
            user: userProfile,
            message: "Profile fetched successfully"
        }, { status: 200 });

    } catch (error) {
        console.error("Get profile error:", error);
        return NextResponse.json({ message: "Error fetching profile" }, { status: 500 });
    }
};

// updateProfile
export const updateProfile = async (request) => {
    try {
        await connectDB();
        const userId = request.headers.get("x-user-id");
        const updates = await request.json();

        // Fields that cannot be updated through this route
        const restrictedFields = ['_id', 'password', 'role', 'isVerified', 'createdAt', 'updatedAt'];
        
        // Remove restricted fields from updates
        restrictedFields.forEach(field => delete updates[field]);

        // If email is being updated, check if it's already taken by another user
        if (updates.email) {
            const existingUser = await User.findOne({ email: updates.email, _id: { $ne: userId } });
            if (existingUser) {
                return NextResponse.json({ message: "Email already taken" }, { status: 409 });
            }
        }

        // Update user
        const updatedUser = await User.findByIdAndUpdate(
            userId,
            { $set: updates },
            { new: true, runValidators: true }
        ).select('-password');

        if (!updatedUser) 
            return NextResponse.json({ message: "User not found" }, { status: 404});

        return NextResponse.json({
            user: updatedUser,
            message: "Profile updated successfully"
        }, { status: 200 });

    } catch (error) {
        console.error("Update profile error:", error);
        
        if (error.name === 'ValidationError') {
            return NextResponse.json({ message: error.message }, { status: 400 });
        }
        
        return NextResponse.json({ message: "Error updating profile" }, { status: 500 });
    }
};

// deleteProfile
export const deleteProfile = async (request) => {
    try {
        await connectDB();
        const userId = request.headers.get("x-user-id");
        const { password } = await request.json();

        // Require password confirmation for security
        if (!password) return NextResponse.json({ message: "Password is required to delete account" }, { status: 400 });

        // Verify password
        const user = await User.findById(userId);
        if (!user) return NextResponse.json({ message: "User not found" }, { status: 404 });

        const isPasswordValid = await bcrypt.compare(password, user.password);
        if (!isPasswordValid) return NextResponse.json({ message: "Invalid password" }, { status: 401 });

        // TODO: Later add cleanup for related data (favorites, userCollections, etc.)
        // await Favorite.deleteMany({ user: userId });
        // await UserCollection.deleteMany({ user: userId });

        const cookieStore = await cookies();
        const token = cookieStore.get("token")?.value;

        if(token){
            try{
                const payload = jwt.decode(token);
                if(payload?.exp){
                    const expiryTime = parseInt(payload.exp);
                    await redisClient.set(`token:${token}`, 'Blocked');
                    await redisClient.expireAt(`token:${token}`, expiryTime);
                } 
            } catch(redisError){
                console.error("Redis Client Error", redisError);
            }
            cookieStore.delete("token", { path: "/" });
        }

        await User.findByIdAndDelete(userId);
        await Stat.findByIdAndUpdate('GLOBAL_STATS', { $inc: { users: -1 } }, { upsert: true });

        
        await Stat.findByIdAndUpdate(
            'GLOBAL_STATS',
            { $inc: { users: -1 } },
            { upsert: true }
        );
        
        return NextResponse.json({ message: "Account deleted successfully" }, { status: 200 }); 

    } catch (error) {
        console.error("Delete profile error:", error);
        return NextResponse.json({ message: "Error deleting account" }, { status: 500 });
    }
};

// Change Password
export const changePassword = async (request) => {
    try {
        await connectDB();
        const userId = request.headers.get("x-user-id");
        const { currentPassword, newPassword } = await request.json();

        // Validate required fields
        if (!currentPassword || !newPassword) 
            return NextResponse.json({ message: "All fields required" }, { status: 400 });

        // Check if new password meets minimum requirements
        if (newPassword.length < 6) 
            return NextResponse.json({ message: "New password must be at least 6 characters long" }, { status: 400 });

        // Find user
        const user = await User.findById(userId);
        if (!user) 
            return NextResponse.json({ message: "User not found" }, { status: 404 });

        // Verify current password
        const isCurrentPasswordValid = await bcrypt.compare(currentPassword, user.password);
        if (!isCurrentPasswordValid) 
            return NextResponse.json({ message: "Current password is incorrect" }, { status: 401 });

        // Hash new password
        user.password = await bcrypt.hash(newPassword, 10);
        await user.save();

        return NextResponse.json({
            message: "Password changed successfully"
        }, { status: 200 });

    } catch (error) {
        console.error("Change password error:", error);
        return NextResponse.json({ message: "Error changing password" }, { status: 500 });
    }
};