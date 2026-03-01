import { NextResponse } from 'next/server';
import { BookingDB, RoomDB } from '@/lib/mysql'; // Using MySQL instead of SQLite
import jwt from 'jsonwebtoken';

const JWT_SECRET = process.env.JWT_SECRET || 'your-secret-key-change-this-in-production';

function verifyToken(request: Request) {
  const authHeader = request.headers.get('authorization');
  if (!authHeader || !authHeader.startsWith('Bearer ')) {
    throw new Error('No token provided');
  }
  
  const token = authHeader.substring(7);
  return jwt.verify(token, JWT_SECRET) as any;
}

export async function GET(req: Request) {
  try {
    const user = verifyToken(req);
    
    let bookings;
    if (user.role === 'admin') {
      bookings = await BookingDB.getAll();
    } else {
      bookings = await BookingDB.getByUserId(user.userId);
    }
    
    return NextResponse.json({ success: true, data: bookings });
  } catch (error) {
    console.error('Failed to fetch bookings:', error);
    return NextResponse.json({ 
      success: false, 
      error: 'Failed to fetch bookings' 
    }, { status: 500 });
  }
}

export async function POST(req: Request) {
  try {
    const user = verifyToken(req);
    const bookingData = await req.json();
    
    // Validate required fields
    if (!bookingData.roomId || !bookingData.checkIn || !bookingData.checkOut) {
      return NextResponse.json({ 
        success: false, 
        error: 'Missing required fields' 
      }, { status: 400 });
    }
    
    // Check if room exists and is available
    const room = await RoomDB.findById(bookingData.roomId);
    if (!room) {
      return NextResponse.json({ 
        success: false, 
        error: 'Room not found' 
      }, { status: 404 });
    }
    
    if (!room.available) {
      return NextResponse.json({ 
        success: false, 
        error: 'Room is not available' 
      }, { status: 400 });
    }
    
    // Calculate total amount (simple calculation - can be enhanced)
    const checkInDate = new Date(bookingData.checkIn);
    const checkOutDate = new Date(bookingData.checkOut);
    const nights = Math.ceil((checkOutDate.getTime() - checkInDate.getTime()) / (1000 * 60 * 60 * 24));
    const totalAmount = room.price * nights;
    
    // Create booking
    const newBooking = await BookingDB.create({
      userId: user.userId,
      roomId: bookingData.roomId,
      checkIn: bookingData.checkIn,
      checkOut: bookingData.checkOut,
      guests: bookingData.guests || 1,
      totalAmount
    });
    
    // Mark room as unavailable (in real scenario, you'd check for date conflicts)
    await RoomDB.updateAvailability(bookingData.roomId, false);
    
    return NextResponse.json({ 
      success: true, 
      data: newBooking 
    }, { status: 201 });
  } catch (error) {
    console.error('Failed to create booking:', error);
    return NextResponse.json({ 
      success: false, 
      error: 'Failed to create booking' 
    }, { status: 500 });
  }
}