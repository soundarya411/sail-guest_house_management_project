import mysql from 'mysql2/promise';

async function test() {
    try {
        const connection = await mysql.createConnection({
            host: 'localhost',
            user: 'root',
            password: '',
            database: 'sail_guesthouse'
        });

        const [userRows] = await connection.execute('SELECT id FROM users WHERE employeeId = ?', ['F001303']);
        if (!userRows || userRows.length === 0) {
            console.log('User not found!');
            process.exit(1);
        }
        const userId = userRows[0].id;
        console.log('Found user id:', userId);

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
                1,
                '2026-03-01',
                '2026-03-02',
                1,
                'confirmed',
                2000,
                'official',
                500,
                'salary',
                'Test House',
                '101',
                'AC'
            ]
        );

        console.log("INSERT RESULT:", bookingResult);

        // Test fetch
        const [rows] = await connection.execute('SELECT * FROM bookings ORDER BY id DESC LIMIT 1');
        console.log("FETCHED ROW:", rows[0]);

        await connection.end();
    } catch (e) {
        console.error("ERROR HAPPENED:", e);
    }
}
test();
