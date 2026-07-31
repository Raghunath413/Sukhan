import User from '@/backend/models/user';
import Poem from '@/backend/models/poem';
import connectDB from '@/backend/config/db';
import { NextResponse } from 'next/server';

// Toggle Like Poem
export const toggleLike = async (request, { params }) => {
    try {
        await connectDB();
        const userId = request.headers.get("x-user-id");
        const { poemId } = await params;

        if (!userId) 
            return NextResponse.json({ message: "Unauthorized" }, { status: 401 });

        const [user, poem] = await Promise.all([
            User.findById(userId),
            Poem.findById(poemId)
        ]);
        if (!user || !poem) 
            return NextResponse.json({ message: 'User or Poem not found' }, { status: 404 });

        const alreadyLiked = user.likedPoems.includes(poemId);

        let likedStatus;

        if (alreadyLiked) {
            // UNLIKE
            user.likedPoems.pull(poemId);
            poem.likes = Math.max(0, (poem.likes || 0) - 1);
            likedStatus = false;
        } else {
            // LIKE
            user.likedPoems.push(poemId);
            poem.likes += 1;
            likedStatus = true;
        }

        await Promise.all([user.save(), poem.save()]);

        return NextResponse.json({
            success: true,
            liked: likedStatus,
            likes: poem.likes,
            likedPoems: user.likedPoems
        }, { status: 200 });

    } catch (error) {
        console.error("Toggle like error:", error);
        return NextResponse.json({ message: "Error toggling like" }, { status: 500 });
    }
};


// Toggle Save Poem
export const toggleSave = async (request, { params }) => {
    try {
        await connectDB();
        const userId = request.headers.get("x-user-id");
        const { poemId } = await params;

        if (!userId) 
            return NextResponse.json({ message: "Unauthorized" }, { status: 401 });

        const user = await User.findById(userId);
        if (!user) 
            return NextResponse.json({ message: "User not found" }, { status: 404 });

        const alreadySaved = user.savedPoems.includes(poemId);
        let savedStatus;

        if (alreadySaved) {
            // unsave
            user.savedPoems = user.savedPoems.pull(poemId);
            savedStatus = false;
        } else {
            user.savedPoems.push(poemId);
            savedStatus = true;
        }

        await user.save();

        return NextResponse.json({
            success: true,
            saved: savedStatus,
            savedPoems: user.savedPoems
        }, { status: 200 });

    } catch (error) {
        console.error("Toggle save error:", error);
        return NextResponse.json({ message: "Error toggling save" }, { status: 500 });
    }
};


// Get Liked Poems
export const getLikedPoems = async (request) => {
    try {
        await connectDB();
        const userId = request.headers.get("x-user-id");
        if(!userId) 
            return NextResponse.json({ message: "Unauthorized" }, { status: 401 });

        const user = await User.findById(userId).populate({
            path: 'likedPoems',
            select: 'title content poet category likes',
            populate: {
                path: 'poet',
                select: 'name _id'
            }
        });
        if (!user) {
            return NextResponse.json({ message: "User not found" }, { status: 404 });
        }
        return NextResponse.json({
            likedPoems: user.likedPoems
        }, { status: 200 });
    } catch (error) {
        console.error("Get liked poems error:", error);
        return NextResponse.json({ message: "Error fetching liked poems" }, { status: 500 });
    }
};

// Get Saved Poems
export const getSavedPoems = async (request) => {
    try {
        await connectDB();
        const userId = request.headers.get("x-user-id");
        if(!userId) 
            return NextResponse.json({ message: "Unauthorized" }, { status: 401 });

        const user = await User.findById(userId).populate({
            path: 'savedPoems',
            select: 'title content poet category likes',
            populate: {
                path: 'poet',
                select: 'name _id'
            }
        });
        if (!user) {
            return NextResponse.json({ message: "User not found" }, { status: 404 });
        }
        return NextResponse.json({
            savedPoems: user.savedPoems
        }, { status: 200 });
    } catch (error) {
        console.error("Get saved poems error:", error);
        return NextResponse.json({ message: "Error fetching saved poems" }, { status: 500 });
    }
};