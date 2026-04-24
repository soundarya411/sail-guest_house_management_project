const mysql = require('mysql2/promise');

const dbConfig = {
  host: '127.0.0.1',
  user: 'root',
  password: '', 
  database: 'sail_guesthouse',
  port: 3306,
};

async function fixDatabase() {
  let connection;
  try {
    connection = await mysql.createConnection(dbConfig);
    console.log('Connected to MySQL');

    const columnsToAdd = [
      { table: 'bookings', column: 'displayBookingId', type: 'VARCHAR(20)' },
      { table: 'bookings', column: 'guestName', type: 'VARCHAR(100)' },
      { table: 'bookings', column: 'employeeId', type: 'VARCHAR(50)' },
      { table: 'bookings', column: 'guestHouse', type: 'VARCHAR(100)' },
      { table: 'bookings', column: 'roomNumber', type: 'VARCHAR(20)' },
      { table: 'bookings', column: 'roomType', type: 'VARCHAR(50)' },
      { table: 'bookings', column: 'bookingType', type: 'VARCHAR(20)' },
      { table: 'bookings', column: 'forwardedBy', type: 'VARCHAR(100)' },
      { table: 'bookings', column: 'forwardedByRole', type: 'VARCHAR(50)' },
      { table: 'bookings', column: 'approvedBy', type: 'VARCHAR(100)' },
      { table: 'bookings', column: 'approvedByRole', type: 'VARCHAR(50)' },
      { table: 'bookings', column: 'adults', type: 'INT DEFAULT 1' },
      { table: 'bookings', column: 'children', type: 'INT DEFAULT 0' },
      { table: 'bookings', column: 'childrenAbove10', type: 'INT DEFAULT 0' },
      { table: 'bookings', column: 'singleOccupancy', type: 'INT DEFAULT 0' },
      { table: 'bookings', column: 'doubleOccupancy', type: 'INT DEFAULT 0' },
      { table: 'bookings', column: 'guestAddress', type: 'TEXT' },
      { table: 'bookings', column: 'guestIdCard', type: 'VARCHAR(100)' },
      { table: 'bookings', column: 'decDate', type: 'VARCHAR(20)' },
      { table: 'bookings', column: 'decPlace', type: 'VARCHAR(100)' },
      { table: 'bookings', column: 'signature', type: 'LONGTEXT' },
      { table: 'bookings', column: 'rejectionReason', type: 'TEXT' }
    ];

    for (const item of columnsToAdd) {
      try {
        await connection.execute(`ALTER TABLE ${item.table} ADD COLUMN ${item.column} ${item.type}`);
        console.log(`✅ Added ${item.column} to ${item.table}`);
      } catch (e) {
        if (e.code === 'ER_DUP_FIELDNAME') {
          console.log(`ℹ️ ${item.column} already exists in ${item.table}`);
        } else {
          console.error(`❌ Error adding ${item.column}:`, e.message);
        }
      }
    }

    console.log('Done!');
  } catch (error) {
    console.error('Connection failed:', error.message);
  } finally {
    if (connection) await connection.end();
  }
}

fixDatabase();
