import { NextResponse } from 'next/server';
import { RoomDB } from '@/lib/mysql'; // Using MySQL instead of SQLite

export async function GET(req: Request) {
  try {
    const { searchParams } = new URL(req.url);
    const guestHouse = searchParams.get('guestHouse');
    
    let rooms;
    if (guestHouse) {
      rooms = await RoomDB.findByGuestHouse(guestHouse);
    } else {
      rooms = await RoomDB.getAll();
    }
    
    return NextResponse.json({ success: true, data: rooms });
  } catch (error) {
    console.error('Failed to fetch rooms:', error);
    return NextResponse.json(
      { success: false, error: 'Failed to fetch rooms' },
      { status: 500 }
    );
  }
}

export async function POST(req: Request) {
  try {
    const roomData = await req.json();
    const newRoom = await RoomDB.create(roomData);
    return NextResponse.json({ success: true, data: newRoom }, { status: 201 });
  } catch (error) {
    console.error('Failed to create room:', error);
    return NextResponse.json(
      { success: false, error: 'Failed to create room' },
      { status: 500 }
    );
  }
}