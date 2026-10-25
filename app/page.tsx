'use client';

import Link from 'next/link';
import Navbar from '@/components/Navbar';

export default function Home() {
  return (
    <div
      className="min-h-screen flex flex-col justify-between text-gray-900 font-sans"
      style={{ backgroundColor: 'rgb(242, 237, 235)' }}
    >
      {/* Navigation Bar */}
      <Navbar />

      {/* Hero Section */}
      <main className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 py-16 text-center my-auto">
        <div className="bg-white p-8 sm:p-12 rounded-2xl shadow-md border border-gray-200">
          <span
            className="inline-block text-xs font-semibold uppercase tracking-wider px-3 py-1 rounded-full mb-4 text-white"
            style={{ backgroundColor: 'rgb(238, 152, 162)' }}
          >
            AI-Powered Support System
          </span>
          <h1 className="text-3xl sm:text-5xl font-extrabold text-gray-900 tracking-tight leading-tight">
            Author Support & Communication Portal
          </h1>
          <p className="mt-4 text-base sm:text-lg text-gray-600 max-w-2xl mx-auto">
            Get instant assistance regarding Royalties, ISBN registration, Printing quality, and Global Distribution status using our intelligent automated workflow.
          </p>

          {/* Call to Actions */}
          <div className="mt-8 flex flex-col sm:flex-row gap-4 justify-center">
            <Link
              href="/login"
              className="w-full sm:w-auto px-8 py-3 rounded-lg text-white font-medium shadow transition hover:opacity-90 text-center"
              style={{ backgroundColor: 'rgb(238, 152, 162)' }}
            >
              Author Dashboard
            </Link>
            <Link
              href="/login"
              className="w-full sm:w-auto px-8 py-3 rounded-lg bg-gray-100 hover:bg-gray-200 text-gray-800 font-medium transition text-center border border-gray-300"
            >
              Admin Queue
            </Link>
          </div>

          {/* Feature Highlights Grid */}
          <div className="mt-12 grid grid-cols-1 sm:grid-cols-3 gap-6 text-left border-t border-gray-100 pt-8">
            <div className="p-4 rounded-lg bg-[rgb(242,237,235)] border border-gray-200">
              <div className="text-lg font-bold mb-1">⚡ Dynamic Prioritization</div>
              <p className="text-xs text-gray-600">
                Critical topics like ISBN errors and payout queries are automatically highlighted for immediate resolution.
              </p>
            </div>
            <div className="p-4 rounded-lg bg-[rgb(242,237,235)] border border-gray-200">
              <div className="text-lg font-bold mb-1">🤖 AI-Assisted Support</div>
              <p className="text-xs text-gray-600">
                Gemini API synthesizes Knowledge Base policies to generate fast, accurate response drafts.
              </p>
            </div>
            <div className="p-4 rounded-lg bg-[rgb(242,237,235)] border border-gray-200">
              <div className="text-lg font-bold mb-1">📊 Author Transparency</div>
              <p className="text-xs text-gray-600">
                Track status updates, review internal notes, and get direct timeline commitments.
              </p>
            </div>
          </div>
        </div>
      </main>

      {/* Footer */}
      <footer className="bg-white border-t border-gray-200 py-6 text-center text-xs text-gray-500">
        <p>© 2026 BookLeaf Publishing. All rights reserved.</p>
      </footer>
    </div>
  );
}