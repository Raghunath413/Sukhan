import Poet from "@/backend/models/poet";
import { NextResponse } from "next/server";
import connectDB from "@/backend/config/db";
import Stat from "@/backend/models/stat";
import Poem from "@/backend/models/poem";
import mongoose from "mongoose";

const sanitize = (str) => str?.trim().replace(/[<>]/g, "");
const validEras = ['Classical', 'Modern', 'Contemporary', 'Other'];

// POST /poets - create poet (admin only)
export const createPoet = async (request) => {
    try {
        await connectDB();
        const { name, bio, era, birthYear, deathYear, country, image } = await request.json();
        if (image && !/^https?:\/\/.+/.test(image)) return NextResponse.json({ message: "Invalid image URL" }, { status: 400 });

        // Validate required fields
        if (!name || !bio || !era || !country) {
            return NextResponse.json({
                message: "Name, bio, country and era are required"
            }, { status: 400 });
        }

        // Validate era
        if (!validEras.includes(era)) {
            return NextResponse.json({
                message: "Invalid era. Must be: Classical, Modern, or Contemporary"
            }, { status: 400 });
        }

        // Create poet
        const poet = await Poet.create({
            name: sanitize(name),
            bio: sanitize(bio),
            era,
            country: sanitize(country),
            birthYear: birthYear || null,
            deathYear: deathYear || null,
            image: image || ''
        });

        await Stat.findByIdAndUpdate(
            'GLOBAL_STATS',
            { $inc: { poets: 1 } },
            { upsert: true, new: true }
        );

        return NextResponse.json({
            poet,
            message: "Poet created successfully"
        }, { status: 201 });

    } catch (error) {
        console.error("Create poet error:", error);

        if (error.name === 'ValidationError') {
            return NextResponse.json({ message: error.message }, { status: 400 });
        }

        if (error.code === 11000) {
            return NextResponse.json({ message: "Poet with this name already exists" }, { status: 409 });
        }

        return NextResponse.json({ message: error.message || "Internal Server Error" }, { status: 500 });
    }
}

// PUT /poets/:id - update poet (admin only)
export const updatePoet = async (request, { params }) => {
    try {
        await connectDB();
        const poetId = params.id;
        const { name, bio, era, country, birthYear, deathYear, image } = await request.json();
        if (image && !/^https?:\/\/.+/.test(image)) return NextResponse.json({ message: "Invalid image URL" }, { status: 400 });

        // Find existing poet
        const existingPoet = await Poet.findById(poetId);
        if (!existingPoet) {
            return NextResponse.json({ message: "Poet not found" }, { status: 404 });
        }

        // Validate era if provided
        if (era) {
            if (!validEras.includes(era)) {
                return NextResponse.json({
                    message: "Invalid era. Must be: Classical, Modern, Contemporary, or Other"
                }, { status: 400 });
            }
        }

        // Prepare update object
        const updateData = {};
        if (name) updateData.name = sanitize(name);
        if (bio) updateData.bio = sanitize(bio);
        if (era) updateData.era = era;
        if (country) updateData.country = sanitize(country);
        if (birthYear !== undefined) updateData.birthYear = birthYear;
        if (deathYear !== undefined) updateData.deathYear = deathYear;
        if (image !== undefined) updateData.image = image;

        // Update poet
        const updatedPoet = await Poet.findByIdAndUpdate(
            poetId,
            updateData,
            { new: true, runValidators: true }
        );

        return NextResponse.json({
            poet: updatedPoet,
            message: "Poet updated successfully"
        }, { status: 200 });

    } catch (error) {
        console.error("Update poet error:", error);

        if (error.name === 'CastError') {
            return NextResponse.json({ message: "Invalid poet ID" }, { status: 400 });
        }

        if(error.code === 11000) {
            return NextResponse.json({ message: "Poet with this name already exists" }, { status: 409 });
        }

        if (error.name === 'ValidationError') {
            return NextResponse.json({ message: error.message }, { status: 400 });
        }

        return NextResponse.json({ message: error.message || "Internal Server Error" }, { status: 500 });
    }
}

// DELETE /poets/:id - delete poet (admin only)
export const deletePoet = async (request, { params }) => {
    let session;
    try {
        await connectDB();
        session = await mongoose.startSession();
        session.startTransaction();
        const poetId = params.id;

        // Check poems linked to poet
        const poemCount = await Poem.countDocuments({ poet: poetId }).session(session);
        if (poemCount > 0) {
            await session.abortTransaction();
            session.endSession();
            return NextResponse.json({
                message: `Cannot delete poet. There are ${poemCount} poems associated with this poet.`
            }, { status: 400 });
        }

        // Hard delete poet (atomic)
        const deletedPoet = await Poet.findByIdAndUpdate(
            poetId,
            { isActive: false },
            { new: true, session }
        )
        if (!deletedPoet) {
            await session.abortTransaction();
            session.endSession();
            return NextResponse.json({ message: "Poet not found" }, { status: 404 });
        }

        // Update stats
        await Stat.findByIdAndUpdate(
            'GLOBAL_STATS',
            { $inc: { poets: -1 } },
            { session }
        );
        await session.commitTransaction();
        session.endSession();
        return NextResponse.json({
            message: "Poet deactivated successfully"
        }, { status: 200 });

    } catch (error) {
        if (session) {
            session.abortTransaction();
            session.endSession();
        }
        console.error("Delete poet error:", error);

        if (error.name === 'CastError') {
            return NextResponse.json({ message: "Invalid poet ID" }, { status: 400 });
        }

        return NextResponse.json({ message: error.message || "Internal Server Error" }, { status: 500 });
    }
};