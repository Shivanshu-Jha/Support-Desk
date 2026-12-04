import { NextResponse } from 'next/server';
import type { NextRequest } from 'next/server';

export function proxy(request: NextRequest) {
    const path = request.nextUrl.pathname;
    const sessionCookie = request.cookies.get('supportdesk_session')?.value;

    // Protect Admin routes
    if (path.startsWith('/admin')) {
        if (!sessionCookie) {
            return NextResponse.redirect(new URL('/login', request.url));
        }
        try {
            const session = JSON.parse(sessionCookie);
            if (session.role !== 'admin') {
                return NextResponse.redirect(new URL('/dashboard', request.url));
            }
        } catch {
            return NextResponse.redirect(new URL('/login', request.url));
        }
    }

    // Protect Author Dashboard routes
    if (path.startsWith('/dashboard')) {
        if (!sessionCookie) {
            return NextResponse.redirect(new URL('/login', request.url));
        }
    }

    return NextResponse.next();
}

export const config = {
    matcher: ['/admin/:path*', '/dashboard/:path*'],
};