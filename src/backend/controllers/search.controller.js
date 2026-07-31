import Poet from '@/backend/models/poet';
import Poem from '@/backend/models/poem';
import Collection from '@/backend/models/collection';
import Category from '@/backend/models/category';
import Book from '@/backend/models/book';
import connectDB from '@/backend/config/db';
import { NextResponse } from 'next/server';


// ================= GLOBAL SEARCH (SUGGESTIONS) =================
export const globalSearch = async (request) => {
  try {
    await connectDB();

    const { searchParams } = new URL(request.url);
    const query = searchParams.get("q")?.trim();
    const limit = parseInt(searchParams.get("limit")) || 20;

    if (!query) {
      return NextResponse.json(
        { message: "Search query is required" },
        { status: 400 }
      );
    }

    const regex = { $regex: query, $options: "i" };

    // Parallel queries (fast)
    const [poems, poets, collections, categories, books] = await Promise.all([

      // POEMS
      Poem.find({
        isActive: true,
        $or: [
          { title: regex },
          { "content.hindi": regex },
          { "content.roman": regex }
        ]
      })
        .select("title")
        .limit(limit),

      // POETS
      Poet.find({
        isActive: true,
        $or: [
          { name: regex },
          { bio: regex }
        ]
      })
        .select("name")
        .limit(limit),

      // COLLECTIONS
      Collection.find({
        isActive: true,
        name: regex
      })
        .select("name")
        .limit(limit),

      // CATEGORIES
      Category.find({
        isActive: true,
        name: regex
      })
        .select("name")
        .limit(limit),

      // BOOKS
      Book.find({
        $or: [
          { title: regex },
          { author: regex }
        ]
      })
        .select("title")
        .limit(limit),
    ]);

    // Format suggestions (IMPORTANT)
    const suggestions = [
      ...poems.map((p) => ({
        type: "poem",
        label: p.title,
        id: p._id
      })),
      ...poets.map((p) => ({
        type: "poet",
        label: p.name,
        id: p._id
      })),
      ...collections.map((c) => ({
        type: "collection",
        label: c.name,
        id: c._id
      })),
      ...categories.map((c) => ({
        type: "category",
        label: c.name,
        id: c._id
      })),
      ...books.map((b) => ({
        type: "book",
        label: b.title,
        id: b._id
      })),
    ];

    return NextResponse.json({
      suggestions,
      message: suggestions.length
        ? "Suggestions fetched successfully"
        : "No results found"
    }, { status: 200 });

  } catch (error) {
    console.error("Global search error:", error);
    return NextResponse.json(
      { message: "Error in global search" },
      { status: 500 }
    );
  }
};


export const searchPoets = async (request) => {
  try {
    await connectDB();
    const { searchParams } = new URL(request.url);
    const query = searchParams.get('q')?.trim();
    const era = searchParams.get('era');
    const page = parseInt(searchParams.get('page')) || 1;
    const limit = parseInt(searchParams.get('limit')) || 12;
    const skip = (page - 1) * limit;

    if (!query) 
      return NextResponse.json({ message: "Search query is required" }, { status: 400 });


    const matchStage = {
      isActive: true,
      $or: [
        { name: { $regex: query, $options: 'i' } },
        { bio: { $regex: query, $options: 'i' } }
      ]
    };
    
    if (era) matchStage.era = era;

    const poets = await Poet.aggregate([
      { $match: matchStage },
      {
        $sort: {
          popularity: -1,
          name: 1
        }
      },
      { $skip: skip },
      { $limit: limit },
      {
        $project: {
            _id: 1,
            name: 1,
            image: 1
        }
      }
    ]);

    const totalResult = await Poet.aggregate([
      { $match: matchStage },
      { $count: "total" }
    ]);
    const total = totalResult[0]?.total || 0;
    const totalPages = Math.ceil(total / limit);

    return NextResponse.json({
      poets,
      pagination: {
        currentPage: page,
        totalPages,
        totalResults: total,
        hasNext: page < totalPages,
        hasPrev: page > 1
      },
      message: poets.length
        ? "Search completed successfully"
        : "No poets found"
    }, { status: 200 });

  } catch (error) {
    console.error("Search poets error:", error);
    return NextResponse.json({ message: "Error searching poets" }, { status: 500 });
  }
};

export const searchPoems = async (request) => {
  try {
    await connectDB();
    const { searchParams } = new URL(request.url);
    const query = searchParams.get('q')?.trim();
    const page = parseInt(searchParams.get('page')) || 1;
    const limit = parseInt(searchParams.get('limit')) || 10;
    const skip = (page - 1) * limit;

    if (!query) 
      return NextResponse.json({ message: "Search query is required" }, { status: 400 });

    const searchFilter = {
      isActive: true,
      $or: [
        { title: { $regex: query, $options: 'i' } },
        { 'content.hindi': { $regex: query, $options: 'i' } },
        { 'content.roman': { $regex: query, $options: 'i' } }
      ]
    };

    const poet = searchParams.get('poet');
    const category = searchParams.get('category');

    if (poet) searchFilter.poet = poet;
    if (category) searchFilter.category = category;

    const poems = await Poem.find(searchFilter)
        .select('title poet content.hindi content.roman category')
        .populate('poet', 'name')
        .populate('category', 'name')
        .sort({ createdAt: -1 })
        .skip(skip)
        .limit(limit);


    const formattedPoems = poems.map((poem) => {
        const hindiLines = poem.content?.hindi?.split('\n') || [];
        const romanLines = poem.content?.roman?.split('\n') || [];
        return {
            _id: poem._id,
            title: poem.title,
            poet: {
                id: poem.poet?._id,
                name: poem.poet?.name || 'Unknown Poet'
            },
            category: poem.category?.name || 'Uncategorized',
            preview:{
                hindi: hindiLines.slice(0,2).join('\n'),
                roman: romanLines.slice(0,2).join('\n')
            }
        };
    });

    const total = await Poem.countDocuments(searchFilter);
    const totalPages = Math.ceil(total / limit);

    return NextResponse.json({
      poems: formattedPoems,
      pagination: {
        currentPage: page,
        totalPages,
        totalResults: total,
        hasNext: page < totalPages,
        hasPrev: page > 1
      }
    }, { status: 200 });

  } catch (error) {
    console.error("Search poem error:", error);
    return NextResponse.json({ message: "Error searching poems" }, { status: 500 });
  }
};

// ================= SEARCH COLLECTIONS =================
export const searchCollections = async (request) => {
  try {
    await connectDB();

    const { searchParams } = new URL(request.url);
    const query = searchParams.get("q")?.trim();
    const page = parseInt(searchParams.get("page")) || 1;
    const limit = parseInt(searchParams.get("limit")) || 12;
    const skip = (page - 1) * limit;

    if (!query) {
      return NextResponse.json(
        { message: "Search query is required" },
        { status: 400 }
      );
    }

    const searchFilter = {
      isActive: true,
      $or: [
        { name: { $regex: query, $options: "i" } },
        { description: { $regex: query, $options: "i" } }
      ]
    };

    if (searchParams.get("category")) {
      searchFilter.category = searchParams.get("category");
    }

    if (searchParams.get("featured") === "true") {
      searchFilter.featured = true;
    }

    const collections = await Collection.find(searchFilter)
      .select("name category createdBy featured")
      .populate("category", "name")
      .populate("createdBy", "name")
      .sort({ featured: -1, createdAt: -1 })
      .skip(skip)
      .limit(limit)
      .lean();

    const total = await Collection.countDocuments(searchFilter);
    const totalPages = Math.ceil(total / limit);

    return NextResponse.json(
      {
        collections,
        pagination: {
          currentPage: page,
          totalPages,
          totalResults: total,
          hasNext: page < totalPages,
          hasPrev: page > 1
        }
      },
      { status: 200 }
    );

  } catch (error) {
    console.error("Search collections error:", error);
    return NextResponse.json(
      { message: "Error searching collections" },
      { status: 500 }
    );
  }
};



// ================= SEARCH CATEGORIES =================
export const searchCategories = async (request) => {
  try {
    await connectDB();

    const { searchParams } = new URL(request.url);
    const query = searchParams.get("q")?.trim();
    const type = searchParams.get("type");

    const page = parseInt(searchParams.get("page")) || 1;
    const limit = parseInt(searchParams.get("limit")) || 20;
    const skip = (page - 1) * limit;

    if (!query) {
      return NextResponse.json(
        { message: "Search query is required" },
        { status: 400 }
      );
    }

    const searchFilter = {
      isActive: true,
      $or: [
        { name: { $regex: query, $options: "i" } },
        { description: { $regex: query, $options: "i" } }
      ]
    };

    if (type) searchFilter.type = type;

    const categories = await Category.find(searchFilter)
      .select("name description")
      .sort({ name: 1 })
      .skip(skip)
      .limit(limit)
      .lean();

    const total = await Category.countDocuments(searchFilter);
    const totalPages = Math.ceil(total / limit);

    return NextResponse.json(
      {
        categories,
        pagination: {
          currentPage: page,
          totalPages,
          totalResults: total,
          hasNext: page < totalPages,
          hasPrev: page > 1
        }
      },
      { status: 200 }
    );

  } catch (error) {
    console.error("Search categories error:", error);
    return NextResponse.json(
      { message: "Error searching categories" },
      { status: 500 }
    );
  }
};



// ================= SEARCH BOOKS =================
export const searchBooks = async (request) => {
  try {
    await connectDB();

    const { searchParams } = new URL(request.url);
    const query = searchParams.get("q")?.trim();

    const page = parseInt(searchParams.get("page")) || 1;
    const limit = parseInt(searchParams.get("limit")) || 12;
    const skip = (page - 1) * limit;

    if (!query) {
      return NextResponse.json(
        { message: "Search query is required" },
        { status: 400 }
      );
    }

    const searchFilter = {
      $or: [
        { title: { $regex: query, $options: "i" } },
        { author: { $regex: query, $options: "i" } },
        { category: { $regex: query, $options: "i" } },
        { language: { $regex: query, $options: "i" } }
      ]
    };

    const books = await Book.find(searchFilter)
      .select("_id title author coverImage")
      .sort({ clicks: -1, createdAt: -1 })
      .skip(skip)
      .limit(limit)
      .lean();

    const total = await Book.countDocuments(searchFilter);
    const totalPages = Math.ceil(total / limit);

    return NextResponse.json(
      {
        books,
        pagination: {
          currentPage: page,
          totalPages,
          totalResults: total,
          hasNext: page < totalPages,
          hasPrev: page > 1
        }
      },
      { status: 200 }
    );

  } catch (error) {
    console.error("Search books error:", error);
    return NextResponse.json(
      { message: "Error searching books" },
      { status: 500 }
    );
  }
};


export const searchPoetsAdmin = async (request) => {
  try {
    await connectDB();
    const { searchParams } = new URL(request.url);
    const query = searchParams.get('q')?.trim();
    const limit = parseInt(searchParams.get('limit')) || 10;

    if (!query) 
      return NextResponse.json({ message: "Search query is required" }, { status: 400 });

    const poets = await Poet.aggregate([
        {
            $match: {
                isActive: true,
                name: { $regex: query, $options: 'i' }
            }
        },
        {
            $project: {
                _id: 1,
                name: 1,
            }
        },
        { $sort: { name: 1 } },
        { $limit: limit }
    ]);

    return NextResponse.json({
        poets,
        message: poets.length
            ? "Poet names search completed successfully"
            : "No poets found"
    }, { status: 200 });
    } catch (error) {
        console.error("Search poet names error:", error);
        return NextResponse.json({ message: "Error searching poet names" }, { status: 500 });
    }
};

export const searchPoemsAdmin = async (request) => {
    try{
        await connectDB();
        const { searchParams } = new URL(request.url);
        const query = searchParams.get('q').trim();
        const page = parseInt(searchParams.get("page")) || 1;
        const limit = parseInt(searchParams.get("limit")) || 15;
        const skip = (page - 1) * limit;

        if(!query) return NextResponse.json({ message: 'Search query is required' }, { status: 400 })
        
        const searchFilter = {
            isActive: true,
            $or: [
                { title: { $regex: query, $options: 'i' } },
                { 'content.hindi': { $regex: query, $options: 'i' } },
                { 'content.roman': { $regex: query, $options: 'i' } }
            ]
        };


        const poems = await Poem.find(searchFilter)
            .select('title poet')
            .populate('poet', '_id name')
            .sort({ createdAt: -1 })
            .skip(skip)
            .limit(limit)
            .lean()

        const total = await Poem.countDocuments(searchFilter);
        const totalPages = Math.ceil(total / limit);
        
        const formattedPoems = poems.map((poem) => ({
            _id: poem._id,
            title: poem.title,
            poet:{
                _id: poem.poet?._id,
                name: poem.poet?.name
            }
        }));
        return NextResponse.json({
            poems: formattedPoems,
            pagination: {
                currentPage: page,
                totalPages,
                totalResults: total,
                hasNext: page < totalPages,
                hasPrev: page > 1
            },
            message: poems.length ? 'Search Completed!' : 'No Poems fount!'
        }, { status: 200 });
    } catch(error) {
        console.error('Admin search poems error: ', error);
        return NextResponse.json(
            { message: 'Error searching Poem!' },
            { status: 500 }
        );
    }
}