import { NextResponse } from 'next/server';
import dbConnect from '@/lib/db';
import { Ticket } from '@/models/Ticket';
import { updateAdminTicketSchema } from '@/lib/validations';

export async function PATCH(
    request: Request,
    { params }: { params: Promise<{ id: string }> }
) {
    await dbConnect();

    try {
        const body = await request.json();

        // 1. Validate payload with Zod
        const validation = updateAdminTicketSchema.safeParse(body);
        if (!validation.success) {
            return NextResponse.json(
                {
                    success: false,
                    message: 'Invalid update payload',
                    errors: validation.error.flatten().fieldErrors,
                },
                { status: 400 }
            );
        }

        const { id } = await params;

        // 2. Perform DB update
        const updatedTicket = await Ticket.findOneAndUpdate(
            { $or: [{ _id: id }, { ticket_id: id }] },
            { $set: validation.data },
            { returnDocument: 'after' }
        );

        if (!updatedTicket) {
            return NextResponse.json(
                { success: false, message: 'Ticket not found' },
                { status: 404 }
            );
        }

        return NextResponse.json({ success: true, ticket: updatedTicket });
    } catch (error: any) {
        return NextResponse.json({ success: false, error: error.message }, { status: 500 });
    }
}