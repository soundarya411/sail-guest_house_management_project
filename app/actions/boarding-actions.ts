'use server'

import getConnection from '@/lib/mysql';
import connectDB from '@/lib/mongodb';
import BoardingBooking from '@/models/BoardingBooking';

export interface BoardingBookingPayload {
  guestName: string;
  guestId: string;
  mobileNumber: string;
  address: string;
  mealItems: { name: string; basePrice: number; gstAmount: number; total: number }[];
  subtotal: number;
  gstTotal: number;
  totalAmount: number;
  paymentMethod: 'cash' | 'card';
  displayBookingId?: string;
  roomNumber?: string;
  guestHouse?: string;
  numberOfDays?: number;
  startDate?: string;
  endDate?: string;
}

export async function createBoardingBookingAction(data: BoardingBookingPayload) {
  try {
    console.log('📝 Saving boarding booking to databases...');

    // 1. Save to MongoDB 
    try {
      await connectDB();
      const mongoBoarding = await BoardingBooking.create({
        ...data,
        status: 'confirmed',
        bookedAt: new Date()
      });
      console.log('✅ MongoDB saved boarding with ID:', mongoBoarding._id);
    } catch (mongoError) {
      console.error('⚠️ MongoDB storage failed:', mongoError);
    }

    // 2. Save to MySQL
    const connection = await getConnection();

    // Migrations for new columns
    try {
      const columnsToAdd = [
        { name: 'number_of_days', type: 'INT DEFAULT 1' },
        { name: 'start_date', type: 'VARCHAR(20)' },
        { name: 'end_date', type: 'VARCHAR(20)' }
      ];
      
      for (const col of columnsToAdd) {
        const [exists] = await connection.execute(
          `SELECT COLUMN_NAME FROM INFORMATION_SCHEMA.COLUMNS 
           WHERE TABLE_SCHEMA = DATABASE() AND TABLE_NAME = 'boarding_bookings' AND COLUMN_NAME = ?`,
          [col.name]
        );
        if ((exists as any[]).length === 0) {
          await connection.execute(`ALTER TABLE boarding_bookings ADD COLUMN ${col.name} ${col.type}`);
          console.log(`✅ Added ${col.name} column to boarding_bookings`);
        }
      }
    } catch (migErr) {
      console.warn('⚠️ Migration check failed:', migErr);
    }

    const [result] = await connection.execute(
      `INSERT INTO boarding_bookings
        (displayBookingId, guest_name, guest_id, mobile_number, address, meal_items, subtotal, gst_total, total_amount, payment_method, status, room_number, guest_house, number_of_days, start_date, end_date, booked_at)
       VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, 'confirmed', ?, ?, ?, ?, ?, NOW())`,
      [
        data.displayBookingId || null,
        data.guestName,
        data.guestId,
        data.mobileNumber,
        data.address,
        JSON.stringify(data.mealItems),
        data.subtotal,
        data.gstTotal,
        data.totalAmount,
        data.paymentMethod,
        data.roomNumber || null,
        data.guestHouse || null,
        data.numberOfDays ?? 1,
        data.startDate || null,
        data.endDate || null,
      ]
    );

    const insertId = (result as any).insertId;
    console.log('✅ MySQL boarding booking saved with ID:', insertId);

    return { success: true, boardingId: insertId, message: 'Saved successfully!' };
  } catch (error) {
    console.error('❌ Failed to save boarding booking:', error);
    return {
      success: false,
      error: 'Failed to save boarding booking: ' + ((error as any).message || String(error)),
    };
  }
}

export async function getBoardingBookingsAction() {
  try {
    // Attempt MySQL first
    try {
      const connection = await getConnection();
      const [rows] = await connection.execute(
        `SELECT id, displayBookingId, guest_name as guestName, guest_id as guestId, mobile_number as mobileNumber, address, meal_items as mealItems,
                subtotal, gst_total as gstTotal, total_amount as totalAmount, payment_method as paymentMethod, status, room_number as roomNumber, 
                guest_house as guestHouse, number_of_days as numberOfDays, start_date as startDate, end_date as endDate, booked_at as bookedAt
         FROM boarding_bookings
         ORDER BY booked_at DESC
         LIMIT 100`
      );

      // Map snake_case to camelCase
      const mappedRows = (rows as any[]).map(row => ({
        ...row,
        mealItems: typeof row.mealItems === 'string' ? JSON.parse(row.mealItems) : row.mealItems
      }));

      return { success: true, data: mappedRows };
    } catch (mysqlError) {
      console.error('⚠️ MySQL fetch failed, trying MongoDB fallback:', mysqlError);
      
      await connectDB();
      const mongoRows = await BoardingBooking.find().sort({ bookedAt: -1 }).limit(100);
      
      return { 
        success: true, 
        data: JSON.parse(JSON.stringify(mongoRows)) 
      };
    }
  } catch (error) {
    console.error('❌ Fatal error fetching boarding bookings:', error);
    return { success: false, error: 'Failed to fetch boarding bookings' };
  }
}
