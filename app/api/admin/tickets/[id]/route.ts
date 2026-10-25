import { NextResponse } from 'next/server';
import dbConnect from '@/lib/db';
import { Ticket } from '@/models/Ticket';

// GET: Fetch a single ticket by ID
export async function GET(
    request: Request,
    { params }: { params: Promise<{ id: string }> }
) {
    await dbConnect();
    try {
        const { id } = await params;
        const ticket = await Ticket.findOne({
            $or: [{ _id: id.match(/^[0-9a-fA-F]{24}$/) ? id : null }, { ticket_id: id }],
        });

        if (!ticket) {
            return NextResponse.json(
                { success: false, message: 'Ticket not found' },
                { status: 404 }
            );
        }

        return NextResponse.json({ success: true, ticket });
    } catch (error: any) {
        return NextResponse.json(
            { success: false, error: error.message },
            { status: 500 }
        );
    }
}

// PATCH: Admin update (status, internal notes, category, priority, response)
export async function PATCH(
    request: Request,
    { params }: { params: Promise<{ id: string }> }
) {
    await dbConnect();
    try {
        const { id } = await params;
        const body = await request.json();

        // Define all allowed update fields
        const allowedUpdates = {
            status: body.status,
            category: body.category,
            priority: body.priority,
            admin_response: body.admin_response,
            internal_notes: body.internal_notes,
            assigned_admin: body.assigned_admin,
        };

        // Automatically filter out any keys that were not provided (undefined)
        const updateData: any = Object.fromEntries(
            Object.entries(allowedUpdates).filter(([_, value]) => value !== undefined)
        );

        // If an admin response is provided and status wasn't explicitly overridden, default to 'Resolved'
        if (body.admin_response && !body.status) {
            updateData.status = 'Resolved';
        }

        const updatedTicket = await Ticket.findOneAndUpdate(
            {
                $or: [{ _id: id.match(/^[0-9a-fA-F]{24}$/) ? id : null }, { ticket_id: id }],
            },
            { $set: updateData },
            { new: true }
        );

        if (!updatedTicket) {
            return NextResponse.json(
                { success: false, message: 'Ticket not found' },
                { status: 404 }
            );
        }

        return NextResponse.json({ success: true, ticket: updatedTicket });
    } catch (error: any) {
        return NextResponse.json(
            { success: false, error: error.message },
            { status: 500 }
        );
    }
}