'use client';

import { useState, useEffect } from 'react';
import { useRouter } from 'next/navigation';
import React from 'react';

export default function AuthorDashboard() {
    const router = useRouter();
    const [user, setUser] = useState<any>(null);
    const [tickets, setTickets] = useState<any[]>([]);
    const [loading, setLoading] = useState(true);
    const [activeTab, setActiveTab] = useState<'support' | 'books'>('support');

    // New Ticket Form State
    const [subject, setSubject] = useState('');
    const [description, setDescription] = useState('');
    const [selectedBookId, setSelectedBookId] = useState('');
    const [selectedFile, setSelectedFile] = useState<File | null>(null);
    const [submitting, setSubmitting] = useState(false);
    const [formError, setFormError] = useState('');
    const [formSuccess, setFormSuccess] = useState('');

    useEffect(() => {
        async function loadDashboardData() {
            try {
                const sessionRes = await fetch('/api/auth/session');

                // Check if response is OK and has content
                if (!sessionRes.ok) {
                    router.push('/login');
                    return;
                }

                const sessionData = await sessionRes.json();

                if (!sessionData.success) {
                    router.push('/login');
                    return;
                }

                if (sessionData.user.role === 'admin') {
                    router.push('/admin');
                    return;
                }

                setUser(sessionData.user);

                // Fetch author tickets
                const ticketsRes = await fetch(`/api/tickets?author_id=${sessionData.user.author_id}`);
                if (ticketsRes.ok) {
                    const ticketsData = await ticketsRes.json();
                    if (ticketsData.success) {
                        setTickets(ticketsData.tickets || []);
                    }
                }
            } catch (err) {
                console.error('Failed to load dashboard', err);
            } finally {
                setLoading(false);
            }
        }

        loadDashboardData();
    }, [router]);

    const handleCreateTicket = async (e: React.FormEvent) => {
        e.preventDefault();
        setFormError('');
        setFormSuccess('');
        setSubmitting(true);

        try {
            const res = await fetch('/api/tickets', {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({
                    author_id: user.author_id,
                    book_id: selectedBookId || null,
                    subject,
                    description,
                }),
            });

            const data = await res.json();
            if (!res.ok) throw new Error(data.message || 'Failed to submit ticket');

            setFormSuccess('Ticket submitted successfully! AI has auto-classified and drafted a response.');

            if (data.ticket) {
                setTickets((prevTickets) => [data.ticket, ...prevTickets]);
            } else {
                const ticketsRes = await fetch(`/api/tickets?author_id=${user.author_id}`);
                const ticketsData = await ticketsRes.json();
                if (ticketsData.success) setTickets(ticketsData.tickets || []);
            }

            setSubject('');
            setDescription('');
            setSelectedBookId('');
            setSelectedFile(null);
        } catch (err: any) {
            setFormError(err.message);
        } finally {
            setSubmitting(false);
        }
    };

    const handleLogout = async () => {
        document.cookie = 'bookleaf_session=; Max-Age=0; path=/;';
        router.push('/login');
    };

    if (loading) {
        return (
            <div className="min-h-screen flex items-center justify-center text-gray-700" style={{ backgroundColor: 'rgb(242, 237, 235)' }}>
                <p className="text-lg font-medium animate-pulse">Loading BookLeaf Author Portal...</p>
            </div>
        );
    }

    return (
        <div className="min-h-screen text-gray-900 pb-12" style={{ backgroundColor: 'rgb(242, 237, 235)' }}>
            {/* Top Navbar */}
            <header className="bg-white shadow-sm border-b border-gray-200">
                <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 h-16 flex items-center justify-between">
                    <div className="flex items-center space-x-3">
                        <span className="text-xl font-bold tracking-tight text-gray-900">BookLeaf Publishing</span>
                        <span className="text-xs px-2.5 py-1 rounded-full font-medium text-white" style={{ backgroundColor: 'rgb(238, 152, 162)' }}>
                            Author Portal
                        </span>
                    </div>
                    <div className="flex items-center space-x-6">
                        <nav className="hidden md:flex space-x-2">
                            <button
                                onClick={() => setActiveTab('support')}
                                className={`px-3 py-1.5 rounded-md text-sm font-medium transition ${activeTab === 'support' ? 'bg-gray-100 text-gray-900' : 'text-gray-600 hover:text-gray-900'
                                    }`}
                            >
                                Support Tickets
                            </button>
                            <button
                                onClick={() => setActiveTab('books')}
                                className={`px-3 py-1.5 rounded-md text-sm font-medium transition ${activeTab === 'books' ? 'bg-gray-100 text-gray-900' : 'text-gray-600 hover:text-gray-900'
                                    }`}
                            >
                                My Books & Royalties
                            </button>
                        </nav>
                        <span className="text-sm font-medium text-gray-600 border-l pl-4">Welcome, {user?.name}</span>
                        <button
                            onClick={handleLogout}
                            className="text-sm bg-gray-100 hover:bg-gray-200 text-gray-700 px-3 py-1.5 rounded-md transition"
                        >
                            Sign Out
                        </button>
                    </div>
                </div>
            </header>

            {/* Main Container */}
            <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 mt-8">

                {/* Mobile Tab Switcher */}
                <div className="flex md:hidden mb-6 bg-white p-1 rounded-lg border border-gray-200">
                    <button
                        onClick={() => setActiveTab('support')}
                        className={`flex-1 py-2 text-xs font-semibold rounded-md ${activeTab === 'support' ? 'bg-gray-100 text-gray-900' : 'text-gray-600'}`}
                    >
                        Support Tickets
                    </button>
                    <button
                        onClick={() => setActiveTab('books')}
                        className={`flex-1 py-2 text-xs font-semibold rounded-md ${activeTab === 'books' ? 'bg-gray-100 text-gray-900' : 'text-gray-600'}`}
                    >
                        My Books & Royalties
                    </button>
                </div>

                {activeTab === 'support' ? (
                    <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
                        {/* Left Column: Submit Ticket Form */}
                        <div className="lg:col-span-1 bg-white p-6 rounded-xl shadow-sm border border-gray-200">
                            <h2 className="text-lg font-bold text-gray-900 mb-4 flex items-center gap-2">
                                <span>💬</span> Submit Support Query
                            </h2>

                            {formError && (
                                <div className="mb-4 bg-red-50 border-l-4 border-red-400 p-3 text-xs text-red-700">
                                    {formError}
                                </div>
                            )}
                            {formSuccess && (
                                <div className="mb-4 p-3 text-xs text-green-700 bg-green-50 border-l-4 border-green-400 rounded">
                                    {formSuccess}
                                </div>
                            )}

                            <form onSubmit={handleCreateTicket} className="space-y-4">
                                <div>
                                    <label className="block text-xs font-semibold uppercase text-gray-500 mb-1">
                                        Select Book / Context
                                    </label>
                                    <select
                                        value={selectedBookId}
                                        onChange={(e) => setSelectedBookId(e.target.value)}
                                        className="w-full px-3 py-2 text-sm border border-gray-300 rounded-md focus:outline-none focus:ring-2"
                                    >
                                        <option value="">General / Account Level</option>
                                        {user?.books?.map((b: any) => (
                                            <option key={b.book_id} value={b.book_id}>
                                                {b.title} ({b.genre})
                                            </option>
                                        ))}
                                    </select>
                                </div>

                                <div>
                                    <label className="block text-xs font-semibold uppercase text-gray-500 mb-1">
                                        Subject Line
                                    </label>
                                    <input
                                        type="text"
                                        required
                                        value={subject}
                                        onChange={(e) => setSubject(e.target.value)}
                                        placeholder="e.g. Royalty payout status query"
                                        className="w-full px-3 py-2 text-sm border border-gray-300 rounded-md focus:outline-none focus:ring-2"
                                    />
                                </div>

                                <div>
                                    <label className="block text-xs font-semibold uppercase text-gray-500 mb-1">
                                        Detailed Description
                                    </label>
                                    <textarea
                                        required
                                        rows={5}
                                        value={description}
                                        onChange={(e) => setDescription(e.target.value)}
                                        placeholder="Provide a detailed description of your query, including relevant dates, order numbers, or ISBNs..."
                                        className="w-full px-3 py-2 text-sm border border-gray-300 rounded-md focus:outline-none focus:ring-2"
                                    />
                                </div>

                                {/* Optional File Attachment UI */}
                                <div>
                                    <label className="block text-xs font-semibold uppercase text-gray-500 mb-1">
                                        Attachment (Optional)
                                    </label>
                                    <div className="flex items-center justify-center w-full">
                                        <label className="flex flex-col items-center justify-center w-full h-24 border-2 border-dashed border-gray-300 rounded-lg cursor-pointer bg-gray-50 hover:bg-gray-100 transition">
                                            <div className="flex flex-col items-center justify-center pt-2 pb-2">
                                                <svg className="w-6 h-6 mb-1 text-gray-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M7 16a4 4 0 01-.88-7.903A5 5 0 1115.9 6L16 6a5 5 0 011 9.9M15 13l-3-3m0 0l-3 3m3-3v12" />
                                                </svg>
                                                <p className="text-xs text-gray-500">
                                                    <span className="font-semibold">Click to attach</span> manuscript or invoice
                                                </p>
                                                <p className="text-[10px] text-gray-400">PDF, PNG, JPG up to 10MB</p>
                                            </div>
                                            <input
                                                type="file"
                                                className="hidden"
                                                onChange={(e) => {
                                                    if (e.target.files && e.target.files[0]) {
                                                        setSelectedFile(e.target.files[0]);
                                                    }
                                                }}
                                            />
                                        </label>
                                    </div>

                                    {selectedFile && (
                                        <div className="mt-2 flex items-center justify-between p-2 bg-gray-100 rounded text-xs text-gray-700 border border-gray-200">
                                            <span className="truncate max-w-[200px]">📎 {selectedFile.name}</span>
                                            <button
                                                type="button"
                                                onClick={() => setSelectedFile(null)}
                                                className="text-red-500 hover:text-red-700 font-bold ml-2"
                                            >
                                                ✕
                                            </button>
                                        </div>
                                    )}
                                </div>

                                <button
                                    type="submit"
                                    disabled={submitting}
                                    className="w-full py-2.5 px-4 rounded-md text-white font-medium text-sm transition shadow-sm hover:opacity-90 disabled:opacity-50"
                                    style={{ backgroundColor: 'rgb(238, 152, 162)' }}
                                >
                                    {submitting ? 'Analyzing with AI & Submitting...' : 'Submit Ticket'}
                                </button>
                            </form>
                        </div>

                        {/* Right Column: Support Tickets & History */}
                        <div className="lg:col-span-2 space-y-6">
                            <div className="bg-white p-6 rounded-xl shadow-sm border border-gray-200">
                                <h2 className="text-lg font-bold text-gray-900 mb-4">Your Support Tickets</h2>

                                {tickets.length === 0 ? (
                                    <p className="text-sm text-gray-500 py-8 text-center bg-gray-50 rounded-lg border border-dashed border-gray-200">
                                        No support tickets found. Use the form on the left to submit a query!
                                    </p>
                                ) : (
                                    <div className="space-y-4">
                                        {tickets.map((ticket) => (
                                            <div key={ticket.ticket_id || ticket._id} className="p-4 rounded-lg border border-gray-200 bg-white hover:shadow-md transition">
                                                <div className="flex items-center justify-between mb-2">
                                                    <div className="flex items-center space-x-2">
                                                        <span className="text-xs font-mono font-bold text-gray-500">{ticket.ticket_id}</span>
                                                        <span className="text-xs px-2 py-0.5 rounded font-medium bg-gray-100 text-gray-700">
                                                            {ticket.category}
                                                        </span>
                                                    </div>
                                                    <div className="flex items-center space-x-2">
                                                        <span className={`text-xs px-2.5 py-0.5 rounded-full font-semibold ${ticket.priority === 'Critical' || ticket.priority === 'High' ? 'bg-red-100 text-red-700' : 'bg-yellow-100 text-yellow-800'}`}>
                                                            {ticket.priority}
                                                        </span>
                                                        <span className={`text-xs px-2.5 py-0.5 rounded-full font-semibold ${ticket.status === 'Resolved' ? 'bg-green-100 text-green-700' : 'bg-blue-100 text-blue-700'}`}>
                                                            {ticket.status}
                                                        </span>
                                                    </div>
                                                </div>

                                                <h3 className="text-md font-semibold text-gray-900 mb-1">{ticket.subject}</h3>
                                                <p className="text-sm text-gray-600 mb-3">{ticket.description}</p>

                                                {ticket.admin_response ? (
                                                    <div className="mt-3 p-3 bg-green-50 border-l-4 border-green-500 rounded text-xs text-green-900">
                                                        <p className="font-semibold mb-1">Official Response from BookLeaf Team:</p>
                                                        <p>{ticket.admin_response}</p>
                                                    </div>
                                                ) : ticket.ai_drafted_response ? (
                                                    <div className="mt-3 p-3 bg-gray-50 border-l-4 rounded text-xs text-gray-700" style={{ borderLeftColor: 'rgb(238, 152, 162)' }}>
                                                        <p className="font-semibold mb-1 text-gray-900">AI Initial Analysis & Suggested Draft:</p>
                                                        <p className="whitespace-pre-line">{ticket.ai_drafted_response}</p>
                                                    </div>
                                                ) : null}
                                            </div>
                                        ))}
                                    </div>
                                )}
                            </div>
                        </div>
                    </div>
                ) : (
                    /* My Books Catalog & Royalties Tab */
                    <div className="bg-white p-6 rounded-xl shadow-sm border border-gray-200">
                        <h2 className="text-lg font-bold text-gray-900 mb-4">Published Books & Royalty Ledger</h2>

                        {!user?.books || user.books.length === 0 ? (
                            <p className="text-sm text-gray-500 py-12 text-center bg-gray-50 rounded-lg border border-dashed border-gray-200">
                                No published books found under your author account.
                            </p>
                        ) : (
                            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                                {user.books.map((book: any, idx: number) => (
                                    <div key={book.book_id || idx} className="p-5 rounded-xl border border-gray-200 bg-white shadow-xs space-y-4">
                                        <div className="flex items-start justify-between">
                                            <div>
                                                <span className="text-xs font-mono font-bold text-gray-400">{book.isbn || 'ISBN Pending'}</span>
                                                <h3 className="text-lg font-bold text-gray-900">{book.title}</h3>
                                                <span className="inline-block mt-1 text-xs px-2.5 py-0.5 rounded-full font-medium bg-gray-100 text-gray-700">
                                                    {book.genre}
                                                </span>
                                            </div>
                                            <span className={`text-xs px-2.5 py-1 rounded-full font-semibold ${book.status === 'Published' ? 'bg-green-100 text-green-700' : 'bg-amber-100 text-amber-700'}`}>
                                                {book.status || 'Published'}
                                            </span>
                                        </div>

                                        <div className="grid grid-cols-2 gap-3 pt-2 border-t border-gray-100 text-xs">
                                            <div>
                                                <span className="text-gray-500 block">Publication Date:</span>
                                                <span className="font-semibold text-gray-800">{book.publication_date ? new Date(book.publication_date).toLocaleDateString() : 'N/A'}</span>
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
                                ))}
                            </div>
                        )}
                    </div>
                )}

            </main>
        </div>
    );
}