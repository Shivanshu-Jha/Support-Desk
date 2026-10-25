import { Schema, model, models } from 'mongoose';

const activityLogSchema = new Schema({
    action: { type: String, required: true },
    performed_by: { type: String, required: true },
    timestamp: { type: Date, default: Date.now },
});

const ticketSchema = new Schema(
    {
        ticket_id: { type: String, required: true, unique: true },
        author_id: { type: String, required: true },
        author_email: { type: String, required: true },
        book_id: { type: String, default: null },
        subject: { type: String, required: true },
        description: { type: String, required: true },
        category: { type: String, required: true },
        priority: { type: String, required: true },
        status: { type: String, enum: ['Open', 'In Progress', 'Resolved'], default: 'Open' },
        ai_drafted_response: { type: String },
        activity_logs: [activityLogSchema],
    },
    { timestamps: true }
);

export const Ticket = models.Ticket || model('Ticket', ticketSchema);