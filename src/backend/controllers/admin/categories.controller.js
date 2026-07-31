import Category from '@/backend/models/category';
import Poem from '@/backend/models/poem';
import connectDB from '@/backend/config/db';
import { NextResponse } from 'next/server';
import mongoose from 'mongoose';



// POST /categories - create category (admin only)
export const createCategory = async (request) => {
    try {
        await connectDB();
        const { name, description } = await request.json();

        // Validate required fields
        if (!name || !type) {
            return NextResponse.json({ 
                message: "Name and type are required" 
            }, { status: 400 });
        }
       
        const trimmedName = name.trim();
        // Check if category already exists (case insensitive)
        const existingCategory = await Category.findOne({ 
            name: { $regex: new RegExp(`^${trimmedName}$`, 'i') } 
        });

        if (existingCategory) {
            return NextResponse.json({ 
                message: "Category with this name already exists" 
            }, { status: 409 });
        }

        // Create category
        const category = await Category.create({
            name: name.trim(),
            description: description?.trim() || ''
        });

        return NextResponse.json({
            category,
            message: "Category created successfully"
        }, { status: 201 });

    } catch (error) {
        console.error("Create category error:", error);
        
        if (error.name === 'ValidationError') {
            return NextResponse.json({ message: error.message }, { status: 400 });
        }
        
        return NextResponse.json({ message: "Error creating category" }, { status: 500 });
    }
}

// PUT /categories/:id - update category (admin only)
export const updateCategory = async (request) => {
    try {
        await connectDB();
        const categoryId = new URL(request.url).pathname.split('/').pop();
        const { name, description } = await request.json();

        // Find existing category
        const existingCategory = await Category.findById(categoryId);
        if (!existingCategory) {
            return NextResponse.json({ message: "Category not found" }, { status: 404 });
        }

        

        // Check for duplicate name if name is being updated
        if (name && name !== existingCategory.name) {
            const duplicateCategory = await Category.findOne({ 
                name: { $regex: new RegExp(`^${name}$`, 'i') },
                _id: { $ne: categoryId }
            });

            if (duplicateCategory) {
                return NextResponse.json({ 
                    message: "Another category with this name already exists" 
                }, { status: 409 });
            }
        }

        // Prepare update object
        const updateData = {};
        if (name) updateData.name = name.trim();
        if (description !== undefined) updateData.description = description.trim();

        // Update category
        const updatedCategory = await Category.findByIdAndUpdate(
            categoryId,
            updateData,
            { new: true, runValidators: true }
        );

        return NextResponse.json({
            category: updatedCategory,
            message: "Category updated successfully"
        }, { status: 200 });

    } catch (error) {
        console.error("Update category error:", error);
        
        if (error.name === 'CastError') {
            return NextResponse.json({ message: "Invalid category ID" }, { status: 400 });
        }
        
        if (error.name === 'ValidationError') {
            return NextResponse.json({ message: error.message }, { status: 400 });
        }
        
        return NextResponse.json({ message: "Error updating category" }, { status: 500 });
    }
}

// DELETE /categories/:id - delete category (admin only)
export const deleteCategory = async (request) => {
    let session;
    try {
        await connectDB();
        session = await mongoose.startSession();
        session.startTransaction();

        const categoryId = new URL(request.url).pathname.split('/').pop();

        const category = await Category.findById(categoryId).session(session);
        if (!category) {
            await session.abortTransaction();
            return NextResponse.json({ message: "Category not found" }, { status: 404 });
        }

        const poemCount = await Poem.countDocuments({
            category: categoryId,
            isActive: true
        }).session(session);

        if (poemCount > 0) {
            await session.abortTransaction();
            return NextResponse.json({
                message: `Cannot delete category. ${poemCount} poems exist.`
            }, { status: 400 });
        }

        // soft delete
        category.isActive = false;
        await category.save({ session });

        await session.commitTransaction();
        session.endSession();

        return NextResponse.json({
            message: "Category deleted successfully"
        });

    } catch (error) {
        await session.abortTransaction();
        session.endSession();

        console.error("Delete category error:", error);

        if (error.name === 'CastError') {
            return NextResponse.json({ message: "Invalid category ID" }, { status: 400 });
        }

        return NextResponse.json({ message: "Error deleting category" }, { status: 500 });
    }
};
