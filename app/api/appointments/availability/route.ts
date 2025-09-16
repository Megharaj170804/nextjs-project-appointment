import { NextRequest, NextResponse } from 'next/server';
import clientPromise from '@/lib/mongodb';
import { generateTimeSlots } from '@/lib/timeSlots';

export const dynamic = 'force-dynamic';

export async function GET(request: NextRequest) {
  try {
    const { searchParams } = new URL(request.url);
    const date = searchParams.get('date');
    const slotDuration = parseInt(searchParams.get('duration') || '30') as 15 | 30;

    if (!date) {
      return NextResponse.json(
        { error: 'Date parameter is required' },
        { status: 400 }
      );
    }

    const client = await clientPromise;
    const db = client.db('appointment_scheduler');
    
    // Get appointments for the specific date
    const appointments = await db
      .collection('appointments')
      .find({ date })
      .toArray();

    // Generate available time slots
    const timeSlots = generateTimeSlots(date, appointments, slotDuration);

    return NextResponse.json({ timeSlots });
  } catch (error) {
    console.error('Error fetching availability:', error);
    return NextResponse.json(
      { error: 'Failed to fetch availability' },
      { status: 500 }
    );
  }
}