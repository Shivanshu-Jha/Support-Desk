import { Document } from 'mongoose'

export interface IBook {
    book_id: string;
    title: string;
    isbn?: string;
    genre?: string;
    publication_date?: string | null;
    status: string;
    mrp?: number | null;
    author_royalty_per_copy?: number | null;
    total_copies_sold: number;
    total_royalty_earned: number;
    royalty_paid: number;
    royalty_pending: number;
    last_royalty_payout_date?: string | null;
    print_partner?: string | null;
    available_on: string[];
}

export interface IAuthor extends Document {
    author_id: string;
    name: string;
    email: string;
    password: string;
    phone?: string;
    city?: string;
    joined_date?: string;
    books: IBook[];
}

export type TicketStatus = 'Open' | 'In Progress' | 'Resolved' | 'Closed';
export type TicketPriority = 'Critical' | 'High' | 'Medium' | 'Low';

export interface ITicket extends Document {
    ticket_id: string;
    author_id: string;
    author_email: string;
    book_id?: string;
    subject: string;
    description: string;
    status: TicketStatus;
    category: string;
    priority: TicketPriority;
    ai_drafted_response?: string;
    admin_response?: string;
    internal_notes?: string;
    assigned_admin?: string;
    created_at: Date;
}