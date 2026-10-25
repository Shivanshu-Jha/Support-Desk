'use client';

import { useState, useEffect } from 'react';
import { useRouter } from 'next/navigation';
import React from 'react';

export default function AdminDashboard() {
    const router = useRouter();
    const [user, setUser] = useState<any>(null);
    const [tickets, setTickets] = useState<any[]>([]);
    const [loading, setLoading] = useState(true);

    // Filters
    const [statusFilter, setStatusFilter] = useState('All');
    const [priorityFilter, setPriorityFilter] = useState('All');
    const [categoryFilter, setCategoryFilter] = useState('All');

    // Selected ticket for managing/responding
    const [activeTicket, setActiveTicket] = useState<any>(null);
    const [adminResponse, setAdminResponse] = useState('');
    const [internalNotes, setInternalNotes] = useState('');
    const [newStatus, setNewStatus] = useState('');
    const [updating, setUpdating] = useState(false);
    const [updateError, setUpdateError] = useState('');

    useEffect(() => {
        async function loadAdminSessionAndTickets() {
            try {
                const sessionRes = await fetch('/api/auth/session');
                const sessionData = await sessionRes.json();

                if (!sessionRes.ok || !sessionData.success || sessionData.user.role !== 'admin') {
                    router.push('/login');
                    return;
                }

                setUser(sessionData.user);
                await fetchTickets();
            } catch (err) {
                console.error('Failed to load admin dashboard', err);
                router.push('/login');
            } finally {
                setLoading(false);
            }
        }

        loadAdminSessionAndTickets();
    }, [router]);

    const fetchTickets = async () => {
        try {
            const params = new URLSearchParams();
            if (statusFilter !== 'All') params.append('status', statusFilter);
            if (priorityFilter !== 'All') params.append('priority', priorityFilter);
            if (categoryFilter !== 'All') params.append('category', categoryFilter);

            const res = await fetch(`/api/admin/tickets?${params.toString()}`);
            const data = await res.json();
            if (data.success) {
                setTickets(data.tickets);
            }
        } catch (err) {
            console.error('Failed to fetch tickets', err);
        }
    };

    useEffect(() => {
        if (!loading) {
            fetchTickets();
        }
    }, [statusFilter, priorityFilter, categoryFilter]);

    const handleSelectTicket = (ticket: any) => {
        setActiveTicket(ticket);
        setAdminResponse(ticket.admin_response || '');
        setInternalNotes(ticket.internal_notes || '');
        setNewStatus(ticket.status || 'Open');
        setUpdateError('');
    };

    const handleUpdateTicket = async (e: React.FormEvent) => {
        e.preventDefault();
        if (!activeTicket) return;
        setUpdating(true);
        setUpdateError('');

        try {
            const res = await fetch(`/api/admin/tickets/${activeTicket._id || activeTicket.ticket_id}`, {
                method: 'PATCH',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({
                    status: newStatus,
                    admin_response: adminResponse,
                    internal_notes: internalNotes,
                    assigned_admin: user?.name || 'Admin',
                }),
            });

            const data = await res.json();
            if (!res.ok) throw new Error(data.message || 'Failed to update ticket');

            // Refresh list & active ticket
            setActiveTicket(data.ticket);
            await fetchTickets();
        } catch (err: any) {
            setUpdateError(err.message);
        } finally {
            setUpdating(false);
        }
    };

    const handleLogout = async () => {
        document.cookie = 'bookleaf_session=; Max-Age=0; path=/;';
        router.push('/login');
    };

    if (loading) {
        return (
            <div className="min-h-screen flex items-center justify-center text-gray-700" style={{ backgroundColor: 'rgb(242, 237, 235)' }}>
                <p className="text-lg font-medium animate-pulse">Loading BookLeaf Admin Portal...</p>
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
                            Admin Queue
                        </span>
                    </div>
                    <div className="flex items-center space-x-4">
                        <span className="text-sm font-medium text-gray-600">Admin: {user?.name}</span>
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
            <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 mt-8 grid grid-cols-1 lg:grid-cols-3 gap-8">

                {/* Left Column: Filters & Ticket List */}
                <div className="lg:col-span-1 space-y-4">
                    <div className="bg-white p-4 rounded-xl shadow-sm border border-gray-200 space-y-3">
                        <h2 className="text-sm font-bold uppercase tracking-wide text-gray-500">Filter Queue</h2>

                        <div className="grid grid-cols-3 gap-2">
                            <div>
                                <label className="block text-xs font-semibold text-gray-600 mb-1">Status</label>
                                <select
                                    value={statusFilter}
                                    onChange={(e) => setStatusFilter(e.target.value)}
                                    className="w-full text-xs p-2 border border-gray-300 rounded-md"
                                >
                                    <option value="All">All</option>
                                    <option value="Open">Open</option>
                                    <option value="In Progress">In Progress</option>
                                    <option value="Resolved">Resolved</option>
                                </select>
                            </div>

                            <div>
                                <label className="block text-xs font-semibold text-gray-600 mb-1">Priority</label>
                                <select
                                    value={priorityFilter}
                                    onChange={(e) => setPriorityFilter(e.target.value)}
                                    className="w-full text-xs p-2 border border-gray-300 rounded-md"
                                >
                                    <option value="All">All</option>
                                    <option value="Critical">Critical</option>
                                    <option value="High">High</option>
                                    <option value="Normal">Normal</option>
                                    <option value="Low">Low</option>
                                </select>
                            </div>

                            <div>
                                <label className="block text-xs font-semibold text-gray-600 mb-1">Category</label>
                                <select
                                    value={categoryFilter}
                                    onChange={(e) => setCategoryFilter(e.target.value)}
                                    className="w-full text-xs p-2 border border-gray-300 rounded-md"
                                >
                                    <option value="All">All</option>
                                    <option value="Royalty">Royalty</option>
                                    <option value="ISBN">ISBN</option>
                                    <option value="Printing">Printing</option>
                                    <option value="Distribution">Distribution</option>
                                    <option value="General">General</option>
                                </select>
                            </div>
                        </div>
                    </div>

                    <div className="bg-white p-4 rounded-xl shadow-sm border border-gray-200 max-h-[600px] overflow-y-auto space-y-3">
                        <h2 className="text-sm font-bold uppercase tracking-wide text-gray-500">Tickets ({tickets.length})</h2>

                        {tickets.length === 0 ? (
                            <p className="text-xs text-gray-500 py-6 text-center">No tickets match the current filter.</p>
                        ) : (
                            tickets.map((t) => (
                                <div
                                    key={t.ticket_id}
                                    onClick={() => handleSelectTicket(t)}
                                    className={`p-3 rounded-lg border cursor-pointer transition ${activeTicket?.ticket_id === t.ticket_id
                                            ? 'border-gray-900 bg-gray-50 shadow-sm'
                                            : 'border-gray-200 hover:bg-gray-50'
                                        }`}
                                >
                                    <div className="flex items-center justify-between text-xs mb-1">
                                        <span className="font-mono font-bold text-gray-500">{t.ticket_id}</span>
                                        <span
                                            className={`px-2 py-0.5 rounded font-semibold ${t.status === 'Resolved' ? 'bg-green-100 text-green-700' : 'bg-blue-100 text-blue-700'
                                                }`}
                                        >
                                            {t.status}
                                        </span>
                                    </div>
                                    <h4 className="text-sm font-semibold text-gray-900 truncate">{t.subject}</h4>
                                    <div className="flex items-center justify-between text-xs text-gray-500 mt-2">
                                        <span>{t.category}</span>
                                        <span className="font-medium text-red-600">{t.priority}</span>
                                    </div>
                                </div>
                            ))
                        )}
                    </div>
                </div>

                {/* Right Column: Ticket Review & Response Panel */}
                <div className="lg:col-span-2 bg-white p-6 rounded-xl shadow-sm border border-gray-200">
                    {!activeTicket ? (
                        <div className="py-24 text-center text-gray-500">
                            <p className="text-base font-medium">Select a ticket from the left queue to review and respond.</p>
                        </div>
                    ) : (
                        <div className="space-y-6">
                            <div className="flex items-center justify-between border-b pb-4">
                                <div>
                                    <span className="text-xs font-mono font-bold text-gray-500">{activeTicket.ticket_id}</span>
                                    <h2 className="text-xl font-bold text-gray-900 mt-1">{activeTicket.subject}</h2>
                                </div>
                                <div className="flex gap-2">
                                    <span className="text-xs px-2.5 py-1 rounded font-semibold bg-gray-100 text-gray-700">
                                        {activeTicket.category}
                                    </span>
                                    <span className="text-xs px-2.5 py-1 rounded font-semibold bg-red-100 text-red-700">
                                        {activeTicket.priority} Priority
                                    </span>
                                </div>
                            </div>

                            <div className="text-sm text-gray-700 bg-gray-50 p-4 rounded-lg border border-gray-200">
                                <p className="font-semibold text-xs uppercase text-gray-500 mb-1">Author Inquiry Description:</p>
                                <p>{activeTicket.description}</p>
                            </div>

                            {/* AI Draft Section */}
                            {activeTicket.ai_drafted_response && (
                                <div className="p-4 rounded-lg border text-xs" style={{ backgroundColor: 'rgb(242,237,235)', borderColor: 'rgb(238, 152, 162)' }}>
                                    <p className="font-bold text-gray-900 mb-1">🤖 AI-Generated Suggested Response (Based on Knowledge Base):</p>
                                    <p className="text-gray-700 whitespace-pre-line">{activeTicket.ai_drafted_response}</p>
                                </div>
                            )}

                            {updateError && (
                                <div className="bg-red-50 border-l-4 border-red-400 p-3 text-xs text-red-700">
                                    {updateError}
                                </div>
                            )}

                            <form onSubmit={handleUpdateTicket} className="space-y-4 pt-2">
                                <div className="grid grid-cols-2 gap-4">
                                    <div>
                                        <label className="block text-xs font-semibold uppercase text-gray-500 mb-1">Update Status</label>
                                        <select
                                            value={newStatus}
                                            onChange={(e) => setNewStatus(e.target.value)}
                                            className="w-full text-sm p-2.5 border border-gray-300 rounded-md focus:ring-2"
                                        >
                                            <option value="Open">Open</option>
                                            <option value="In Progress">In Progress</option>
                                            <option value="Resolved">Resolved</option>
                                        </select>
                                    </div>
                                </div>

                                <div>
                                    <label className="block text-xs font-semibold uppercase text-gray-500 mb-1">Internal Notes (Staff Only)</label>
                                    <textarea
                                        rows={2}
                                        value={internalNotes}
                                        onChange={(e) => setInternalNotes(e.target.value)}
                                        placeholder="Add internal remarks for fellow admins..."
                                        className="w-full text-sm p-2.5 border border-gray-300 rounded-md focus:ring-2"
                                    />
                                </div>

                                <div>
                                    <label className="block text-xs font-semibold uppercase text-gray-500 mb-1">Official Response to Author</label>
                                    <textarea
                                        rows={4}
                                        value={adminResponse}
                                        onChange={(e) => setAdminResponse(e.target.value)}
                                        placeholder="Write your final response here (or adapt the AI suggestion above)..."
                                        className="w-full text-sm p-2.5 border border-gray-300 rounded-md focus:ring-2"
                                    />
                                </div>

                                <button
                                    type="submit"
                                    disabled={updating}
                                    className="w-full py-2.5 px-4 rounded-md text-white font-medium text-sm transition shadow-sm hover:opacity-95 disabled:opacity-50"
                                    style={{ backgroundColor: 'rgb(238, 152, 162)' }}
                                >
                                    {updating ? 'Saving & Notifying Author...' : 'Save Updates & Send Response'}
                                </button>
                            </form>
                        </div>
                    )}
                </div>

            </main>
        </div>
    );
}