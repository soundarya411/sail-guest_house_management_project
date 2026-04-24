import mysql from 'mysql2/promise';

async function createBoardingBookingsTable() {
  let connection;
  try {
    connection = await mysql.createConnection({
      host: 'localhost',
      user: 'root',
      password: '',
      database: 'sail_guesthouse',
    });

    console.log('🔗 Connected to MySQL database');

    const createTableQuery = `
      CREATE TABLE IF NOT EXISTS boarding_bookings (
        id int(11) NOT NULL AUTO_INCREMENT,
        guest_name varchar(255) NOT NULL,
        guest_id varchar(100) NOT NULL,
        mobile_number varchar(20) NOT NULL,
        address text NOT NULL,
        meal_items json NOT NULL,
        subtotal decimal(10,2) NOT NULL,
        gst_total decimal(10,2) NOT NULL,
        total_amount decimal(10,2) NOT NULL,
        payment_method varchar(50) NOT NULL,
        status varchar(50) DEFAULT 'confirmed',
        booked_at timestamp DEFAULT CURRENT_TIMESTAMP,
        PRIMARY KEY (id)
      ) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;
    `;

    await connection.execute(createTableQuery);

    console.log('✅ boarding_bookings table created successfully.');
  } catch (error) {
    console.error('❌ Failed to create table:', error);
    process.exit(1);
  } finally {
    if (connection) {
      await connection.end();
    }
  }
}

createBoardingBookingsTable();
