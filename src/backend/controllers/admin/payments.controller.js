import Payment from '@/backend/models/payment';
import { refundPayment as razorpayRefund } from '@/backend/services/razorpay.service';
import { NextResponse } from 'next/server';
import connectDB from '@/backend/config/db';

// ================= GET ALL PAYMENTS =================
export const getAllPayments = async (request) => {
    try {
        await connectDB();

        const { searchParams } = new URL(request.url);
        const { status, purpose, user, from, to, page = 1, limit = 20 } =
            Object.fromEntries(searchParams);

        const pageNum = Number(page) || 1;
        const limitNum = Number(limit) || 20;

        const query = {};

        if (status) query.status = status;
        if (purpose) query.purpose = purpose;
        if (user) query.user = user;

        if (from || to) {
            query.createdAt = {};
            if (from && !isNaN(new Date(from))) {
                query.createdAt.$gte = new Date(from);
            }
            if (to && !isNaN(new Date(to))) {
                query.createdAt.$lte = new Date(to);
            }
        }

        const payments = await Payment.find(query)
            .populate('user', '_id name email')
            .sort({ createdAt: -1 })
            .skip((pageNum - 1) * limitNum)
            .limit(limitNum);

        const total = await Payment.countDocuments(query);

        return NextResponse.json({
            success: true,
            total,
            page: pageNum,
            totalPages: Math.ceil(total / limitNum),
            payments
        }, { status: 200 });

    } catch (error) {
        return NextResponse.json(
            { message: error.message || 'Failed to fetch payments' },
            { status: 500 }
        );
    }
};


// ================= GET PAYMENT BY ID =================
export const getPaymentByIdAdmin = async (request, { params }) => {
    try {
        await connectDB();

        const payment = await Payment.findById(params.id)
            .populate('user', '_id name email');

        if (!payment) {
            return NextResponse.json({ message: 'Payment not found' }, { status: 404 });
        }

        return NextResponse.json({ success: true, payment }, { status: 200 });

    } catch (error) {
        return NextResponse.json(
            { message: error.message || 'Failed to fetch payment' },
            { status: 500 }
        );
    }
};


// ================= REFUND PAYMENT =================
export const refundPayment = async (request) => {
    try {
        await connectDB();

        const { paymentId, amount } = await request.json();

        if (!paymentId) {
            return NextResponse.json({ message: 'paymentId is required' }, { status: 400 });
        }

        // prevent double refund
        const payment = await Payment.findOne({
            _id: paymentId,
            status: 'paid'
        });

        if (!payment) {
            return NextResponse.json({ message: 'Payment not refundable' }, { status: 400 });
        }

        if (!payment.paymentId) {
            return NextResponse.json({ message: 'Invalid payment record' }, { status: 400 });
        }

        if (amount && amount > payment.amount) {
            return NextResponse.json({ message: 'Invalid refund amount' }, { status: 400 });
        }

        // Razorpay refund
        const refund = await razorpayRefund({
            paymentId: payment.paymentId,
            amount
        });

        // atomic DB update
        await Payment.findByIdAndUpdate(paymentId, {
            status: 'refunded',
            meta: refund
        });

        return NextResponse.json({
            success: true,
            refund
        }, { status: 200 });

    } catch (error) {
        return NextResponse.json(
            { message: error.message || 'Refund failed' },
            { status: 500 }
        );
    }
};