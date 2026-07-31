import Category from '@/backend/models/category';
import Poem from '@/backend/models/poem';
import connectDB from '@/backend/config/db';
import { NextResponse } from 'next/server';

/* ============================
   GET ALL CATEGORIES
============================ */
export const getAllCategories = async (request) => {
  try {
    await connectDB();

    const { searchParams } = new URL(request.url);
    const page = parseInt(searchParams.get('page')) || 1;
    const limit = parseInt(searchParams.get('limit')) || 20;
    const skip = (page - 1) * limit;

    const filter = { isActive: true };

    const categories = await Category.find(filter)
      .select('name description')
      .sort({ name: 1 })
      .skip(skip)
      .limit(limit)
      .lean();

    const total = await Category.countDocuments(filter);
    const totalPages = Math.ceil(total / limit);

    return NextResponse.json({
      categories,
      pagination: {
        currentPage: page,
        totalPages,
        totalCategories: total,
        hasNext: page < totalPages,
        hasPrev: page > 1
      }
    }, { status: 200 });

  } catch (error) {
    console.error("Get all categories error:", error);
    return NextResponse.json(
      { message: "Error fetching categories" },
      { status: 500 }
    );
  }
};


/* ============================
   GET CATEGORY BY ID
============================ */
export const getCategoryById = async (request, { params }) => {
  try {
    await connectDB();

    const category = await Category.findById(params.id).lean();

    if (!category || !category.isActive) {
      return NextResponse.json(
        { message: "Category not found" },
        { status: 404 }
      );
    }

    const poemCount = await Poem.countDocuments({
      category: category._id,
      isActive: true
    });

    return NextResponse.json({
      category: {
        ...category,
        stats: { poemCount }
      }
    }, { status: 200 });

  } catch (error) {
    console.error("Get category error:", error);

    if (error.name === 'CastError') {
      return NextResponse.json(
        { message: "Invalid category ID" },
        { status: 400 }
      );
    }

    return NextResponse.json(
      { message: "Error fetching category" },
      { status: 500 }
    );
  }
};


/* ============================
   CATEGORY STATS (NO TYPE)
============================ */
export const getCategoryStats = async () => {
  try {
    await connectDB();

    const totalCategories = await Category.countDocuments({ isActive: true });

    const poemStats = await Poem.aggregate([
      { $match: { isActive: true } },
      {
        $lookup: {
          from: 'categories',
          localField: 'category',
          foreignField: '_id',
          as: 'categoryInfo'
        }
      },
      { $unwind: '$categoryInfo' },
      {
        $group: {
          _id: '$categoryInfo._id',
          categoryName: { $first: '$categoryInfo.name' },
          poemCount: { $sum: 1 },
          totalViews: { $sum: '$views' }
        }
      }
    ]);

    const totalPoems = poemStats.reduce((acc, curr) => acc + curr.poemCount, 0);

    return NextResponse.json({
      stats: {
        totalCategories,
        totalPoems,
        byCategory: poemStats
      }
    }, { status: 200 });

  } catch (error) {
    console.error("Category stats error:", error);
    return NextResponse.json(
      { message: "Error fetching stats" },
      { status: 500 }
    );
  }
};