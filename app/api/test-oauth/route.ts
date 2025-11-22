import { NextResponse } from 'next/server';

export async function GET() {
  const hasClientId = !!process.env.GOOGLE_CLIENT_ID && process.env.GOOGLE_CLIENT_ID !== 'your_google_client_id';
  const hasClientSecret = !!process.env.GOOGLE_CLIENT_SECRET && process.env.GOOGLE_CLIENT_SECRET !== 'your_google_client_secret';
  const hasNextAuthUrl = !!process.env.NEXTAUTH_URL;
  const hasNextAuthSecret = !!process.env.NEXTAUTH_SECRET;

  return NextResponse.json({
    google_oauth: {
      client_id_set: hasClientId,
      client_secret_set: hasClientSecret,
      client_id: hasClientId ? `${process.env.GOOGLE_CLIENT_ID?.substring(0, 10)}...` : 'NOT SET',
    },
    nextauth: {
      url: process.env.NEXTAUTH_URL || 'NOT SET',
      secret_set: hasNextAuthSecret,
    },
    status: hasClientId && hasClientSecret && hasNextAuthUrl && hasNextAuthSecret ? 'OK' : 'MISSING CONFIG',
    callback_url: `${process.env.NEXTAUTH_URL || 'http://localhost:3000'}/api/auth/callback/google`
  });
}

