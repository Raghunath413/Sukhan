import { NextResponse } from "next/server";
import connectDB from "@/backend/config/db";
import Poet from "@/backend/models/poet";
import Poem from "@/backend/models/poem";
import Category from "@/backend/models/category";
import PoetOwnershipRequest from "@/backend/models/poetOwnershipRequest";


// ================= UPDATE OWN POET =================
export const updatePoet = async (request, { params }) => {
  try {
    await connectDB();

    const userId = request.headers.get("x-user-id");
    const poetId = params.id;

    const poet = await Poet.findById(poetId);

    if (!poet) {
      return NextResponse.json({ message: "Poet not found" }, { status: 404 });
    }

    // 🔐 ownership check
    if (poet.owner?.toString() !== userId) {
      return NextResponse.json({ message: "Not allowed" }, { status: 403 });
    }

    const body = await request.json();
    const { name, bio, era, country, birthYear, deathYear, image } = body;

    if (name !== undefined) poet.name = name.trim();
    if (bio !== undefined) poet.bio = bio.trim();
    if (era !== undefined) poet.era = era;
    if (country !== undefined) poet.country = country.trim();
    if (birthYear !== undefined) poet.birthYear = birthYear;
    if (deathYear !== undefined) poet.deathYear = deathYear;
    if (image !== undefined) poet.image = image;

    await poet.save();

    return NextResponse.json({
      poet,
      message: "Poet updated successfully"
    });

  } catch (error) {
    console.error("Poet update error:", error);
    return NextResponse.json({ message: "Failed to update poet" }, { status: 500 });
  }
};


// ================= CREATE POEM =================
export const createPoem = async (request, { params }) => {
  try {
    await connectDB();

    const userId = request.headers.get("x-user-id");
    const poetId = params.id;

    const poet = await Poet.findById(poetId);

    if (!poet) {
      return NextResponse.json({ message: "Poet not found" }, { status: 404 });
    }

    if (poet.owner?.toString() !== userId) {
      return NextResponse.json({ message: "Not allowed" }, { status: 403 });
    }

    const { title, content, category } = await request.json();

    if (!title || !content || !category) {
      return NextResponse.json({
        message: "Title, content and category are required"
      }, { status: 400 });
    }

    const categoryExists = await Category.findById(category);
    if (!categoryExists) {
      return NextResponse.json({ message: "Category not found" }, { status: 404 });
    }

    const poem = await Poem.create({
      title: title.trim(),
      content: {
        hindi: content.hindi || "",
        roman: content.roman || ""
      },
      poet: poetId,
      category
    });

    return NextResponse.json({
      poem,
      message: "Poem created successfully"
    }, { status: 201 });

  } catch (error) {
    console.error("Create poem error:", error);
    return NextResponse.json({ message: "Failed to create poem" }, { status: 500 });
  }
};


// ================= UPDATE POEM =================
export const updatePoem = async (request, { params }) => {
  try {
    await connectDB();

    const userId = request.headers.get("x-user-id");
    const poemId = params.poemId;

    const poem = await Poem.findById(poemId);
    if (!poem) {
      return NextResponse.json({ message: "Poem not found" }, { status: 404 });
    }

    const poet = await Poet.findById(poem.poet);

    if (poet.owner?.toString() !== userId) {
      return NextResponse.json({ message: "Not allowed" }, { status: 403 });
    }

    const { title, content, category } = await request.json();

    if (title !== undefined) poem.title = title.trim();

    if (content) {
      poem.content = {
        hindi: content.hindi || poem.content.hindi,
        roman: content.roman || poem.content.roman
      };
    }

    if (category !== undefined) {
      const categoryExists = await Category.findById(category);
      if (!categoryExists) {
        return NextResponse.json({ message: "Category not found" }, { status: 404 });
      }
      poem.category = category;
    }

    await poem.save();

    return NextResponse.json({
      poem,
      message: "Poem updated successfully"
    });

  } catch (error) {
    console.error("Update poem error:", error);
    return NextResponse.json({ message: "Failed to update poem" }, { status: 500 });
  }
};


// ================= SUBMIT CLAIM =================
export const submitClaim = async (request) => {
  try {
    await connectDB();

    const userId = request.headers.get("x-user-id");

    const { poetId, claimantName, claimantEmail } = await request.json();

    if (!poetId || !claimantName || !claimantEmail) {
      return NextResponse.json({
        message: "All fields are required"
      }, { status: 400 });
    }

    const poet = await Poet.findById(poetId);

    if (!poet || !poet.isActive) {
      return NextResponse.json({ message: "Poet not found" }, { status: 404 });
    }

    if (poet.owner) {
      return NextResponse.json({
        message: "Poet already has an owner"
      }, { status: 400 });
    }

    const requestDoc = await PoetOwnershipRequest.create({
      poet: poetId,
      user: userId,
      claimantName,
      claimantEmail
    });

    return NextResponse.json({
      message: "Ownership claim submitted",
      request: requestDoc
    }, { status: 201 });

  } catch (err) {
    if (err.code === 11000) {
      return NextResponse.json({
        message: "Already have a pending request"
      }, { status: 409 });
    }

    return NextResponse.json({
      message: "Failed to submit claim"
    }, { status: 500 });
  }
};