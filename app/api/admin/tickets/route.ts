import { NextResponse } from 'next/server';
import dbConnect from '@/lib/db';
import { Ticket } from '@/models/Ticket';
import { z } from 'zod';

// Lenient query schema with safe defaults to prevent any 400 Bad Request errors
const adminQuerySchema = z.object({
  status: z.string().optional().default('All'),
  priority: z.string().optional().default('All'),
  category: z.string().optional().default('All'),
  sort: z.string().optional().default('oldest'),
});

export async function GET(request: Request) {
  try {
    await dbConnect();

    // Safely parse URL and search parameters
    const url = new URL(request.url, 'http://localhost');
    const rawParams = {
      status: url.searchParams.get('status') || 'All',
      priority: url.searchParams.get('priority') || 'All',
      category: url.searchParams.get('category') || 'All',
      sort: url.searchParams.get('sort') || 'oldest',
    };

    const validation = adminQuerySchema.safeParse(rawParams);
    const { status, priority, category, sort } = validation.success 
      ? validation.data 
      : { status: 'All', priority: 'All', category: 'All', sort: 'oldest' };

    // Build dynamic MongoDB query
    const query: any = {};
    if (status && status !== 'All') query.status = status;
    if (priority && priority !== 'All') query.priority = priority;
    if (category && category !== 'All') query.category = category;

    // Sort order: oldest first = 1, newest first = -1
    const sortOrder = sort === 'newest' ? -1 : 1;

    const tickets = await Ticket.find(query).sort({ createdAt: sortOrder }).lean();

    return NextResponse.json({ success: true, tickets });
  } catch (error: any) {
    console.error('Admin Tickets Fetch Error:', error);
    return NextResponse.json(
      { success: false, message: error.message || 'Internal server error' },
      { status: 500 }
    );
  }
}