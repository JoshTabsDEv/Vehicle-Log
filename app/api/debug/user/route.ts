import { NextResponse } from 'next/server';
import { getConnection } from '@/lib/db';

export async function GET(request: Request) {
  try {
    const { searchParams } = new URL(request.url);
    const username = searchParams.get('username') || 'admin';

    const db = getConnection();
    const [rows] = await db.query(
      'SELECT id, username, name, role, email, created_at FROM users WHERE username = ?',
      [username]
    ) as any[];

    const users = Array.isArray(rows) ? rows : [rows];
    
    return NextResponse.json({
      found: users.length > 0,
      user: users[0] || null,
      allUsers: users.map((u: any) => ({
        id: u.id,
        username: u.username,
        name: u.name,
        role: u.role,
        hasPassword: !!u.password
      }))
    });
  } catch (error: any) {
    console.error('Debug error:', error);
    return NextResponse.json({
      error: 'Failed to query database',
      message: error.message,
      stack: process.env.NODE_ENV === 'development' ? error.stack : undefined
    }, { status: 500 });
  }
}

