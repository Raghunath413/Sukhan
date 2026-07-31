import Stat from '@/backend/models/stat';
import connectDB from '@/backend/config/db';
import { NextResponse } from 'next/server';

export const getStats = async (request) =>{
    try {

        await connectDB();
        const stats = await Stat.findById('GLOBAL_STATS', {users: 0});

        if(!stats) {
            const initialStats = await Stat.create({ _id: 'GLOBAL_STATS' });
            return NextResponse.json({ stats: initialStats }, {status: 200});
        }
        return NextResponse.json({ stats }, {status: 200});

    } catch(error) {
        return NextResponse.json({ error: error.message }, {status: 500});
    }
}

