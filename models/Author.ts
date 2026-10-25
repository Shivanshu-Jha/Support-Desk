import mongoose, { Schema } from 'mongoose';
import { IAuthor, IBook } from '@/types';

const bookSchema = new Schema<IBook>({
    book_id: { type: String, required: true, unique: true },
    title: { type: String, required: true },
    isbn: { type: String },
    genre: { type: String },
    publication_date: { type: String, default: null },
    status: { type: String, required: true },
    mrp: { type: Number, default: null },
    author_royalty_per_copy: { type: Number, default: null },
    total_copies_sold: { type: Number, default: 0 },
    total_royalty_earned: { type: Number, default: 0 },
    royalty_paid: { type: Number, default: 0 },
    royalty_pending: { type: Number, default: 0 },
    last_royalty_payout_date: { type: String, default: null },
    print_partner: { type: String, default: null },
    available_on: [String],
});

const authorSchema = new Schema<IAuthor>({
    author_id: { type: String, required: true, unique: true },
    name: { type: String, required: true },
    email: { type: String, required: true, unique: true },
    password: { type: String, required: true },
    phone: { type: String },
    city: { type: String },
    joined_date: { type: String },
    books: [bookSchema],
});

export const Author = mongoose.models.Author || mongoose.model<IAuthor>('Author', authorSchema);