'use client';

import Link from 'next/link';
import Image from 'next/image';

interface NavbarProps {
    user?: { name: string; role: string } | null;
    activeTab?: 'support' | 'books';
    setActiveTab?: (tab: 'support' | 'books') => void;
    onLogout?: () => void;
}

export default function Navbar({ user, activeTab, setActiveTab, onLogout }: NavbarProps) {
    return (
        <header className="bg-white shadow-sm border-b border-gray-200">
            <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 h-20 flex items-center justify-between">
                {/* Brand Logo & Role Tag */}
                <div className="flex items-center space-x-3">
                    <Link href="/" className="text-xl font-bold tracking-tight text-gray-900 hover:opacity-90 cursor-pointer">
                        <Image
                            src="/logo.jpeg"
                            width={150}
                            height={150}
                            alt="Logo"
                        />

                    </Link>
                    {user?.role === 'admin' && (
                        <span
                            className="text-xs px-2.5 py-1 rounded-full font-medium text-white"
                            style={{ backgroundColor: '#f05262' }}
                        >
                            Operations Queue
                        </span>
                    )}
                    {user?.role === 'author' && (
                        <span
                            className="text-xs px-2.5 py-1 rounded-full font-medium text-white"
                            style={{ backgroundColor: '#f05262' }}
                        >
                            Author Portal
                        </span>
                    )}
                </div>

                {/* Navigation Actions */}
                <div className="flex items-center space-x-6">
                    {user?.role === 'author' && setActiveTab && (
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
                    )}

                    {user ? (
                        <div className="flex items-center space-x-4 border-l pl-4">
                            <span className="text-sm font-medium text-gray-600">
                                {user.role === 'admin' ? `Admin: ${user.name}` : `Welcome, ${user.name}`}
                            </span>
                            <button
                                onClick={onLogout}
                                className="text-sm bg-gray-100 hover:bg-gray-200 text-gray-700 px-3 py-1.5 rounded-md transition"
                            >
                                Sign Out
                            </button>
                        </div>
                    ) : (
                        <Link
                            href="/login"
                            className="text-sm font-medium px-4 py-2 rounded-md text-white transition hover:opacity-90 shadow-sm"
                            style={{ backgroundColor: '#f05262' }}
                        >
                            Sign In
                        </Link>
                    )}
                </div>
            </div>
        </header>
    );
}