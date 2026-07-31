import { NextResponse } from 'next/server';
import connectDB from '@/backend/config/db';
import Stat from '@/backend/models/stat';
import PoetOwnershipRequest from '@/backend/models/poetOwnershipRequest';



/* -------- DASHBOARD -------- */
export const dashboard = async () => {
  try {
    await connectDB();
    const stats = await Stat.findById('GLOBAL_STATS');

    if (!stats) {
      return NextResponse.json({
        message: 'Stats not found. Please sync stats.'
      }, { status: 404 });
    }

    const pendingOwnershipRequests = await PoetOwnershipRequest.countDocuments({status: 'pending'});

    return NextResponse.json({
      poets: stats?.poets || 0,
      poems: stats?.poems?.total || 0,
      poemsByCategory: stats?.poems?.byCategory || {},
      collections: stats?.collections || 0,
      users: stats?.users || 0,
      books: stats?.books || 0,
      poetOwners: stats?.poetOwners || 0,
      pendingOwnershipRequests: pendingOwnershipRequests || 0
    }, { status: 200 });

  } catch (error) {
    console.error('Dashboard error:', error);
    return NextResponse.json({ message: 'Error loading dashboard data' }, { status: 500 });
  }
};

export * from './books.controller';
export * from './categories.controller';
export * from './collections.controller';
export * from './payments.controller';
export * from './poems.controller';
export * from './poetOwnership.controller';
export * from './poets.controller';
export * from './stats.controller';
