import { NextResponse } from 'next/server';
import dbConnect from '@/lib/db';
import { Ticket } from '@/models/Ticket';
import { Author } from '@/models/Author';
import { createTicketSchema } from '@/lib/validations';
import { classifyAndScoreTicket, generateAIDraftResponse } from '@/lib/ai';

// ✅ GET: Fetch ONLY the tickets belonging to the logged-in author
export async function GET(request: Request) {
    try {
        await dbConnect();
        const url = new URL(request.url, 'http://localhost');
        const author_id = url.searchParams.get('author_id');

        if (!author_id) {
            return NextResponse.json({ success: false, message: 'Author ID is required' }, { status: 400 });
        }

        // Fetch tickets matching this specific author, sorted by newest first
        const tickets = await Ticket.find({ author_id }).sort({ createdAt: -1 }).lean();

        return NextResponse.json({ success: true, tickets });
    } catch (error: any) {
        console.error('Fetch Author Tickets Error:', error);
        return NextResponse.json({ success: false, message: error.message || 'Internal server error' }, { status: 500 });
    }
}

// ✅ POST: Create a new ticket (with existing logic)
export async function POST(request: Request) {
    try {
        await dbConnect();
        const body = await request.json();

        const validation = createTicketSchema.safeParse(body);
        if (!validation.success) {
            return NextResponse.json(
                { success: false, message: 'Validation failed', errors: validation.error.flatten().fieldErrors },
                { status: 400 }
            );
        }

        const { author_id, book_id, subject, description } = validation.data;
        const author = await Author.findOne({ author_id }).lean();

        let aiAnalysis = { category: 'General Inquiry', priority: 'Medium' };
        let aiDraft = 'Our team has received your ticket and will respond shortly.';

        try {
            aiAnalysis = await classifyAndScoreTicket(subject, description);
            aiDraft = await generateAIDraftResponse(subject, description, aiAnalysis.category, author?.name);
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
        return NextResponse.json({ success: false, message: error.message || 'Internal server error' }, { status: 500 });
    }
}