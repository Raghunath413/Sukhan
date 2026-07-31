import Book from '@/backend/models/book';
import Poem from '@/backend/models/poem';
import Poet from '@/backend/models/poet';
import Collection from '@/backend/models/collection';
import Category from '@/backend/models/category';
import connectDB from 'backend/config/db';
import { NextResponse } from 'next/server';


export const bookSuggestions = async (request) =>{
    try {
        await connectDB();
        const { searchParams } = new URL(request.url)
        const query = searchParams.get('q');
        if (!query || query.trim().length < 2) {
            return NextResponse.json({ suggestions: [], message: 'Success' }, { status: 200 });
        }

        const books = await Book.find({
            $or: [
                { title: { $regex: query, $options: "i" } },
                { author: { $regex: query, $options: "i" } },
                { category: { $regex: query, $options: "i" } },
                { language: { $regex: query, $options: "i" } },
            ],
        })
        .select("_id title")
        .limit(20);

        const suggestions = books.map((book) => ({
        _id: book._id,
        label: book.title,
        type: "book",
        }));

        return NextResponse.json({ suggestions, message: 'Success'}, {status: 200});

    } catch(error) {
        return NextResponse.json({ error: error.message }, {status: 500});
    }
}

export const categorySuggestions = async (request) => {
  try {
    await connectDB();

    const { searchParams } = new URL(request.url);
    const query = searchParams.get("q");

    if (!query || query.trim().length < 2) {
      return NextResponse.json({ suggestions: [], message: 'Success' }, { status: 200 });
    }

    const categories = await Category.find({
      $or: [
        { name: { $regex: query, $options: "i" } },
        { description: { $regex: query, $options: "i" } },
      ],
    })
      .select("_id name")
      .limit(20);

    const suggestions = categories.map((cat) => ({
      _id: cat._id,
      label: cat.name,
      type: "category",
    }));

    return NextResponse.json({ suggestions, message: 'Success'}, { status: 200 });

  } catch (error) {
    return NextResponse.json(
      { error: error.message },
      { status: 500 }
    );
  }
};

export const collectionSuggestions = async (request) => {
  try {
    await connectDB();

    const { searchParams } = new URL(request.url);
    const query = searchParams.get("q");

    if (!query || query.trim().length < 2) {
      return NextResponse.json({ suggestions: [], message: 'Success' }, { status: 200 });
    }

    const collections = await Collection.find({
      $or: [
        { name: { $regex: query, $options: "i" } },
        { description: { $regex: query, $options: "i" } },
      ],
    })
      .select("_id name")
      .limit(20);

    const suggestions = collections.map((col) => ({
      _id: col._id,
      label: col.name,
      type: "collection",
    }));

    return NextResponse.json({ suggestions, message: 'Success'}, { status: 200 });

  } catch (error) {
    return NextResponse.json(
      { error: error.message },
      { status: 500 }
    );
  }
};

export const poemSuggestions = async (request) =>{
    try {
        await connectDB();
        const { searchParams } = new URL(request.url)
        const query = searchParams.get('q');
        if (!query || query.trim().length < 2) {
          return NextResponse.json({ suggestions: [], message: 'Success' }, { status: 200 });
        }

        const poems = await Poem.find({
            $or: [
                { title: { $regex: query, $options: "i" } },
                { 'content.hindi': { $regex: query, $options: "i" } },
                { 'content.roman': { $regex: query, $options: "i" } },
            ],
        })
        .select("_id title")
        .limit(20);

        const suggestions = poems.map((poem) => ({
        _id: poem._id,
        label: poem.title,
        type: "poem",
        }));

        return NextResponse.json({ suggestions, message: 'Success'}, {status: 200});

    } catch(error) {
        return NextResponse.json({ error: error.message }, {status: 500});
    }
}

export const poetSuggestions = async (request) =>{
    try {
        await connectDB();
        const { searchParams } = new URL(request.url)
        const query = searchParams.get('q');
        if (!query || query.trim().length < 2) {
          return NextResponse.json({ suggestions: [], message: 'Success' }, { status: 200 });
        }

        const poets = await Poet.find({
            $or: [
                { name: { $regex: query, $options: "i" } },
                { bio: { $regex: query, $options: "i" } },
                { era: { $regex: query, $options: "i" } },
                { country: { $regex: query, $options: "i" } },
            ],
        })
        .select("_id name")
        .limit(20);

        const suggestions = poets.map((poet) => ({
          _id: poet._id,
          label: poet.name,
          type: "poet",
        }));

        return NextResponse.json({ suggestions, message: 'Success'}, {status: 200});

    } catch(error) {
        return NextResponse.json({ error: error.message }, {status: 500});
    }
}



