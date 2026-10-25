import { NextResponse } from 'next/server';
import dbConnect from '@/lib/db';
import { Ticket } from '@/models/Ticket';

// GET: Fetch all tickets with optional query filters (status, priority, category)
export async function GET(request: Request) {
    await dbConnect();
    try {
        const { searchParams } = new URL(request.url);
        const status = searchParams.get('status');
        const priority = searchParams.get('priority');
        const category = searchParams.get('category');

        let query: any = {};

        if (status && status !== 'All') query.status = status;
        if (priority && priority !== 'All') query.priority = priority;
        if (category && category !== 'All') query.category = category;

        const tickets = await Ticket.find(query).sort({ created_at: -1 });
        return NextResponse.json({ success: true, count: tickets.length, tickets });
    } catch (error: any) {
        return NextResponse.json(
            { success: false, error: error.message },
            { status: 500 }
        );
    }
}