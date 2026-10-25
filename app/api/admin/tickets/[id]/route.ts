import { NextResponse } from 'next/server';
import dbConnect from '@/lib/db';
import { Ticket } from '@/models/Ticket';

export async function PATCH(
    request: Request,
    { params }: { params: Promise<{ id: string }> }
) {
    try {
        await dbConnect();
        const { status, priority, adminName } = await request.json();
        const { id } = await params;

        const ticket = await Ticket.findById(id);
        if (!ticket) {
            return NextResponse.json({ success: false, message: 'Ticket not found' }, { status: 404 });
        }

        const logsToPush = [];
        if (status && status !== ticket.status) {
            logsToPush.push({
                action: `Status changed from ${ticket.status} to ${status}`,
                performed_by: adminName || 'Admin Staff',
            });
            ticket.status = status;
        }

        if (priority && priority !== ticket.priority) {
            logsToPush.push({
                action: `Priority changed from ${ticket.priority} to ${priority}`,
                performed_by: adminName || 'Admin Staff',
            });
            ticket.priority = priority;
        }

        if (logsToPush.length > 0) {
            ticket.activity_logs.push(...logsToPush);
            await ticket.save();
        }

        return NextResponse.json({ success: true, ticket });
    } catch (error: any) {
        console.error('Ticket Update Error:', error);
        return NextResponse.json({ success: false, message: error.message }, { status: 500 });
    }
}