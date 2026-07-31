import Book from '@/backend/models/book';
import Stat from '@/backend/models/stat';
import Poet from '@/backend/models/poet';
import { NextResponse } from 'next/server';
import connectDB from '@/backend/config/db';

// ================= CREATE BOOK =================
export const createBook = async (request) => {
  try {
    await connectDB();

    const { title, author, coverImage, affiliateLink, price, category, language } = await request.json();

    // Required validation
    if (!title || !coverImage || !affiliateLink) {
      return NextResponse.json({ message: 'Title, image and affiliate link are required' }, { status: 400 });
    }

    const trimmedTitle = title.trim();

    // Duplicate check
    const existingBook = await Book.findOne({ title: trimmedTitle });
    if (existingBook) {
      return NextResponse.json({ message: 'Book with this title already exists' }, { status: 409 });
    }

    // URL validation
    const urlRegex = /^https?:\/\/.+/;
    if (!urlRegex.test(coverImage) || !urlRegex.test(affiliateLink)) {
      return NextResponse.json({ message: 'Invalid URL format' }, { status: 400 });
    }

    // Author (Poet) validation
    if (author) {
      const poetExists = await Poet.findById(author);
      if (!poetExists) {
        return NextResponse.json({ message: 'Author (Poet) not found' }, { status: 404 });
      }
    }

    const book = await Book.create({
      title: trimmedTitle,
      author: author || null,
      coverImage: coverImage.trim(),
      affiliateLink: affiliateLink.trim(),
      price: price ? Number(price) : null,
      category: category || null,
      language: language || 'Hindi'
    });

    await Stat.findByIdAndUpdate(
      'GLOBAL_STATS',
      { $inc: { books: 1 } },
      { upsert: true }
    );

    return NextResponse.json({
      message: 'Book added successfully',
      book
    }, { status: 201 });

  } catch (error) {
    console.error('Create book error:', error);
    return NextResponse.json({ message: 'Failed to create book' }, { status: 500 });
  }
};


// ================= UPDATE BOOK =================
export const updateBook = async (request, { params }) => {
  try {
    await connectDB();

    const body = await request.json();

    // Prevent empty title
    if (body.title && !body.title.trim()) {
      return NextResponse.json({ message: 'Title cannot be empty' }, { status: 400 });
    }

    // Author validation
    if (body.author) {
      const poetExists = await Poet.findById(body.author);
      if (!poetExists) {
        return NextResponse.json({ message: 'Author (Poet) not found' }, { status: 404 });
      }
    }

    // Whitelist fields
    const updateData = {
      ...(body.title && { title: body.title.trim() }),
      ...(body.author && { author: body.author }),
      ...(body.coverImage && { coverImage: body.coverImage.trim() }),
      ...(body.affiliateLink && { affiliateLink: body.affiliateLink.trim() }),
      ...(body.price !== undefined && { price: Number(body.price) }),
      ...(body.category && { category: body.category }),
      ...(body.language && { language: body.language })
    };

    const book = await Book.findByIdAndUpdate(
      params.id,
      updateData,
      { new: true }
    );

    if (!book) {
      return NextResponse.json({ message: 'Book not found' }, { status: 404 });
    }

    return NextResponse.json({
      message: 'Book updated successfully',
      book
    });

  } catch (error) {
    console.error('Update book error:', error);
    return NextResponse.json({ message: 'Failed to update book' }, { status: 500 });
  }
};


// ================= DELETE BOOK =================
export const deleteBook = async (request, { params }) => {
  try {
    await connectDB();

    const book = await Book.findByIdAndDelete(params.id);

    if (!book) {
      return NextResponse.json({ message: 'Book not found' }, { status: 404 });
    }

    await Stat.findByIdAndUpdate(
      'GLOBAL_STATS',
      { $inc: { books: -1 } }
    );

    return NextResponse.json({
      message: 'Book removed successfully'
    }, { status: 200 });

  } catch (error) {
    console.error('Delete book error:', error);

    if (error.name === 'CastError') {
      return NextResponse.json({ message: 'Invalid book ID' }, { status: 400 });
    }

    return NextResponse.json({ message: 'Failed to delete book' }, { status: 500 });
  }
};