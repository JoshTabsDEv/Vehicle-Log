import { NextRequest, NextResponse } from 'next/server';
import { getServerSession } from 'next-auth';
import { authOptions } from '@/lib/auth';
import { getConnection } from '@/lib/db';

export async function GET(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const session = await getServerSession(authOptions);
    if (!session) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }

    const { id } = await params;
    const db = getConnection();
    const [vehicles] = await db.query('SELECT * FROM vehicles WHERE id = ?', [id]) as any[];
    
    if (vehicles.length === 0) {
      return NextResponse.json({ error: 'Vehicle not found' }, { status: 404 });
    }

    return NextResponse.json(vehicles[0]);
  } catch (error) {
    console.error('Error fetching vehicle:', error);
    return NextResponse.json({ error: 'Internal server error' }, { status: 500 });
  }
}

export async function PUT(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const session = await getServerSession(authOptions);
    if (!session || session.user.role !== 'admin') {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }

    const { id } = await params;
    const body = await request.json();
    const { make, model, year, color, license_plate, mileage, notes } = body;

    if (!make || !model || !year) {
      return NextResponse.json({ error: 'Make, model, and year are required' }, { status: 400 });
    }

    const db = getConnection();
    await db.query(
      'UPDATE vehicles SET make = ?, model = ?, year = ?, color = ?, license_plate = ?, mileage = ?, notes = ? WHERE id = ?',
      [make, model, year, color || null, license_plate || null, mileage || null, notes || null, id]
    );

    const [vehicles] = await db.query('SELECT * FROM vehicles WHERE id = ?', [id]) as any[];
    
    return NextResponse.json(vehicles[0]);
  } catch (error: any) {
    console.error('Error updating vehicle:', error);
    if (error.code === 'ER_DUP_ENTRY') {
      return NextResponse.json({ error: 'License plate already exists' }, { status: 400 });
    }
    return NextResponse.json({ error: 'Internal server error' }, { status: 500 });
  }
}

export async function DELETE(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const session = await getServerSession(authOptions);
    if (!session || session.user.role !== 'admin') {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }

    const { id } = await params;
    const db = getConnection();
    await db.query('DELETE FROM vehicles WHERE id = ?', [id]);
    
    return NextResponse.json({ message: 'Vehicle deleted successfully' });
  } catch (error) {
    console.error('Error deleting vehicle:', error);
    return NextResponse.json({ error: 'Internal server error' }, { status: 500 });
  }
}

