'use server'

export async function createBookingAction(bookingData: {
  employeeId: string;
  roomNumber: string;
  roomType: string;
  guestHouse: string;
  checkIn: Date;
  checkOut: Date;
  bookingType: 'personal' | 'official';
  totalAmount: number;
  mealTotal: number;
  paymentMethod: 'card' | 'salary';
}) {
  // Import mysql2 dynamically to avoid hydration issues
  const mysql = await import('mysql2/promise');
       
  try {
    console.log('Creating booking for:', bookingData.employeeId);
    
    const connection = await mysql.default.createConnection({
      host: 'localhost',
      user: 'root',
      password: '',
      database: 'sail_guesthouse'
    });

    // First, get the user ID from the employeeId
    const [userRows] = await connection.execute(
      'SELECT id FROM users WHERE employeeId = ?',
      [bookingData.employeeId]
    );

    if (!userRows || (userRows as any[]).length === 0) {
      await connection.end();
      return { success: false, error: 'Employee not found' };
    }

    const userId = (userRows as any[])[0].id;

    // Create the booking record
    const [bookingResult] = await connection.execute(
      `INSERT INTO bookings (
        userId, 
        roomId, 
        checkIn, 
        checkOut, 
        guests, 
        status, 
        totalAmount,
        bookingType,
        mealTotal,
        paymentMethod,
        guestHouse,
        roomNumber,
        roomType,
        createdAt
      ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, NOW())`,
      [
        userId,
        1, // roomId as integer (placeholder)
        bookingData.checkIn.toISOString().split('T')[0], // checkIn date
        bookingData.checkOut.toISOString().split('T')[0], // checkOut date
        1, // guests
        'confirmed', // status
        bookingData.totalAmount + bookingData.mealTotal, // totalAmount
        bookingData.bookingType,
        bookingData.mealTotal,
        bookingData.paymentMethod,
        bookingData.guestHouse,
        bookingData.roomNumber,
        bookingData.roomType
      ]
    );

    await connection.end();

    const bookingId = (bookingResult as any).insertId;

    return {
      success: true,
      bookingId: bookingId,
      message: 'Booking created successfully'
    };

  } catch (error) {
    console.error('Server action booking error:', error);
    return { 
      success: false, 
      error: 'Failed to create booking in database' 
    };
  }
}
