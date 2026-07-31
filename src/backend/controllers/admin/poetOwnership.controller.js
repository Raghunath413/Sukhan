import Poet from '@/backend/models/poet';
import PoetOwnershipRequest from '@/backend/models/poetOwnershipRequest';
import User from '@/backend/models/user';
import Stat from '@/backend/models/stat';
import { NextResponse } from 'next/server';
import connectDB from '@/backend/config/db';
import mongoose from 'mongoose';



// GET /admin/poet-owners
export const getAllPoetOwners = async (request) => {
    try {
        await connectDB();
        const { searchParams } = new URL(request.url);
        const search = searchParams.get('search');

        const query = {
            owner: { $ne: null },
            isActive: true
        };

        if (search) query.name = { $regex: search, $options: 'i' };

        const poets = await Poet.find(query)
            .populate('owner', 'name email')
            .populate('ownerVerifiedBy', 'name email')
            .sort({ ownerAssignedAt: -1 });

        return NextResponse.json({
            count: poets.length,
            poets
        }, { status: 200 });

    } catch (error) {
        console.error('Get poet owners error:', error);
        return NextResponse.json({ message: 'Failed to fetch poet owners' }, { status: 500 });
    }
};

export const getPoetOwnershipRequests = async (request) => {
    try {
        await connectDB();
        const requests = await PoetOwnershipRequest.find({ status: 'pending' })
            .populate('poet', 'name')
            .populate('user', 'name email')
            .sort({ createdAt: -1 });

        return NextResponse.json({ requests }, { status: 200 });

    } catch (error) {
        console.error('Get ownership requests error:', error);
        return NextResponse.json({ message: 'Failed to load requests' }, { status: 500 });
    }
};


export const approvePoetOwnership = async (request, { params }) => {
    let session;
    try {
        await connectDB();
        session = await mongoose.startSession();
        session.startTransaction();
        const { requestId } = params;

        const ownershipRequest = await PoetOwnershipRequest.findById(requestId).session(session);

        if (!ownershipRequest || ownershipRequest.status !== 'pending') {
            throw new Error('Invalid or already processed request');
        }

        const poet = await Poet.findById(ownershipRequest.poet).session(session);
        if (!poet) throw new Error('Poet not found');

        if (poet.owner) throw new Error('Poet already has an owner');

        const reviewerId = request.headers.get('x-user-id');

        // Update request
        ownershipRequest.status = 'approved';
        ownershipRequest.reviewedBy = reviewerId;
        ownershipRequest.reviewedAt = new Date();
        await ownershipRequest.save({ session });

        // Update poet
        poet.owner = ownershipRequest.user;
        poet.ownerAssignedAt = new Date();
        poet.ownerVerifiedBy = reviewerId;
        await poet.save({ session });

        await User.findByIdAndUpdate(
            ownershipRequest.user,
            { isPoetOwner: true, ownedPoet: poet._id },
            { session }
        );

        await Stat.findByIdAndUpdate(
            'GLOBAL_STATS',
            { $inc: { poetOwners: 1 } },
            { upsert: true, session }
        );

        await session.commitTransaction();
        session.endSession();
        return NextResponse.json({ message: 'Poet ownership approved successfully' }, { status: 200 });

    } catch (error) {
        if(session) {
            await session.abortTransaction();
            session.endSession();
        }

        console.error('Approve ownership error:', error.message);
        return NextResponse.json({ message: error.message }, { status: 400 });
    }
};


export const rejectPoetOwnership = async (request, { params }) => {
    try {
        await connectDB();
        const ownershipRequest = await PoetOwnershipRequest.findById(params.requestId);

        if (!ownershipRequest || ownershipRequest.status !== 'pending') {
            return NextResponse.json({ message: 'Request not found' }, { status: 404 });
        }

        const reviewerId = request.headers.get('x-user-id');

        ownershipRequest.status = 'rejected';
        ownershipRequest.reviewedBy = reviewerId;
        ownershipRequest.reviewedAt = new Date();
        await ownershipRequest.save();

        // await PoetOwnershipRequest.findOneAndDelete(ownershipRequest._id);

        return NextResponse.json({ message: 'Ownership request rejected' }, { status: 200 });

    } catch (error) {
        console.error('Reject ownership error:', error);
        return NextResponse.json({ message: 'Rejection failed' }, { status: 500 });
    }
};


export const revokePoetOwner = async (request, { params }) => {
    let session;
    try {
        await connectDB();
        session = await mongoose.startSession();
        session.startTransaction();
        const poet = await Poet.findById(params.poetId).session(session);

        if (!poet) 
            return NextResponse.json({ message: 'Poet not found' }, { status: 404 });

        if (!poet.owner) 
            return NextResponse.json({ message: 'Poet has no owner' }, { status: 400 });

        const previousOwner = poet.owner;

        // Poems are intentionally preserved for historical integrity
        poet.owner = null;
        poet.ownerAssignedAt = null;
        poet.ownerVerifiedBy = null;
        await poet.save({ session });

        await PoetOwnershipRequest.updateMany(
            { poet: poet._id, status: 'approved' },
            { status: 'revoked' },
            { session }
        );

        await User.findByIdAndUpdate(
            previousOwner, 
            { isPoetOwner: false, ownedPoet: null },
            { session }
        );

        await Stat.findByIdAndUpdate(
            'GLOBAL_STATS',
            { $inc: { poetOwners: -1 } },
            { session }
        );
        await session.commitTransaction();
        session.endSession();

        return NextResponse.json({ message: 'Poet owner revoked successfully' }, { status: 200 });

    } catch (error) {
        if(session) {
            await session.abortTransaction();
            session.endSession();
        }
        console.error('Revoke owner error:', error);
        return NextResponse.json({ message: 'Failed to revoke owner' }, { status: 500 });
    }
};