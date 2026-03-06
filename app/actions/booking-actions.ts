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
      console.log('❌ Booking failed: Employee not found in DB:', bookingData.employeeId);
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
    console.log('✅ MySQL inserted booking with ID:', bookingId);

    return {
      success: true,
      bookingId: bookingId,
      message: 'Booking created successfully'
    };

  } catch (error) {
    console.error('❌ Server action booking error STACKTRACE:', error);
    return {
      success: false,
      error: 'Failed to create booking in database: ' + ((error as any).message || String(error))
    };
  }
}

export async function getRecentBookingsAction() {
  const mysql = await import('mysql2/promise');

  try {
    const connection = await mysql.default.createConnection({
      host: 'localhost',
      user: 'root',
      password: '',
      database: 'sail_guesthouse'
    });

    // Query bookings with user names, ordered by newest first
    const [rows] = await connection.execute(`
      SELECT 
        b.id,
        u.name as guestName,
        u.employeeId,
        b.guestHouse,
        b.roomNumber,
        b.checkIn,
        b.checkOut,
        b.status,
        b.totalAmount,
        b.createdAt
      FROM bookings b
      LEFT JOIN users u ON b.userId = u.id
      ORDER BY b.createdAt DESC
      LIMIT 50
    `);

    await connection.end();

    return {
      success: true,
      data: rows
    };

  } catch (error) {
    console.error('Failed to fetch bookings:', error);
    return {
      success: false,
      error: 'Failed to fetch bookings from database'
    };
  }
}

export async function deleteBookingAction(bookingId: number) {
  const mysql = await import('mysql2/promise');

  try {
    const connection = await mysql.default.createConnection({
      host: 'localhost',
      user: 'root',
      password: '',
      database: 'sail_guesthouse'
    });

    const [result] = await connection.execute(
      'DELETE FROM bookings WHERE id = ?',
      [bookingId]
    );

    await connection.end();

    if ((result as any).affectedRows > 0) {
      return { success: true, message: 'Booking deleted successfully' };
    } else {
      return { success: false, error: 'Booking not found or already deleted' };
    }

  } catch (error) {
    console.error('Server action booking delete error:', error);
    return {
      success: false,
      error: 'Failed to delete booking in database'
    };
  }
}
