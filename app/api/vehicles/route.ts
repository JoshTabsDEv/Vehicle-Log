import { NextRequest, NextResponse } from 'next/server';
import { getServerSession } from 'next-auth';
import { authOptions } from '@/lib/auth';
import { getConnection } from '@/lib/db';

export async function GET() {
  try {
    const session = await getServerSession(authOptions);
    if (!session) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }

    const db = getConnection();
    const [vehicles] = await db.query('SELECT * FROM vehicles ORDER BY created_at DESC');
    
    return NextResponse.json(vehicles);
  } catch (error) {
    console.error('Error fetching vehicles:', error);
    return NextResponse.json({ error: 'Internal server error' }, { status: 500 });
  }
}

export async function POST(request: NextRequest) {
  try {
    const session = await getServerSession(authOptions);
    if (!session || session.user.role !== 'admin') {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }

    const body = await request.json();
    const { make, model, year, color, license_plate, mileage, notes } = body;

    if (!make || !model || !year) {
      return NextResponse.json({ error: 'Make, model, and year are required' }, { status: 400 });
    }

    const db = getConnection();
    const [result] = await db.query(
      'INSERT INTO vehicles (make, model, year, color, license_plate, mileage, notes) VALUES (?, ?, ?, ?, ?, ?, ?)',
      [make, model, year, color || null, license_plate || null, mileage || null, notes || null]
    ) as any[];

    const [newVehicle] = await db.query('SELECT * FROM vehicles WHERE id = ?', [result.insertId]) as any[];
    
    return NextResponse.json(newVehicle[0], { status: 201 });
  } catch (error: any) {
    console.error('Error creating vehicle:', error);
    if (error.code === 'ER_DUP_ENTRY') {
      return NextResponse.json({ error: 'License plate already exists' }, { status: 400 });
    }
    return NextResponse.json({ error: 'Internal server error' }, { status: 500 });
  }
}

