import Poem from '@/backend/models/poem'
import Poet from '@/backend/models/poet';
import Stat from '@/backend/models/stat';
import Category from '@/backend/models/category';
import connectDB from '@/backend/config/db';
import { NextResponse } from 'next/server';



export const getAllPoems = async (request) => {
  try {
    await connectDB();

    const { searchParams } = new URL(request.url);

    const page = +searchParams.get("page") || 1;
    const limit = +searchParams.get("limit") || 12;
    const category = searchParams.get("category");
    const q = searchParams.get("q");
    const skip = (page - 1) * limit;
    const filter = { isActive: true };
    
    /* ===== CATEGORY FILTER ===== */
    if (category) filter.category = category;
    let poetIds = [];

    /* ===== POET NAME SEARCH ===== */
    if (q && q.trim()) {
      const search = q.trim();

      const poets = await Poet.find({
        name: { $regex: search, $options: 'i' }
      }).select('_id');

      poetIds = poets.map(p => p._id);

      filter.$or = [
        { title: { $regex: search, $options: 'i' } },
        { 'content.hindi': { $regex: search, $options: 'i' } },
        { 'content.roman': { $regex: search, $options: 'i' } },
        ...(poetIds.length ? [{ poet: { $in: poetIds } }] : [])
      ];
    }

    const poemsRaw = await Poem.find(filter)
      .populate('poet', 'name era')
      .populate('category', 'name')
      .sort({ createdAt: -1 })
      .skip(skip)
      .limit(limit);

    const poems = poemsRaw.map(p => {
      const hindiPreview = p.content?.hindi?.split("\n\n")[0];
      const romanPreview = p.content?.roman?.split("\n\n")[0];

      return {
        ...p.toObject(),
        content: {
          hindi: hindiPreview,
          roman: romanPreview
        }
      };
    });

    let total;

    if (!q || !q.trim()) {
    const stat = await Stat.findById('GLOBAL_STATS').select('poems');

    if (stat && stat.poems) {
        if (category) {
        total = stat?.poems?.byCategory?.[category]?.count;
        if (!total) {
          total = await Poem.countDocuments(filter);
        }
        } else {
        total = stat.poems?.total || 0;
        if (!total) {
          total = await Poem.countDocuments(filter);
        }
        }
    } else {
        total = await Poem.countDocuments(filter);
    }

    } else {
    total = await Poem.countDocuments(filter);
    }
    

    return NextResponse.json({
      poems,
      pagination: {
        currentPage: page,
        totalPages: Math.ceil(total / limit),
        totalPoems: total,
        hasNext: page * limit < total,
        hasPrev: page > 1
      },
      message: "Poems fetched successfully"
    });

  } catch (error) {
    return NextResponse.json({ message: error.message }, { status: 500 });
  }
};

export const getPoemById = async (request, { params }) => {
  try {
    await connectDB();
    const poem = await Poem.findById(params.id)
      .populate('poet', 'name era bio birthYear deathYear image')
      .populate('category', 'name type');
    if (!poem || !poem.isActive) {
      return NextResponse.json({ message: 'Poem not found' }, { status: 404 });
    }
    return NextResponse.json(poem);
  } catch (error) {
    return NextResponse.json({ message: error.message }, { status: 500 });
  }
};

export const getPoemsByPoet = async (request, { params }) => {
  try {
    await connectDB();
    const { searchParams } = new URL(request.url);

    const page = +searchParams.get("page") || 1;
    const limit = +searchParams.get("limit") || 12;
    const skip = (page - 1) * limit;
    const poetId = params.poetId;

    const poet = await Poet.findById(poetId);
    if (!poet) {
      return NextResponse.json({ message: 'Poet not found' }, { status: 404 });
    }

    const poemsRaw = await Poem.find({ poet: poetId, isActive: true })
      .populate('poet', 'name era bio birthYear deathYear image')
      .populate('category', 'name type')
      .sort({ createdAt: -1 });

    
    const poems = poemsRaw.map(p => {
      const hindiPreview = p.content?.hindi?.split("\n\n")[0];
      const romanPreview = p.content?.roman?.split("\n\n")[0];

      return {
        ...p.toObject(),
        content: {
          hindi: hindiPreview,
          roman: romanPreview
        }
      };
    });

    const total = await Poem.countDocuments({ poet: poetId, isActive: true });
    const totalPages = Math.ceil(total / limit);
    
    return NextResponse.json({
        poet,
        poems,
        pagination: {
            currentPage: page,
            totalPages,
            totalPoems: total,
            hasNext: page * limit < total,
            hasPrev: page > 1
        },
        message: poems.length ? 'Poems retrieved successfully' : 'No poems found for this poet'
    });
  } catch (error) {
    return NextResponse.json({ message: error.message }, { status: 500 });
  }
};

export const getPoemsByCategory = async (request, { params }) => {
  try {
    await connectDB();
    const { searchParams } = new URL(request.url);

    const page = +searchParams.get("page") || 1;
    const limit = +searchParams.get("limit") || 12;
    const skip = (page - 1) * limit;
    const categoryId = params.categoryId;

    const category = await Category.findById(categoryId);
    if (!category) {
      return NextResponse.json({ message: 'Category not found' }, { status: 404 });
    }

    const poemsRaw = await Poem.find({ category: categoryId, isActive: true })
    .populate('poet', 'name')
    .populate('category', 'name type') 
    .sort({ createdAt: -1 })
    .skip(skip)
    .limit(limit)
    .select('title content poet category audioUrl hasAudio'); 

    const poems = poemsRaw.map(p => {
      const getFirstTwoLines = (text) => {
        if (!text) return "";
        return text.split("\n").filter(line => line.trim() !== "").slice(0, 2).join("\n");
      };

      return {
        _id: p._id,
        title: p.title,
        hasAudio: p.hasAudio || false,
        audioUrl: p.audioUrl || null,
        // First two lines logic
        content: {
          hindi: getFirstTwoLines(p.content?.hindi),
          roman: getFirstTwoLines(p.content?.roman)
        },
        // Poet Information
        poet: {
          _id: p.poet?._id,
          name: p.poet?.name
        },
        // Category Information
        category: {
          _id: p.category?._id,
          name: p.category?.name
        }
      };
    });

    const stat = await Stat.findById('GLOBAL_STATS').select('poems');

    let total;
    if(stat && stat?.poems?.byCategory?.[categoryId]?.count) {
      total = stat.poems.byCategory[categoryId].count;
    } else {
      total = await Poem.countDocuments({ category: categoryId, isActive: true });
    }
    const totalPages = Math.ceil(total / limit);

    return NextResponse.json({
        category,
        poems,
        pagination:{
            currentPage: page,
            totalPages,
            totalPoems: total,
            hasNext: page * limit < total,
            hasPrev: page > 1
        },
        message: 'Poems fetched successfully!'
    });
  } catch (error) {
    return NextResponse.json({ message: error.message }, { status: 500 });
  }
}

export const getFeaturedPoems = async (request) => {
  try {
    await connectDB();
    const poemsRaw = await Poem.find({ featured: true, isActive: true })
      .populate('poet', 'name era bio birthYear deathYear image')
      .populate('category', 'name type')
    
    if(!poemsRaw || !poemsRaw.length) {
        return NextResponse.json({ message: 'No featured poems found' }, { status: 404 });
    }

    const poems = poemsRaw.map(p => {
      const hindiPreview = p.content?.hindi?.split("\n\n")[0];
      const romanPreview = p.content?.roman?.split("\n\n")[0];

      return {
        ...p.toObject(),
        content: {
          hindi: hindiPreview,
          roman: romanPreview
        }
      };
    });

    return NextResponse.json({
        poems,
        message: 'Featured poems retrieved successfully'
    });
  } catch (error) {
    return NextResponse.json({ message: error.message }, { status: 500 });
  }
};

