'use server'

import getConnection from '@/lib/mysql';
import connectDB from '@/lib/mongodb';
import Booking from '@/models/Booking';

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
  meals?: { date: string; mealId: number; price?: number }[];
  guestName?: string;
  guestAddress?: string;
  guestIdCard?: string;
  forwardedBy?: string;
  forwardedByRole?: string;
  approvedBy?: string;
  approvedByRole?: string;
  guests?: number;
  adults?: number;
  childrenAbove10?: number;
  children?: number;
  singleOccupancy?: number;
  doubleOccupancy?: number;
  status?: 'pending' | 'confirmed' | 'cancelled' | 'checked_out';
  decDate?: string;
  decPlace?: string;
  signature?: string;
}) {
  try {
    console.log('Creating booking for:', bookingData.employeeId);

    // 1. Save to MongoDB (as requested)
    try {
      await connectDB();
      const mongoBooking = await Booking.create({
        ...bookingData,
        status: bookingData.status || 'confirmed',
        createdAt: new Date()
      });
      console.log('✅ MongoDB saved booking with ID:', mongoBooking._id);
    } catch (mongoError) {
      // Don't fail the whole action if only Mongo fails, but log it
      console.error('⚠️ MongoDB storage failed:', mongoError);
    }

    // 2. Generate sequential displayBookingId
    const connection = await getConnection();
    const prefix = bookingData.guestHouse === 'Mohan Nagar' ? 'MHN' : 'SH';
    const [lastBooking] = await connection.execute(
      `SELECT displayBookingId FROM bookings WHERE guestHouse = ? AND displayBookingId LIKE ? ORDER BY id DESC LIMIT 1`,
      [bookingData.guestHouse, `${prefix}%`]
    );

    let nextNumber = 1;
    if ((lastBooking as any[]).length > 0) {
      const lastId = (lastBooking as any[])[0].displayBookingId;
      if (lastId) {
        const lastNum = parseInt(lastId.substring(prefix.length));
        if (!isNaN(lastNum)) {
          nextNumber = lastNum + 1;
        }
      }
    }
    const displayBookingId = `${prefix}${nextNumber.toString().padStart(4, '0')}`;
    console.log('Generated displayBookingId:', displayBookingId);

    // 3. Save to MySQL (Primary)
    // Create the booking record in MySQL
    const [bookingResult] = await connection.execute(
      `INSERT INTO bookings (
        displayBookingId,
        employeeId, 
        guestName,
        guestAddress,
        guestIdCard,
        forwardedBy,
        forwardedByRole,
        approvedBy,
        approvedByRole,
        roomId, 
        checkIn, 
        checkOut, 
        guests,
        adults,
        childrenAbove10,
        children,
        singleOccupancy,
        doubleOccupancy, 
        status, 
        totalAmount,
        bookingType,
        mealTotal,
        paymentMethod,
        guestHouse,
        roomNumber,
        roomType,
        createdAt,
        decDate,
        decPlace,
        signature
      ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, NOW(), ?, ?, ?)`,
      [
        displayBookingId,
        bookingData.employeeId,
        bookingData.guestName || null,
        bookingData.guestAddress || null,
        bookingData.guestIdCard || null,
        bookingData.forwardedBy || null,
        bookingData.forwardedByRole || null,
        bookingData.approvedBy || null,
        bookingData.approvedByRole || null,
        1, // roomId as integer (placeholder)
        bookingData.checkIn.toISOString().split('T')[0], // checkIn date
        bookingData.checkOut.toISOString().split('T')[0], // checkOut date
        bookingData.guests || 1, // total guests count
        bookingData.adults || 1,
        bookingData.childrenAbove10 || 0,
        bookingData.children || 0,
        bookingData.singleOccupancy || 0,
        bookingData.doubleOccupancy || 0,
        bookingData.status || 'confirmed', // status
        bookingData.totalAmount, // totalAmount (already includes mealTotal)
        bookingData.bookingType,
        bookingData.mealTotal,
        bookingData.paymentMethod,
        bookingData.guestHouse,
        bookingData.roomNumber,
        bookingData.roomType,
        bookingData.decDate || null,
        bookingData.decPlace || null,
        bookingData.signature || null
      ]
    );

    const bookingId = (bookingResult as any).insertId;
    console.log('✅ MySQL inserted booking with ID:', bookingId);

    // Insert booked meals if provided
    if (bookingData.meals && bookingData.meals.length > 0) {
      const mealValues = bookingData.meals.map(m => [
        bookingId,
        m.mealId,
        m.date,
        m.price || null
      ]);

      // Use query for bulk insert
      await connection.query(
        'INSERT INTO booked_meals (bookingId, mealId, date, price) VALUES ?',
        [mealValues]
      );
      console.log(`✅ Inserted ${bookingData.meals.length} booked meals`);
    }

    return {
      success: true,
      bookingId: bookingId,
      displayBookingId: displayBookingId,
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
  try {
    // 1. Attempt MySQL (Primary)
    try {
      const connection = await getConnection();
      const [rows] = await connection.execute(`
        SELECT 
          b.id,
          b.displayBookingId,
          b.guestName,
          b.employeeId,
          b.guestHouse,
          b.roomNumber,
          b.checkIn,
          b.checkOut,
          b.status,
          b.totalAmount,
          b.createdAt,
          (
            SELECT CONCAT('[', COALESCE(GROUP_CONCAT(JSON_OBJECT('mealName', m.name, 'date', bm.date, 'price', bm.price)), ''), ']')
            FROM booked_meals bm
            JOIN meals m ON bm.mealId = m.id
            WHERE bm.bookingId = b.id
          ) as meals
        FROM bookings b
        ORDER BY b.createdAt DESC
        LIMIT 50
      `);
      return { success: true, data: rows };
    } catch (mysqlError) {
      console.error('⚠️ MySQL fetch failed, trying MongoDB fallback:', mysqlError);
      
      // 2. MongoDB Fallback
      await connectDB();
      const mongoBookings = await Booking.find().sort({ createdAt: -1 }).limit(50);
      return { 
        success: true, 
        data: JSON.parse(JSON.stringify(mongoBookings)) 
      };
    }
  } catch (error) {
    console.error('❌ Failed to fetch bookings:', error);
    return {
      success: false,
      error: 'Failed to fetch bookings from database'
    };
  }
}

export async function deleteBookingAction(bookingId: number) {
  try {
    const connection = await getConnection();

    const [result] = await connection.execute(
      'DELETE FROM bookings WHERE id = ?',
      [bookingId]
    );

    // connection.end() removed since we use a pool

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

export async function updateBookingMealsAction(bookingId: number, meals: { date: string; mealId: number; price?: number }[], newMealTotal: number) {
  try {
    const connection = await getConnection();

    // 1. Delete existing meals for this booking (to replace entirely) 
    // This handles un-selected meals gracefully if they go back and change things.
    await connection.execute('DELETE FROM booked_meals WHERE bookingId = ?', [bookingId]);

    // 2. Insert the newly selected meals
    if (meals && meals.length > 0) {
      const mealValues = meals.map(m => [
        bookingId,
        m.mealId,
        m.date,
        m.price || null
      ]);

      await connection.query(
        'INSERT INTO booked_meals (bookingId, mealId, date, price) VALUES ?',
        [mealValues]
      );
    }

    // 3. Update the booking's mealTotal
    await connection.execute(
      'UPDATE bookings SET mealTotal = ?, totalAmount = totalAmount - mealTotal + ? WHERE id = ?',
      [newMealTotal, newMealTotal, bookingId]
    );

    return { success: true, message: 'Meals updated successfully' };
  } catch (error) {
    console.error('Failed to update booking meals:', error);
    return { success: false, error: 'Failed to update booking meals in database' };
  }
}

export async function checkoutBookingAction(bookingId: number) {
  try {
    const connection = await getConnection();

    const [result] = await connection.execute(
      `UPDATE bookings SET status = 'checked_out' WHERE id = ? AND status != 'checked_out'`,
      [bookingId]
    );

    if ((result as any).affectedRows > 0) {
      return { success: true, message: 'Guest checked out successfully' };
    } else {
      return { success: false, error: 'Booking not found or already checked out' };
    }
  } catch (error) {
    console.error('Server action checkout error:', error);
    return { success: false, error: 'Failed to process checkout' };
  }
}

export async function getAvailabilityAction(checkIn: string, checkOut: string, guestHouse: string) {
  try {
    const connection = await getConnection();
    
    // A room is considered booked if there's an overlap:
    // (ExistingCheckIn < RequestedCheckOut) AND (ExistingCheckOut > RequestedCheckIn)
    
    const [rows] = await connection.execute(`
      SELECT roomNumber 
      FROM bookings 
      WHERE guestHouse = ? 
        AND status IN ('confirmed', 'pending')
        AND checkIn < ? 
        AND checkOut > ?
    `, [guestHouse, checkOut, checkIn]);
    
    const bookedRooms = (rows as any[]).map(row => row.roomNumber);
    console.log(`Found ${bookedRooms.length} booked rooms for ${guestHouse} from ${checkIn} to ${checkOut}`);
    
    return { 
      success: true, 
      bookedRooms 
    };
  } catch (error) {
    console.error('❌ Failed to fetch availability from MySQL, trying MongoDB:', error);
    try {
      await connectDB();
      const mongoBookings = await Booking.find({
        guestHouse: guestHouse,
        status: 'confirmed',
        checkIn: { $lt: new Date(checkOut) },
        checkOut: { $gt: new Date(checkIn) }
      });
      return { 
        success: true, 
        bookedRooms: mongoBookings.map(b => b.roomNumber) 
      };
    } catch (mongoError) {
      return { success: false, error: 'Availability check failed' };
    }
  }
}

export async function getPendingBookingsAction() {
  try {
    const connection = await getConnection();
    const [rows] = await connection.execute(`
      SELECT 
        b.id,
        b.displayBookingId,
        b.guestName,
        b.employeeId,
        b.guestHouse,
        b.roomNumber,
        b.roomType,
        b.checkIn,
        b.checkOut,
        b.status,
        b.totalAmount,
        b.bookingType,
        b.forwardedBy,
        b.forwardedByRole,
        b.adults,
        b.children,
        b.singleOccupancy,
        b.doubleOccupancy,
        b.guestAddress,
        b.guestIdCard,
        b.createdAt
      FROM bookings b
      WHERE b.status = 'pending'
      ORDER BY b.createdAt DESC
    `);
    return { success: true, data: rows };
  } catch (error) {
    console.error('❌ Failed to fetch pending bookings:', error);
    return { success: false, error: 'Failed to fetch pending bookings' };
  }
}

export async function approveBookingAction(bookingId: number, approvedBy: string, approvedByRole: string) {
  try {
    const connection = await getConnection();
    
    // 1. Update MySQL
    const [result] = await connection.execute(
      `UPDATE bookings SET status = 'confirmed', approvedBy = ?, approvedByRole = ? WHERE id = ?`,
      [approvedBy, approvedByRole, bookingId]
    );

    // 2. Update MongoDB fallback
    try {
      await connectDB();
      await Booking.findOneAndUpdate(
        { id: bookingId }, // This depends on how MongoDB stores the ID, usually it's _id but here we might need to sync
        { status: 'confirmed', approvedBy, approvedByRole }
      );
    } catch (mongoErr) {
      console.error('MongoDB approval sync failed', mongoErr);
    }

    if ((result as any).affectedRows > 0) {
      return { success: true, message: 'Booking approved successfully' };
    } else {
      return { success: false, error: 'Booking not found' };
    }
  } catch (error) {
    console.error('❌ Failed to approve booking:', error);
    return { success: false, error: 'Approval failed' };
  }
}

export async function rejectBookingAction(bookingId: number, reason: string = "") {
  try {
    const connection = await getConnection();

    // 1. Update MySQL
    const [result] = await connection.execute(
      `UPDATE bookings SET status = 'cancelled', rejectionReason = ? WHERE id = ?`,
      [reason, bookingId]
    );

    // 2. Update MongoDB fallback
    try {
      await connectDB();
      await Booking.findOneAndUpdate(
        { id: bookingId },
        { status: 'cancelled', rejectionReason: reason }
      );
    } catch (mongoErr) {
      console.error('MongoDB rejection sync failed', mongoErr);
    }

    if ((result as any).affectedRows > 0) {
      return { success: true, message: 'Booking rejected successfully' };
    } else {
      return { success: false, error: 'Booking not found' };
    }
  } catch (error) {
    console.error('❌ Failed to reject booking:', error);
    return { success: false, error: 'Rejection failed' };
  }
}

export async function getGMBookingsAction() {
  try {
    const connection = await getConnection();
    const [rows] = await connection.execute(`
      SELECT 
        b.id, b.displayBookingId, b.guestName, b.employeeId, b.guestHouse, b.roomNumber, b.roomType,
        b.checkIn, b.checkOut, b.status, b.totalAmount, b.bookingType,
        b.forwardedBy, b.forwardedByRole, b.approvedBy, b.approvedByRole,
        b.adults, b.children, b.childrenAbove10, b.singleOccupancy, b.doubleOccupancy,
        b.guestAddress, b.guestIdCard, b.createdAt, b.decDate, b.decPlace, b.signature, b.rejectionReason
      FROM bookings b
      WHERE b.status IN ('pending', 'confirmed', 'cancelled')
      ORDER BY b.createdAt DESC
    `);
    return { success: true, data: rows };
  } catch (error) {
    console.error('❌ Failed to fetch GM bookings:', error);
    return { success: false, error: 'Failed to fetch bookings' };
  }
}

export async function getPreviousGuestsAction(employeeId: string) {
  try {
    const connection = await getConnection();
    const [rows] = await connection.execute(`
      SELECT DISTINCT guestName, guestAddress, guestIdCard
      FROM bookings 
      WHERE employeeId = ? AND guestName IS NOT NULL AND guestName != ''
      ORDER BY id DESC
      LIMIT 5
    `, [employeeId]);
    return { success: true, data: rows };
  } catch (error) {
    console.error('Failed to fetch previous guests:', error);
    return { success: false, error: 'Failed to fetch previous guests' };
  }
}

export async function getNextBookingIdAction(guestHouse: string) {
  try {
    const connection = await getConnection();
    const prefix = guestHouse === 'Mohan Nagar' ? 'MHN' : 'SH';
    const [rows] = await connection.execute(
      `SELECT displayBookingId FROM bookings WHERE guestHouse = ? AND displayBookingId LIKE ? ORDER BY id DESC LIMIT 1`,
      [guestHouse, `${prefix}%`]
    );

    let nextNumber = 1;
    if ((rows as any[]).length > 0) {
      const lastId = (rows as any[])[0].displayBookingId;
      if (lastId) {
        const lastNum = parseInt(lastId.substring(prefix.length));
        if (!isNaN(lastNum)) {
          nextNumber = lastNum + 1;
        }
      }
    }
    const nextId = `${prefix}${nextNumber.toString().padStart(4, '0')}`;
    return { success: true, nextId };
  } catch (error) {
    console.error('Failed to fetch next booking ID:', error);
    return { success: false, error: 'Failed' };
  }
}

export async function getBookingByDisplayIdAction(displayId: string) {
  try {
    const connection = await getConnection();
    const [rows] = await connection.execute(`
      SELECT 
        b.*,
        (
          SELECT CONCAT('[', COALESCE(GROUP_CONCAT(JSON_OBJECT('mealName', m.name, 'date', bm.date, 'price', bm.price, 'category', m.category)), ''), ']')
          FROM booked_meals bm
          JOIN meals m ON bm.mealId = m.id
          WHERE bm.bookingId = b.id
        ) as meals
      FROM bookings b
      WHERE b.displayBookingId = ?
    `, [displayId]);

    if ((rows as any[]).length === 0) {
      return { success: false, error: 'Booking not found' };
    }

    const results = (rows as any[]).map(booking => {
      if (booking.meals) {
        try {
          booking.meals = JSON.parse(booking.meals);
        } catch (e) {
          booking.meals = [];
        }
      }
      return booking;
    });
    
    return { success: true, data: results };
  } catch (error) {
    console.error('Failed to fetch booking by display ID:', error);
    return { success: false, error: 'Database error' };
  }
}

export async function modifyBookingAction(bookingId: number, updateData: any) {
  try {
    const connection = await getConnection();
    
    // 1. Get current modification count
    const [current] = await connection.execute('SELECT modificationCount, modificationLog FROM bookings WHERE id = ?', [bookingId]);
    if ((current as any[]).length === 0) return { success: false, error: 'Booking not found' };
    
    const count = (current as any[])[0].modificationCount || 0;
    const oldLog = (current as any[])[0].modificationLog || "";
    
    if (count >= 2) {
      return { success: false, error: 'Maximum modification limit (2) reached for this booking.' };
    }
    
    const newLog = oldLog + `\nModified on ${new Date().toLocaleString()}: Updated Dates/Occupancy.`;
    
    // 2. Update MySQL
    await connection.execute(
      `UPDATE bookings SET 
        checkIn = ?, 
        checkOut = ?, 
        adults = ?, 
        children = ?, 
        singleOccupancy = ?, 
        doubleOccupancy = ?, 
        modificationCount = ?, 
        modificationLog = ? 
      WHERE id = ?`,
      [
        updateData.checkIn,
        updateData.checkOut,
        updateData.adults,
        updateData.children,
        updateData.singleOccupancy,
        updateData.doubleOccupancy,
        count + 1,
        newLog,
        bookingId
      ]
    );
    
    // 3. Update MongoDB
    try {
      await connectDB();
      await Booking.findOneAndUpdate(
        { id: bookingId }, 
        { 
          checkIn: updateData.checkIn,
          checkOut: updateData.checkOut,
          adults: updateData.adults,
          children: updateData.children,
          singleOccupancy: updateData.singleOccupancy,
          doubleOccupancy: updateData.doubleOccupancy,
          modificationCount: count + 1,
          modificationLog: newLog
        }
      );
    } catch (e) { console.error("Mongo sync failed", e); }
    
    return { success: true, message: 'Booking modified successfully' };
  } catch (error) {
    console.error('Modification failed:', error);
    return { success: false, error: 'Failed to modify booking' };
  }
}
