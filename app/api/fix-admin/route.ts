import { NextResponse } from 'next/server';
import { getConnection } from '@/lib/db';
import bcrypt from 'bcryptjs';

export async function GET() {
  try {
    const db = getConnection();
    
    // Check if admin user exists
    const [rows] = await db.query('SELECT * FROM users WHERE username = ?', ['admin']) as any[];
    const users = Array.isArray(rows) ? rows : (rows ? [rows] : []);
    const user = users.length > 0 ? users[0] : null;

    if (!user) {
      // Create admin user if it doesn't exist
      const hashedPassword = await bcrypt.hash('admin', 10);
      await db.query(
        'INSERT INTO users (username, password, name, role) VALUES (?, ?, ?, ?)',
        ['admin', hashedPassword, 'Administrator', 'admin']
      );
      return NextResponse.json({ 
        message: 'Admin user created successfully',
        username: 'admin',
        password: 'admin',
        note: 'You can now login with username: admin, password: admin'
      });
    } else {
      // Update existing admin user with proper password hash
      const hashedPassword = await bcrypt.hash('admin', 10);
      await db.query(
        'UPDATE users SET password = ? WHERE username = ?',
        [hashedPassword, 'admin']
      );
      return NextResponse.json({ 
        message: 'Admin password reset successfully',
        username: 'admin',
        password: 'admin',
        note: 'You can now login with username: admin, password: admin'
      });
    }
  } catch (error: any) {
    console.error('Error fixing admin user:', error);
    return NextResponse.json({ 
      error: 'Failed to fix admin user',
      details: error.message,
      stack: process.env.NODE_ENV === 'development' ? error.stack : undefined
    }, { status: 500 });
  }
}

