import { NextResponse } from 'next/server';
import { cookies } from 'next/headers';
import dbConnect from '@/lib/db';
import { Author } from '@/models/Author';

export async function GET() {
    const sessionCookie = (await cookies()).get('supportdesk_session')?.value;

    if (!sessionCookie) {
        return NextResponse.json({ success: false, message: 'Unauthorized' }, { status: 401 });
    }

    try {
        const sessionData = JSON.parse(sessionCookie);

        // If admin, return session data directly
        if (sessionData.role === 'admin') {
            return NextResponse.json({ success: true, user: sessionData });
        }

        // Connect to DB and fetch latest author details including books
        await dbConnect();
        const fullAuthor = await Author.findOne({ author_id: sessionData.author_id }).lean();

        if (!fullAuthor) {
            return NextResponse.json({ success: false, message: 'Author not found' }, { status: 404 });
        }

        return NextResponse.json({
            success: true,
            user: {
                role: 'author',
                ...fullAuthor,
            },
        });
    } catch (error: any) {
        return NextResponse.json({ success: false, message: error.message }, { status: 400 });
    }
}