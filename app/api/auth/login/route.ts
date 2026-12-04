import { NextResponse } from 'next/server';
import dbConnect from '@/lib/db';
import { Author } from '@/models/Author';
import bcrypt from 'bcryptjs';
import { cookies } from 'next/headers';

export async function POST(request: Request) {
  await dbConnect();
  try {
    const { email, password } = await request.json();

    let userData: any = null;

    // Admin testing credentials override
    if (email === 'admin@supportdesk.com' && password === 'adminpassword123') {
      userData = {
        role: 'admin',
        name: 'Support Desk Admin',
        email: email,
      };
    } else {
      // Author lookup
      const author = await Author.findOne({ email });
      if (!author) {
        return NextResponse.json(
          { success: false, message: 'Author not found' },
          { status: 404 }
        );
      }

      const isMatch = await bcrypt.compare(password, author.password);
      if (!isMatch) {
        return NextResponse.json(
          { success: false, message: 'Invalid credentials' },
          { status: 401 }
        );
      }

      userData = {
        role: 'author',
        author_id: author.author_id,
        name: author.name,
        email: author.email,
      };
    }

    // Set HTTP-only session cookie for middleware & frontend tracking
    (await cookies()).set({
      name: 'supportdesk_session',
      value: JSON.stringify(userData),
      httpOnly: true,
      secure: process.env.NODE_ENV === 'production',
      path: '/',
      maxAge: 60 * 60 * 24, // 1 day
    });

    return NextResponse.json({ success: true, ...userData });
  } catch (error: any) {
    return NextResponse.json(
      { success: false, error: error.message },
      { status: 500 }
    );
  }
}