import { NextResponse } from 'next/server';
import dbConnect from '@/lib/db';
import { Ticket } from '@/models/Ticket';
import { Author } from '@/models/Author';
import { createTicketSchema } from '@/lib/validations';
import { classifyAndScoreTicket, generateAIDraftResponse } from '@/lib/ai';
import { z } from 'zod';

// query schema for GET requests
const adminQuerySchema = z.object({
    status: z.string().optional().default('All'),
    priority: z.string().optional().default('All'),
    category: z.string().optional().default('All'),
    sort: z.string().optional().default('oldest'),
});

// Fetch tickets with flexible query parameters
export async function GET(request: Request) {
    try {
        await dbConnect();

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

        const query: any = {};
        if (status && status !== 'All') query.status = status;
        if (priority && priority !== 'All') query.priority = priority;
        if (category && category !== 'All') query.category = category;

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

// POST: Create new tickets with Zod validation, AI classification, & author details
export async function POST(request: Request) {
    try {
        await dbConnect();
        const body = await request.json();

        const validation = createTicketSchema.safeParse(body);
        if (!validation.success) {
            return NextResponse.json(
                {
                    success: false,
                    message: 'Validation failed',
                    errors: validation.error.flatten().fieldErrors,
                },
                { status: 400 }
            );
        }

        const { author_id, book_id, subject, description } = validation.data;

        // Fetch author to get their email and name
        const author = await Author.findOne({ author_id }).lean();

        let aiAnalysis = { category: 'General Inquiry', priority: 'Medium' };
        let aiDraft = 'Our team has received your ticket and will respond shortly.';

        try {
            aiAnalysis = await classifyAndScoreTicket(subject, description);
            aiDraft = await generateAIDraftResponse(
                subject,
                description,
                aiAnalysis.category,
                author?.name
            );
        } catch (aiErr) {
            console.warn('AI processing warning:', aiErr);
        }

        const ticket_id = `TCK-${Math.floor(100000 + Math.random() * 900000)}`;

        const newTicket = await Ticket.create({
            ticket_id,
            author_id,
            author_email: author?.email || 'author@bookleaf.com',
            book_id: book_id || null,
            subject,
            description,
            category: aiAnalysis.category,
            priority: aiAnalysis.priority,
            status: 'Open',
            ai_drafted_response: aiDraft,
        });

        return NextResponse.json({ success: true, ticket: newTicket }, { status: 201 });
    } catch (error: any) {
        console.error('Ticket Creation Error:', error);
        return NextResponse.json(
            { success: false, message: error.message || 'Internal server error' },
            { status: 500 }
        );
    }
}