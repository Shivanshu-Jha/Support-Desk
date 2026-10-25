import mongoose, { Schema } from 'mongoose';
import { ITicket } from '@/types';

const ticketSchema = new Schema<ITicket>({
    ticket_id: { type: String, required: true, unique: true },
    author_id: { type: String, required: true },
    author_email: { type: String, required: true },
    book_id: { type: String },
    subject: { type: String, required: true },
    description: { type: String, required: true },
    status: { type: String, enum: ['Open', 'In Progress', 'Resolved', 'Closed'], default: 'Open' },
    category: { type: String, default: 'General Inquiry' },
    priority: { type: String, enum: ['Critical', 'High', 'Medium', 'Low'], default: 'Medium' },
    ai_drafted_response: { type: String, default: '' },
    admin_response: { type: String, default: '' },
    internal_notes: { type: String, default: '' },
    assigned_admin: { type: String, default: '' },
    created_at: { type: Date, default: Date.now },
});

export const Ticket = mongoose.models.Ticket || mongoose.model<ITicket>('Ticket', ticketSchema);