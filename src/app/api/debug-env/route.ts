import { NextResponse } from 'next/server';

export async function GET() {
  return NextResponse.json({
    emailServerHost: process.env.EMAIL_SERVER_HOST,
    emailServerPort: process.env.EMAIL_SERVER_PORT,
    emailServerUser: process.env.EMAIL_SERVER_USER,
    emailServerPassword: process.env.EMAIL_SERVER_PASSWORD ? 'SET' : 'NOT SET',
    nodeEnv: process.env.NODE_ENV,
  });
} 