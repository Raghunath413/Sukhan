import Book from '@/backend/models/book';
import { NextResponse } from 'next/server';
import connectDB from '@/backend/config/db';

/* ============================
   GET ALL BOOKS (PUBLIC)
============================ */
export const getAllBooks = async (request) => {
  try {
    await connectDB();

    const { searchParams } = new URL(request.url);
    const page = parseInt(searchParams.get('page')) || 1;
    const limit = parseInt(searchParams.get('limit')) || 10;
    const skip = (page - 1) * limit;

    const books = await Book.find({ isActive: true })
      .select('title author coverImage price category language clicks')
      .sort({ clicks: -1 })
      .skip(skip)
      .limit(limit)
      .lean();

    const total = await Book.countDocuments({ isActive: true });

    return NextResponse.json({
      books,
      pagination: {
        currentPage: page,
        totalPages: Math.ceil(total / limit),
        totalResults: total,
        hasNext: page < Math.ceil(total / limit),
        hasPrev: page > 1
      }
    }, { status: 200 });

  } catch (error) {
    console.error('Get books error:', error);
    return NextResponse.json(
      { message: 'Failed to fetch books' },
      { status: 500 }
    );
  }
};


/* ============================
   GET TRENDING BOOKS
============================ */
export const getTrendingBooks = async () => {
  try {
    await connectDB();

    const books = await Book.find({ isActive: true })
      .select('title coverImage author clicks')
      .sort({ clicks: -1 })
      .limit(10)
      .lean();

    return NextResponse.json({ books }, { status: 200 });

  } catch (error) {
    console.error('Trending books error:', error);
    return NextResponse.json(
      { message: 'Failed to fetch trending books' },
      { status: 500 }
    );
  }
};


/* ============================
   GET SINGLE BOOK
============================ */
export const getBookById = async (request, { params }) => {
  try {
    await connectDB();

    const book = await Book.findById(params.id).lean();

    if (!book || !book.isActive) {
      return NextResponse.json(
        { message: 'Book not found' },
        { status: 404 }
      );
    }

    return NextResponse.json({ book }, { status: 200 });

  } catch (error) {
    console.error('Get book error:', error);
    return NextResponse.json(
      { message: 'Invalid book ID' },
      { status: 400 }
    );
  }
};


/* ============================
   TRACK BOOK CLICK
============================ */
export const trackBookClick = async (request, { params }) => {
  try {
    await connectDB();

    const book = await Book.findByIdAndUpdate(
      params.id,
      {
        $inc: { clicks: 1 },
        lastClickedAt: new Date()
      },
      { new: true }
    );

    if (!book || !book.isActive) {
      return NextResponse.json(
        { message: 'Book not found' },
        { status: 404 }
      );
    }

    return NextResponse.json({
      redirectUrl: book.affiliateLink
    }, { status: 200 });

  } catch (error) {
    console.error('Track click error:', error);
    return NextResponse.json(
      { message: 'Click tracking failed' },
      { status: 500 }
    );
  }
};