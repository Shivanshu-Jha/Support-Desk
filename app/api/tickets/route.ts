import { NextResponse } from 'next/server';
import dbConnect from '@/lib/db';
import { Ticket } from '@/models/Ticket';
import { Author } from '@/models/Author';
import { createTicketSchema } from '@/lib/validations';
import { classifyAndScoreTicket, generateAIDraftResponse } from '@/lib/ai';

export async function POST(request: Request) {
    await dbConnect();

    try {
        const body = await request.json();

        // 1. Zod Validation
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

        const author = await Author.findOne({ author_id });

        // 2. AI Classification & Response Drafting
        const aiAnalysis = await classifyAndScoreTicket(subject, description);
        const aiDraft = await generateAIDraftResponse(
            subject,
            description,
            aiAnalysis.category,
            author?.name
        );

        const ticket_id = `TCK-${Math.floor(100000 + Math.random() * 900000)}`;

        // 3. Save Validated Data to DB
        const newTicket = await Ticket.create({
            ticket_id,
            author_id,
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
        return NextResponse.json({ success: false, error: error.message }, { status: 500 });
    }
}