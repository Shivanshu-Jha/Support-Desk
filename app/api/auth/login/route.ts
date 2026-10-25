import { NextResponse } from 'next/server';
import dbConnect from '@/lib/db';
import { Author } from '@/models/Author';
import bcrypt from 'bcryptjs';

export async function POST(request: Request) {
  await dbConnect();
  try {
    const { email, password } = await request.json();

    // Admin testing credentials override
    if (email === 'admin@bookleafpub.com' && password === 'adminpassword123') {
      return NextResponse.json({
        success: true,
        role: 'admin',
        name: 'BookLeaf Admin',
        email: email,
      });
    }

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

    return NextResponse.json({
      success: true,
      role: 'author',
      author_id: author.author_id,
      name: author.name,
      email: author.email,
    });
  } catch (error: any) {
    return NextResponse.json(
      { success: false, error: error.message },
      { status: 500 }
    );
  }
}