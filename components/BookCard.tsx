import React from 'react';

export interface Book {
    book_id?: string;
    title: string;
    isbn?: string;
    genre: string;
    publication_date?: string;
    status?: string;
    mrp?: number;
    total_copies_sold?: number;
    total_royalty_earned?: number;
    royalty_paid?: number;
    royalty_pending?: number;
}

export default function BookCard({ book }: { book: Book }) {
    return (
        <div className="p-5 rounded-xl border border-gray-200 bg-white shadow-xs space-y-4">
            <div className="flex items-start justify-between">
                <div>
                    <span className="text-xs font-mono font-bold text-gray-400">{book.isbn || 'ISBN Pending'}</span>
                    <h3 className="text-lg font-bold text-gray-900">{book.title}</h3>
                    <span className="inline-block mt-1 text-xs px-2.5 py-0.5 rounded-full font-medium bg-gray-100 text-gray-700">
                        {book.genre}
                    </span>
                </div>
                <span
                    className={`text-xs px-2.5 py-1 rounded-full font-semibold ${book.status === 'Published' ? 'bg-green-100 text-green-700' : 'bg-amber-100 text-amber-700'
                        }`}
                >
                    {book.status || 'Published'}
                </span>
            </div>

            <div className="grid grid-cols-2 gap-3 pt-2 border-t border-gray-100 text-xs">
                <div>
                    <span className="text-gray-500 block">Publication Date:</span>
                    <span className="font-semibold text-gray-800">
                        {book.publication_date ? new Date(book.publication_date).toLocaleDateString() : 'N/A'}
                    </span>
                </div>
                <div>
                    <span className="text-gray-500 block">MRP:</span>
                    <span className="font-semibold text-gray-800">₹{book.mrp || 0}</span>
                </div>
                <div>
                    <span className="text-gray-500 block">Copies Sold:</span>
                    <span className="font-semibold text-gray-800">{book.total_copies_sold || 0}</span>
                </div>
                <div>
                    <span className="text-gray-500 block">Total Royalty Earned:</span>
                    <span className="font-semibold text-gray-800">₹{book.total_royalty_earned || 0}</span>
                </div>
            </div>

            <div className="grid grid-cols-2 gap-3 pt-2 bg-gray-50 p-3 rounded-lg text-xs border border-gray-200">
                <div>
                    <span className="text-green-700 font-semibold block">Royalty Paid:</span>
                    <span className="font-bold text-green-800">₹{book.royalty_paid || 0}</span>
                </div>
                <div>
                    <span className="text-amber-700 font-semibold block">Royalty Pending:</span>
                    <span className="font-bold text-amber-800">₹{book.royalty_pending || 0}</span>
                </div>
            </div>
        </div>
    );
}