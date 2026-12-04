import { NextResponse } from 'next/server';
import { cookies } from 'next/headers';

export async function POST() {
  (await cookies()).delete('supportdesk_session');
  return NextResponse.json({ success: true });
}
