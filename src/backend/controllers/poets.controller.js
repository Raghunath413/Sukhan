import Poet from '@/backend/models/poet';
import Poem from '@/backend/models/poem';
import connectDB from '@/backend/config/db';
import Stat from '@/backend/models/stat';
import PoetOwnershipRequest from '@/backend/models/poetOwnershipRequest';
import { NextResponse } from 'next/server';
import optionalAuthMiddleware from '../middlewares/optionalAuth.middleware';

// GET ALL POETS
export const getAllPoets = async (request) => {
  try {
    await connectDB();

    const { searchParams } = new URL(request.url);

    const page = +searchParams.get("page") || 1;
    const limit = +searchParams.get("limit") || 12;
    const era = searchParams.get("era");
    const search = searchParams.get("search");

    const skip = (page - 1) * limit;

    const filter = { isActive: true };

    if (era) filter.era = era;
    if (search) {
      filter.name = { $regex: search, $options: 'i' };
    }

    const poets = await Poet.find(filter)
      .sort({ popularity: -1, _id: 1 })
      .skip(skip)
      .limit(limit)
      .select('-isActive');

    let total;

    if (!search) {
      const stat = await Stat.findById('GLOBAL_STATS').select('poets').lean();

      if (stat && stat.poets) {
        total = stat.poets || 0;
      } else {
        total = await Poet.countDocuments(filter);
      }
    } else {
      total = await Poet.countDocuments(filter);
    }

    return NextResponse.json({
      poets,
      pagination: {
        currentPage: page,
        totalPages: Math.ceil(total / limit),
        totalPoets: total,
        hasNext: page * limit < total,
        hasPrev: page > 1
      },
      message: "Poets fetched successfully"
    });

  } catch (error) {
    return NextResponse.json({ message: error.message }, { status: 500 });
  }
};

// GET POET BY ID
export const getPoetById = async (request, { params }) => {
  try {
    await connectDB();

    const poet = await Poet.findById(params.id);

    if (!poet || !poet.isActive) {
      return NextResponse.json({ message: "Poet not found" }, { status: 404 });
    }

    const poemCount = await Poem.countDocuments({
      poet: poet._id,
      isActive: true
    });

    let hasPendingClaim = false;
    const user = await optionalAuthMiddleware(request);

    if (user) {
        const existing = await PoetOwnershipRequest.findOne({
            poet: poet._id,
            user: user._id,
            status: "pending"
        });

        hasPendingClaim = !!existing;
    }

    return NextResponse.json({
      poet: {
        ...poet.toObject(),
        stats: {
          poemCount
        },
        hasPendingClaim
      },
      message: "Poet fetched successfully"
    });

  } catch (error) {
    return NextResponse.json({ message: error.message }, { status: 500 });
  }
};

// GET POETS BY ERA
export const getPoetsByEra = async (request, { params }) => {
  try {
    await connectDB();

    const { searchParams } = new URL(request.url);
    const page = +searchParams.get("page") || 1;
    const limit = +searchParams.get("limit") || 12;
    const skip = (page - 1) * limit;

    const { era } = params;

    const validEras = ['Classical', 'Modern', 'Contemporary', 'Other'];

    if (!validEras.includes(era)) {
      return NextResponse.json({
        message: "Invalid era. Must be: Classical, Modern, or Contemporary"
      }, { status: 400 });
    }

    const poets = await Poet.find({ era, isActive: true })
      .sort({ popularity: -1, _id: 1 })
      .skip(skip)
      .limit(limit)
      .select('-isActive');

    const total = await Poet.countDocuments({ era, isActive: true });

    return NextResponse.json({
      era,
      poets,
      pagination: {
        currentPage: page,
        totalPages: Math.ceil(total / limit),
        totalPoets: total,
        hasNext: page * limit < total,
        hasPrev: page > 1
      },
      message: "Poets fetched successfully"
    });

  } catch (error) {
    return NextResponse.json({ message: error.message }, { status: 500 });
  }
};

// POPULAR POETS
export const getPopularPoets = async (request) => {
  try {
    await connectDB();

    const { searchParams } = new URL(request.url);

    const page = +searchParams.get("page") || 1;
    const limit = +searchParams.get("limit") || 10;
    const skip = (page - 1) * limit;

    const poets = await Poet.find({ isActive: true })
      .sort({ popularity: -1, _id: 1 })
      .skip(skip)
      .limit(limit)
      .select('-isActive');

    const total = await Poet.countDocuments({ isActive: true });

    if (!poets.length) {
      return NextResponse.json({ message: "No popular poets found" }, { status: 404 });
    }

    return NextResponse.json({
        poets,
        pagination: {
            currentPage: page,
            totalPages: Math.ceil(total / limit),
            totalPoets: total,
            hasNext: page * limit < total,
            hasPrev: page > 1
        },
      message: "Popular poets fetched successfully"
    });

  } catch (error) {
    return NextResponse.json({ message: error.message }, { status: 500 });
  }
};
