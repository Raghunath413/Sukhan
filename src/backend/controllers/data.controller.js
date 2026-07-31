
import Poem from '@/backend/models/poem';
import Poet from '@/backend/models/poet';
import Category from '@/backend/models/category';
import { NextResponse } from 'next/server';
import connectDB from '@/backend/config/db';
import Book from '@/backend/models/book';
import Collection from '@/backend/models/collection';

export const getHomeData = async () => {
    try {
        await connectDB();

        // ============================
        // 1. GET VALID CATEGORIES
        // ============================

        let categories = await Category.aggregate([
            {
                $match: {
                    name: { $ne: "Other" },
                    isActive: true
                }
            },
            {
                $lookup: {
                    from: "poems",
                    localField: "_id",
                    foreignField: "category",
                    as: "poems"
                }
            },
            {
                $match: {
                    "poems.0": { $exists: true }
                }
            },
            {
                $sample: { size: 4 }
            }
        ]);

        // fallback (agar < 4 mile)
        if (categories.length < 4) {
            const extra = await Category.aggregate([
                { $match: { name: { $ne: "Other" } } },
                { $sample: { size: 4 - categories.length } }
            ]);
            categories = [...categories, ...extra];
        }

        // ============================
        // 2. GET ONE POEM PER CATEGORY
        // ============================

        const poems = await Promise.all(
            categories.map(async (cat) => {

                // try featured first
                let poem = await Poem.findOne({
                    category: cat._id,
                    isActive: true,
                    featured: true
                })
                    .populate("poet", "name")
                    .populate("category", "name");

                // fallback random
                if (!poem) {
                    const random = await Poem.aggregate([
                        {
                            $match: {
                                category: cat._id,
                                isActive: true
                            }
                        },
                        { $sample: { size: 1 } }
                    ]);

                    if (random.length) {
                        poem = await Poem.findById(random[0]._id)
                            .populate("poet", "name")
                            .populate("category", "name");
                    }
                }

                return poem;
            })
        );

        // ============================
        // 3. FORMAT POEMS
        // ============================

        const formattedPoems = poems
            .filter(Boolean)
            .map((p) => ({
                _id: p._id,
                title: p.title,
                poetId: p.poet?._id,
                poet: p.poet?.name || "Unknown",
                categoryId: p.category?._id,
                category: p.category?.name || "General",
                hindi: p.content?.hindi?.slice(0, 100) || "",
                roman: p.content?.roman?.slice(0, 100) || "",
            }));

        // ============================
        // 4. POPULAR POETS
        // ============================

        let poets = await Poet.find({
            isActive: true,
            popular: true,
            name: { $ne: "Unknown" }
        }).limit(4);

        // fallback random
        if (poets.length < 4) {
            const extra = await Poet.aggregate([
                {
                    $match: {
                        isActive: true,
                        name: { $ne: "Unknown" }
                    }
                },
                { $sample: { size: 4 - poets.length } }
            ]);

            poets = [...poets, ...extra];
        }

        const formattedPoets = poets.map((p) => ({
            _id: p._id,
            name: p.name,
            image: p.image || "",
        }));

        // ============================
        // 5. SHAYAR-E-HAFTA (ONLY SHER)
        // ============================

        // step 1: find Sher category
        const sherCategory = await Category.findOne({
            name: "Sher",
            isActive: true
        });

        let sher = null;

        if (sherCategory) {

            // step 2: try featured sher
            sher = await Poem.findOne({
                category: sherCategory._id,
                isActive: true,
                featured: true
            })
                .populate("poet", "name")
                .populate("category", "name");

            // step 3: fallback random sher
            if (!sher) {
                const random = await Poem.aggregate([
                    {
                        $match: {
                            category: sherCategory._id,
                            isActive: true
                        }
                    },
                    { $sample: { size: 1 } }
                ]);

                if (random.length) {
                    sher = await Poem.findById(random[0]._id)
                        .populate("poet", "name")
                        .populate("category", "name");
                }
            }
        }

        // step 4: final fallback (agar Sher category hi nahi hai DB me)
        if (!sher) {
            const random = await Poem.aggregate([
                { $match: { isActive: true } },
                { $sample: { size: 1 } }
            ]);

            if (random.length) {
                sher = await Poem.findById(random[0]._id)
                    .populate("poet", "name")
                    .populate("category", "name");
            }
        }

        // format
        const formattedSher = sher ? {
            _id: sher._id,
            content: sher.content?.hindi || "",
            poetId: sher.poet?._id,
            poet: sher.poet?.name || "Unknown",
            categoryId: sher.category?._id,
            category: sher.category?.name || "General",
        } : null;


        // ============================
        // 6. TOP BOOKS (BASED ON CLICKS)
        // ============================

        // step 1: top clicked books
        let books = await Book.find({
            isActive: true
        })
            .sort({ clicks: -1 })
            .limit(4);

        // fallback (agar kam mile)
        if (books.length < 4) {
            const extra = await Book.aggregate([
                { $match: { isActive: true } },
                { $sample: { size: 4 - books.length } }
            ]);

            books = [...books, ...extra].slice(0, 4);
        }

        // format
        const formattedBooks = books.map((b) => ({
            _id: b._id,
            title: b.title,
            author: b.author || "Unknown",
            coverImage: b.coverImage,
            price: b.price,
            affiliateLink: b.affiliateLink,
            language: b.language,
        }));

        // ============================
        // 6. RANDOM COLLECTIONS
        // ============================

        const collections = await Collection.aggregate([
            {
                $match: {
                    isActive: true
                }
            },
            {
                $lookup: {
                    from: "categories",
                    localField: "category",
                    foreignField: "_id",
                    as: "category"
                }
            },
            {
                $unwind: {
                    path: "$category",
                    preserveNullAndEmptyArrays: true
                }
            },
            {
                $sample: { size: 4 }
            }
        ]);

        // format
        const formattedCollections = collections.map((c) => ({
            _id: c._id,
            name: c.name,
            description: c.description || "",
            poemsCount: c.poems?.length,
            category: c.category?.name,
            image: c.image,

        }));

        // ============================
        // FINAL RESPONSE
        // ============================

        return NextResponse.json({
            sher: formattedSher,
            featuredBooks: formattedBooks,
            poetryOfCategories: formattedPoems,
            popularPoets: formattedPoets,
            collections: formattedCollections,
            message: "Home data fetched successfully",
        });

    } catch (error) {
        console.error("Home data error:", error);
        return NextResponse.json(
            { message: "Error fetching home data" },
            { status: 500 }
        );
    }
};