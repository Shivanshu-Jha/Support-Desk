import { z } from 'zod';

// Ticket Categories matching AI and Ops definitions
export const ticketCategoryEnum = z.enum([
    'Royalty & Payments',
    'ISBN & Metadata Issues',
    'Printing & Quality',
    'Distribution & Availability',
    'Book Status & Production Updates',
    'General Inquiry',
]);

export const ticketPriorityEnum = z.enum(['Critical', 'High', 'Medium', 'Low']);
export const ticketStatusEnum = z.enum(['Open', 'In Progress', 'Resolved']);

// Schema for Author Ticket Creation
export const createTicketSchema = z.object({
    author_id: z.string().min(1, 'Author ID is required'),
    book_id: z.string().optional().nullable(),
    subject: z
        .string()
        .min(3, 'Subject must be at least 3 characters long')
        .max(150, 'Subject cannot exceed 150 characters'),
    description: z
        .string()
        .min(10, 'Description must be at least 10 characters long')
        .max(2000, 'Description is too long'),
});

// Schema for Admin Ticket Updates & Overrides
export const updateAdminTicketSchema = z.object({
    status: ticketStatusEnum.optional(),
    category: ticketCategoryEnum.optional(),
    priority: ticketPriorityEnum.optional(),
    admin_response: z.string().optional(),
    internal_notes: z.string().optional(),
    assigned_admin: z.string().optional(),
});

// Schema for Login Request
export const loginSchema = z.object({
    email: z.string().email('Invalid email address'),
    password: z.string().min(6, 'Password must be at least 6 characters long'),
});

export type CreateTicketInput = z.infer<typeof createTicketSchema>;
export type UpdateAdminTicketInput = z.infer<typeof updateAdminTicketSchema>;
export type LoginInput = z.infer<typeof loginSchema>;