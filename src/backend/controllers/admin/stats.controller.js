import Stat from '@/backend/models/stat';
import Poem from '@/backend/models/poem';
import Poet from '@/backend/models/poet';
import Collection from '@/backend/models/collection';
import User from '@/backend/models/user';
import Book from '@/backend/models/book';
import Payment from '@/backend/models/payment';
import { NextResponse } from 'next/server';
import connectDB from '@/backend/config/db';


// reset stats
export const resetStats = async (request) => {
  try {
    await connectDB();
    const stats = await Stat.findByIdAndUpdate(
      'GLOBAL_STATS',
      {
        poets: 0,
        collections: 0,
        users: 0,
        books: 0,
        poetOwners: 0,
        poems: {
          total: 0,
          byCategory: new Map
        }
      },
      { upsert: true, new: true }
    );

    return NextResponse.json({
      stats,
      message: 'Stats reset successfully'
    }, { status: 200 });

  } catch (error) {
    console.error('Reset stats error:', error);
    return NextResponse.json({ message: 'Error resetting stats' }, { status: 500 });
  }
};

// sync stats
export const syncStats = async (request) => {
  try {
    await connectDB();
    const [poets, collections, users, books, poetOwners] = await Promise.all([
      Poet.countDocuments(),
      Collection.countDocuments({isActive: true}),
      User.countDocuments({isActive: true}),
      Book.countDocuments({isActive: true}),
      User.countDocuments({isPoetOwner: true})
    ]);

    const totalPoems = await Poem.countDocuments({isActive: true});
    const poemsByCategoryAgg = await Poem.aggregate([
        { $match: { isActive: true } },
        { $group: { _id: '$category', count: { $sum: 1 } } },
        { $lookup: {
            from: 'categories',
            localField: '_id',
            foreignField: '_id',
            as: 'categoryInfo'
          }
        },
        { 
            $unwind:{
                path: '$categoryInfo',
                preserveNullAndEmptyArrays: true 
            }
        },
        {
            $match: {
                'categoryInfo.name': { $exists: true}
            }
        },
        { $project: {
            _id: 0,
            categoryId: '$categoryInfo._id',
            categoryName: '$categoryInfo.name',
            count: 1
          }
        }
    ]);

    const byCategory = new Map();
    poemsByCategoryAgg.forEach(item => {
      byCategory.set(String(item.categoryId),{
        name: item.categoryName,
        count: item.count
      })
    });

    const statsData = {
        poets,
        collections,
        books,
        users,
        poetOwners,
        poems: {
            total: totalPoems,
            byCategory
        }
    };

    const stats = await Stat.findByIdAndUpdate(
      'GLOBAL_STATS',
      statsData,
      { upsert: true, new: true }
    );

    return NextResponse.json({
      stats,
      message: 'Stats synced successfully!'
    }, { status: 200 });

  } catch (error) {
    console.error('Sync stats error:', error);
    return NextResponse.json({ message: 'Error syncing stats' }, { status: 500 });
  }
};

// payment stats
export const getPaymentStats = async (request) => {
  try {
    await connectDB();

    const { searchParams } = new URL(request.url);

    const from = searchParams.get("from");
    const to = searchParams.get("to");
    const purpose = searchParams.get("purpose");

    const match = {};

    if (purpose) {
      match.purpose = purpose;
    }

    if (from || to) {
      match.createdAt = {};
      if (from) match.createdAt.$gte = new Date(from);
      if (to) match.createdAt.$lte = new Date(to);
    }

    const stats = await Payment.aggregate([
      ...(Object.keys(match).length ? [{ $match: match }] : []),
      {
        $group: {
          _id: null,
          totalPayments: { $sum: 1 },
          totalAmount: { $sum: '$amount' },
          paidAmount: {
            $sum: {
              $cond: [{ $eq: ['$status', 'paid'] }, '$amount', 0]
            }
          },
          refundedAmount: {
            $sum: {
              $cond: [{ $eq: ['$status', 'refunded'] }, '$amount', 0]
            }
          },
          paidCount: {
            $sum: {
              $cond: [{ $eq: ['$status', 'paid'] }, 1, 0]
            }
          },
          failedCount: {
            $sum: {
              $cond: [{ $eq: ['$status', 'failed'] }, 1, 0]
            }
          },
          refundedCount: {
            $sum: {
              $cond: [{ $eq: ['$status', 'refunded'] }, 1, 0]
            }
          }
        }
      }
    ]);

    const result = stats[0] || {
      totalPayments: 0,
      totalAmount: 0,
      paidAmount: 0,
      refundedAmount: 0,
      paidCount: 0,
      failedCount: 0,
      refundedCount: 0
    };

    return NextResponse.json({
      success: true,
      stats: result
    }, { status: 200 });

  } catch (error) {
    console.error('Payment stats error:', error);
    return NextResponse.json({ message: 'Failed to load payment stats' }, { status: 500 });
  }
};


