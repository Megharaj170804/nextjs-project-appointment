import { NextRequest, NextResponse } from 'next/server';
import clientPromise from '@/lib/mongodb';
import { z } from 'zod';

export const dynamic = 'force-dynamic';

const appointmentSchema = z.object({
  name: z.string().min(1, 'Name is required'),
  email: z.string().email('Valid email is required'),
  phone: z.string().min(10, 'Valid phone number is required'),
  date: z.string().min(1, 'Date is required'),
  time: z.string().min(1, 'Time is required'),
});

export async function GET(request: NextRequest) {
  try {
    const { searchParams } = new URL(request.url);
    const date = searchParams.get('date');
    const filter = searchParams.get('filter'); // 'today', 'tomorrow', or null

    const client = await clientPromise;
    const db = client.db('appointment_scheduler');
    
    let query = {};
    
    if (date) {
      query = { date };
    } else if (filter === 'today') {
      const today = new Date().toISOString().split('T')[0];
      query = { date: today };
    } else if (filter === 'tomorrow') {
      const tomorrow = new Date();
      tomorrow.setDate(tomorrow.getDate() + 1);
      query = { date: tomorrow.toISOString().split('T')[0] };
    }

    const appointments = await db
      .collection('appointments')
      .find(query)
      .sort({ date: 1, time: 1 })
      .toArray();

    return NextResponse.json({ appointments });
  } catch (error) {
    console.error('Error fetching appointments:', error);
    return NextResponse.json(
      { error: 'Failed to fetch appointments' },
      { status: 500 }
    );
  }
}

export async function POST(request: NextRequest) {
  try {
    const body = await request.json();
    const validatedData = appointmentSchema.parse(body);

    const client = await clientPromise;
    const db = client.db('appointment_scheduler');
    
    // Check if slot is already booked
    const existingAppointment = await db.collection('appointments').findOne({
      date: validatedData.date,
      time: validatedData.time,
      status: { $ne: 'cancelled' }
    });

    if (existingAppointment) {
      return NextResponse.json(
        { error: 'This time slot is already booked. Please select another time.' },
        { status: 409 }
      );
    }

    const appointment = {
      ...validatedData,
      duration: 30, // default 30 minutes
      status: 'pending',
      createdAt: new Date(),
    };

    const result = await db.collection('appointments').insertOne(appointment);

    return NextResponse.json(
      { message: 'Appointment created successfully', id: result.insertedId },
      { status: 201 }
    );
  } catch (error) {
    if (error instanceof z.ZodError) {
      return NextResponse.json(
        { error: 'Invalid data', details: error.errors },
        { status: 400 }
      );
    }

    console.error('Error creating appointment:', error);
    return NextResponse.json(
      { error: 'Failed to create appointment' },
      { status: 500 }
    );
  }
}