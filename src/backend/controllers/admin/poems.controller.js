import { NextResponse } from "next/server";
import connectDB from "@/backend/config/db";
import Poet from "@/backend/models/poet";
import Stat from "@/backend/models/stat";
import Poem from "@/backend/models/poem";
import Category from "@/backend/models/category";
import mongoose from "mongoose";


// POST /poems - create poem (admin only)
export const createPoem = async (request) => {
    try {
        await connectDB();
        const { title, content, poet, category } = await request.json();

        // Validate required fields
        if (!title || !content || !poet || !category) {
            return NextResponse.json({ message: "Title, content, poet and category are required" }, { status: 400 });
        }

        // Check if poet exists
        const poetExists = await Poet.findById(poet);
        if (!poetExists) {
            return NextResponse.json({ message: "Poet not found" }, { status: 404 });
        }

        // Check if category exists
        const categoryExists = await Category.findById(category);
        if (!categoryExists) {
            return NextResponse.json({ message: "Category not found" }, { status: 404 });
        }

        // Create poem
        const poem = await Poem.create({
            title,
            content: {
                hindi: content.hindi || '',
                roman: content.roman || ''
            },
            poet,
            category
        });

        // Increment poem count in stats
        await Stat.findByIdAndUpdate(
            'GLOBAL_STATS',
            {
                $inc: {
                    "poems.total": 1,
                    [`poems.byCategory.${category}.count`]: 1
                },
                $set: {
                    [`poems.byCategory.${category}.name`]: categoryExists.name
                }
            },
            { upsert: true }
        );


        // Populate the created poem
        const populatedPoem = await Poem.findById(poem._id)
            .populate('poet', 'name era')
            .populate('category', 'name type');

        return NextResponse.json({
            poem: populatedPoem,
            message: "Poem created successfully"
        }, { status: 201 });

    } catch (error) {
        console.error("Create poem error:", error);

        if (error.name === 'ValidationError') {
            return NextResponse.json({ message: error.message }, { status: 400 });
        }
        if (error.code === 11000) {
            return NextResponse.json({ message: "Poem with this title already exists" }, { status: 400 });
        }

        return NextResponse.json({ message: "Error creating poem" }, { status: 500 });
    }
}

// PUT /poems/:id - update poem (admin only)
export const updatePoem = async (request, { params }) => {
    try {
        await connectDB();
        const poemId = params.id;
        const { title, content, poet, category } = await request.json();

        // Find existing poem
        const existingPoem = await Poem.findById(poemId);
        if (!existingPoem) {
            return NextResponse.json({ message: "Poem not found" }, { status: 404 });
        }

        // Check if poet exists (if provided)
        if (poet) {
            const poetExists = await Poet.findById(poet);
            if (!poetExists) {
                return NextResponse.json({ message: "Poet not found" }, { status: 404 });
            }
        }

        // Check if category exists (if provided)
        if (category) {
            const categoryExists = await Category.findById(category);
            if (!categoryExists) {
                return NextResponse.json({ message: "Category not found" }, { status: 404 });
            }
        }

        // Prepare update object
        const updateData = {};
        if (title) updateData.title = title;
        if (poet) updateData.poet = poet;
        if (category) updateData.category = category;

        // Handle content updates
        if (content) {
            updateData.content = {
                hindi: content.hindi || existingPoem.content.hindi,
                roman: content.roman || existingPoem.content.roman
            };
        }

        // Update poem
        const updatedPoem = await Poem.findByIdAndUpdate(
            poemId,
            updateData,
            { new: true, runValidators: true }
        ).populate('poet', 'name era').populate('category', 'name type');


        // Update poem logic snippet
        const oldCategoryId = existingPoem.category.toString();

        if (category && category !== oldCategoryId) {
            await Stat.findByIdAndUpdate('GLOBAL_STATS', {
                $inc: {
                    [`poems.byCategory.${oldCategoryId}.count`]: -1,
                    [`poems.byCategory.${category}.count`]: 1
                },
                $set: { [`poems.byCategory.${category}.name`]: categoryExists.name }
            });
        }

        return NextResponse.json({
            poem: updatedPoem,
            message: "Poem updated successfully"
        }, { status: 200 });

    } catch (error) {
        console.error("Update poem error:", error);

        if (error.name === 'CastError') {
            return NextResponse.json({ message: "Invalid poem ID" }, { status: 400 });
        }

        if (error.name === 'ValidationError') {
            return NextResponse.json({ message: error.message }, { status: 400 });
        }

        return NextResponse.json({ message: "Error updating poem" }, { status: 500 });
    }
}

// DELETE /poems/:id - delete poem (admin only)
export const deletePoem = async (request, { params }) => {
    let session;
    try {
        await connectDB();
        session = await mongoose.startSession();
        session.startTransaction();

        const poemId = params.id;

        const deletedPoem = await Poem.findByIdAndDelete(poemId).session(session);
        if (!deletedPoem) {
            await session.abortTransaction();
            session.endSession();
            return NextResponse.json({ message: "Poem not found" }, { status: 404 });
        }


        await Stat.findByIdAndUpdate(
            'GLOBAL_STATS',
            {
                $inc: {
                    "poems.total": -1,
                    [`poems.byCategory.${deletedPoem.category}.count`]: -1
                }
            },
            { session }
        );

        await session.commitTransaction();
        session.endSession();

        return NextResponse.json({
            message: "Poem deleted successfully"
        }, { status: 200 });

    } catch (error) {
        if (session) {
            await session.abortTransaction();
            session.endSession();
        }
        console.error("Delete poem error:", error);

        if (error.name === 'CastError') {
            return NextResponse.json({ message: "Invalid poem ID" }, { status: 400 });
        }

        return NextResponse.json({ message: error.message || "Internal Server Error" }, { status: 500 });
    }
}