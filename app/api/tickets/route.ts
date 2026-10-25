import { NextResponse } from 'next/server';
import dbConnect from '@/lib/db';
import { Ticket } from '@/models/Ticket';
import { Author } from '@/models/Author';
import { analyzeAndDraftTicket } from '@/lib/ai';

// GET: Fetch tickets for a specific author
export async function GET(request: Request) {
    await dbConnect();
    try {
        const { searchParams } = new URL(request.url);
        const author_id = searchParams.get('author_id');

        if (!author_id) {
            return NextResponse.json(
                { success: false, message: 'Missing author_id parameter' },
                { status: 400 }
            );
        }

        const tickets = await Ticket.find({ author_id }).sort({ created_at: -1 });
        return NextResponse.json({ success: true, tickets });
    } catch (error: any) {
        return NextResponse.json(
            { success: false, error: error.message },
            { status: 500 }
        );
    }
}

// POST: Create a new support ticket and trigger AI analysis
export async function POST(request: Request) {
    await dbConnect();
    try {
        const { author_id, book_id, subject, description } = await request.json();

        if (!author_id || !subject || !description) {
            return NextResponse.json(
                { success: false, message: 'Missing required fields' },
                { status: 400 }
            );
        }

        // Find author to get name and email
        const author = await Author.findOne({ author_id });
        if (!author) {
            return NextResponse.json(
                { success: false, message: 'Author not found' },
                { status: 404 }
            );
        }

        // Find book title if book_id is provided
        let bookTitle = 'General / Account Level';
        if (book_id) {
            const book = author.books.find((b: any) => b.book_id === book_id);
            if (book) bookTitle = book.title;
        }

        // Call Gemini AI Engine to classify category, set priority, and draft response
        const aiResult = await analyzeAndDraftTicket(
            author.name,
            bookTitle,
            subject,
            description
        );

        // Generate a unique ticket ID
        const ticket_id = `TICK-${Date.now().toString().slice(-6)}`;

        const newTicket = await Ticket.create({
            ticket_id,
            author_id: author.author_id,
            author_email: author.email,
            book_id: book_id || null,
            subject,
            description,
            status: 'Open',
            category: aiResult.category,
            priority: aiResult.priority,
            ai_drafted_response: aiResult.ai_drafted_response,
            admin_response: '',
            internal_notes: '',
            assigned_admin: '',
            created_at: new Date(),
        });

        return NextResponse.json({ success: true, ticket: newTicket }, { status: 201 });
    } catch (error: any) {
        return NextResponse.json(
            { success: false, error: error.message },
            { status: 500 }
        );
    }
}