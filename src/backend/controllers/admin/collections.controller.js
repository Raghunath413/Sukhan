import Collection from '@/backend/models/collection';
import Category from '@/backend/models/category';
import Poem from '@/backend/models/poem';
import Stat from '@/backend/models/stat';
import { NextResponse } from 'next/server';
import connectDB from '@/backend/config/db';
import mongoose from 'mongoose';


const sanitize = (str) => str?.trim().replace(/[<>]/g, "");

// POST /collections - create collection (admin only)
export const createCollection = async (request) => {
    try {
        await connectDB();
        const { name, description, category, featured, image } = await request.json();
        if (image && !/^https?:\/\/.+/.test(image)) return NextResponse.json({ message: "Invalid image URL" }, { status: 400 });

        // Validate required fields
        if (!name || !description) {
            return NextResponse.json({
                message: "Name and description are required"
            }, { status: 400 });
        }

        // Validate category if provided
        if (category) {
            const categoryExists = await Category.findById(category);
            if (!categoryExists) {
                return NextResponse.json({ message: "Category not found" }, { status: 404 });
            }
        }

        // Create collection
        const collection = await Collection.create({
            name: sanitize(name),
            description: sanitize(description),
            category: category || null,
            featured: featured || false,
            image: image || '',
            poems: [] // Start with empty poems array
        });

        await Stat.findByIdAndUpdate(
            'GLOBAL_STATS',
            { $inc: { collections: 1 } },
            { upsert: true }
        );

        // Populate the created collection
        const populatedCollection = await Collection.findById(collection._id)
            .populate('category', 'name type')
            .populate('createdBy', 'name');

        return NextResponse.json({
            collection: populatedCollection,
            message: "Collection created successfully"
        }, { status: 201 });

    } catch (error) {
        console.error("Create collection error:", error);

        if (error.name === 'ValidationError') {
            return NextResponse.json({ message: error.message }, { status: 400 });
        }
        if (error.code === 11000) {
            return NextResponse.json({ message: "Collection name must be unique" }, { status: 409 });
        }

        return NextResponse.json({ message: "Error creating collection" }, { status: 500 });
    }
}

// PUT /collections/:id - update collection (admin only)
export const updateCollection = async (request, { params }) => {
    try {
        await connectDB();
        const collectionId = params.id;
        const { name, description, category, featured, image } = await request.json();
        if (image && !/^https?:\/\/.+/.test(image)) return NextResponse.json({ message: "Invalid image URL" }, { status: 400 });

        // Find existing collection
        const existingCollection = await Collection.findById(collectionId);
        if (!existingCollection) {
            return NextResponse.json({ message: "Collection not found" }, { status: 404 });
        }

        // Validate category if provided
        if (category) {
            const categoryExists = await Category.findById(category);
            if (!categoryExists) {
                return NextResponse.json({ message: "Category not found" }, { status: 404 });
            }
        }

        // Prepare update object
        const updateData = {};
        if (name) updateData.name = sanitize(name);
        if (description) updateData.description = sanitize(description);
        if (category !== undefined) updateData.category = category;
        if (featured !== undefined) updateData.featured = featured;
        if (image !== undefined) updateData.image = image;

        // Update collection
        const updatedCollection = await Collection.findByIdAndUpdate(
            collectionId,
            updateData,
            { new: true, runValidators: true }
        )
            .populate('category', 'name type')
            .populate('createdBy', 'name');

        return NextResponse.json({
            collection: updatedCollection,
            message: "Collection updated successfully"
        }, { status: 200 });

    } catch (error) {
        console.error("Update collection error:", error);

        if (error.name === 'CastError') {
            return NextResponse.json({ message: "Invalid collection ID" }, { status: 400 });
        }
        if (error.code === 11000) {
            return NextResponse.json({ message: "Collection name must be unique" }, { status: 409 });
        }
        if (error.name === 'ValidationError') {
            return NextResponse.json({ message: error.message }, { status: 400 });
        }

        return NextResponse.json({ message: "Error updating collection" }, { status: 500 });
    }
}

// DELETE /collections/:id - delete collection (admin only)
export const deleteCollection = async (request, { params }) => {
    let session;
    try {
        await connectDB();
        session = await mongoose.startSession();
        session.startTransaction();
        const collectionId = params.id;
        // Hard delete (atomic)
        const deletedCollection = await Collection.findByIdAndDelete(collectionId).session(session);
        if (!deletedCollection) {
            await session.abortTransaction();
            session.endSession();
            return NextResponse.json({ message: "Collection not found" }, { status: 404 });
        }
        // Update stats
        await Stat.findByIdAndUpdate(
            'GLOBAL_STATS',
            { $inc: { collections: -1 } },
            { session }
        );
        session.commitTransaction();
        session.endSession();
        return NextResponse.json({
            message: "Collection deleted successfully"
        }, { status: 200 });
    } catch (error) {
        if (session) {
            await session.abortTransaction();
            session.endSession();
        }
        console.error("Delete collection error:", error);
        if (error.name === 'CastError')
            return NextResponse.json({ message: "Invalid collection ID" }, { status: 400 });
        return NextResponse.json({ message: "Error deleting collection" }, { status: 500 });
    }
};

// POST /collections/:id/poems - add poem to collection (admin only)
export const addPoemToCollection = async (request, { params }) => {
    try {
        const collectionId = params.id;
        const { poemId } = await request.json();

        if (!poemId) {
            return NextResponse.json({ message: "Poem ID is required" }, { status: 400 });
        }

        // Check collection exists
        const collection = await Collection.findById(collectionId);
        if (!collection || !collection.isActive) {
            return NextResponse.json({ message: "Collection not found" }, { status: 404 });
        }

        // Check poem exists
        const poem = await Poem.findById(poemId);
        if (!poem || !poem.isActive) {
            return NextResponse.json({ message: "Poem not found" }, { status: 404 });
        }

        // 🔥 ATOMIC UPDATE (replace push + save + second find)
        const updatedCollection = await Collection.findByIdAndUpdate(
            collectionId,
            { $addToSet: { poems: poemId } },
            { new: true }
        )
        .populate('category', 'name type')
        .populate('createdBy', 'name')
        .populate({
            path: 'poems',
            populate: [
                { path: 'poet', select: 'name era' },
                { path: 'category', select: 'name type' }
            ]
        });

        return NextResponse.json({
            collection: updatedCollection,
            message: "Poem added to collection successfully"
        }, { status: 200 });

    } catch (error) {
        console.error("Add poem to collection error:", error);

        if (error.name === 'CastError') 
            return NextResponse.json({ message: "Invalid collection or poem ID" }, { status: 400 });

        return NextResponse.json({ message: "Error adding poem to collection" }, { status: 500 });
    }
};

// DELETE /collections/:id/poems - remove poem from collection (admin only)
export const removePoemFromCollection = async (request, { params }) => {
    try {
        const collectionId = params.id;
        const { poemId } = await request.json();

        if (!poemId) {
            return NextResponse.json({ message: "Poem ID is required" }, { status: 400 });
        }

        // Check collection exists
        const collection = await Collection.findById(collectionId);
        if (!collection || !collection.isActive) {
            return NextResponse.json({ message: "Collection not found" }, { status: 404 });
        }

        // 🔥 ATOMIC REMOVE (replace filter + save + second find)
        const updatedCollection = await Collection.findByIdAndUpdate(
            collectionId,
            { $pull: { poems: poemId } },
            { new: true }
        )
        .populate('category', 'name type')
        .populate('createdBy', 'name')
        .populate({
            path: 'poems',
            populate: [
                { path: 'poet', select: 'name era' },
                { path: 'category', select: 'name type' }
            ]
        });

        return NextResponse.json({
            collection: updatedCollection,
            message: "Poem removed from collection successfully"
        }, { status: 200 });

    } catch (error) {
        console.error("Remove poem from collection error:", error);

        if (error.name === 'CastError') 
            return NextResponse.json({ message: "Invalid collection or poem ID" }, { status: 400 });

        return NextResponse.json({ message: "Error removing poem from collection" }, { status: 500 });
    }
};