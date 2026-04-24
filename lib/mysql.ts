import mysql from 'mysql2/promise';

// XAMPP MySQL connection configuration
const dbConfig = {
  host: '127.0.0.1',
  user: 'root',
  password: '', // Default XAMPP password is empty
  database: 'sail_guesthouse',
  port: 3306,
  connectionLimit: 10,
  acquireTimeout: 60000,
  timeout: 60000,
};

let pool: mysql.Pool | null = null;

declare global {
  var mysqlPool: mysql.Pool | undefined;
}

export async function getConnection() {
  if (global.mysqlPool) {
    pool = global.mysqlPool;
    return pool;
  }

  if (!pool) {
    pool = mysql.createPool(dbConfig);
    global.mysqlPool = pool;
    await initializeDatabase();
  }
  return pool;
}

async function initializeDatabase() {
  if (!pool) return;

  try {
    // Create database if it doesn't exist
    const connection = await mysql.createConnection({
      host: dbConfig.host,
      user: dbConfig.user,
      password: dbConfig.password,
      port: dbConfig.port,
    });

    await connection.execute('CREATE DATABASE IF NOT EXISTS sail_guesthouse');
    await connection.end();

    // Create tables
    await createTables();
    await seedData();

    console.log('✅ MySQL Database initialized successfully!');
  } catch (error) {
    console.error('❌ Database initialization failed:', error);
  }
}

async function createTables() {
  if (!pool) return;

  const tables = [
    // Users table
    `CREATE TABLE IF NOT EXISTS users (
      id INT AUTO_INCREMENT PRIMARY KEY,
      employeeId VARCHAR(50) UNIQUE NOT NULL,
      password VARCHAR(255) NOT NULL,
      name VARCHAR(100) NOT NULL,
      role ENUM('employee', 'admin') DEFAULT 'employee',
      createdAt TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
      updatedAt TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP
    )`,

    // Rooms table
    `CREATE TABLE IF NOT EXISTS rooms (
      id INT AUTO_INCREMENT PRIMARY KEY,
      number VARCHAR(20) UNIQUE NOT NULL,
      type ENUM('Standard', 'Deluxe', 'Suite') NOT NULL,
      guestHouse ENUM('Mohan Nagar', 'Stainless House') NOT NULL,
      price DECIMAL(10,2) NOT NULL,
      available BOOLEAN DEFAULT TRUE,
      createdAt TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
      updatedAt TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP
    )`,

    // Bookings table
    `CREATE TABLE IF NOT EXISTS bookings (
      id INT AUTO_INCREMENT PRIMARY KEY,
      displayBookingId VARCHAR(20),
      userId INT NOT NULL,
      roomId INT NOT NULL,
      checkIn DATE NOT NULL,
      checkOut DATE NOT NULL,
      guests INT DEFAULT 1,
      status ENUM('pending', 'confirmed', 'cancelled') DEFAULT 'confirmed',
      totalAmount DECIMAL(10,2) NOT NULL,
      createdAt TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
      updatedAt TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
      FOREIGN KEY (userId) REFERENCES users(id),
      FOREIGN KEY (roomId) REFERENCES rooms(id)
    )`,

    // Meals table
    `CREATE TABLE IF NOT EXISTS meals (
      id INT AUTO_INCREMENT PRIMARY KEY,
      name VARCHAR(100) NOT NULL,
      description TEXT,
      price DECIMAL(10,2) NOT NULL,
      category ENUM('breakfast', 'lunch', 'dinner', 'snacks') NOT NULL,
      available BOOLEAN DEFAULT TRUE,
      createdAt TIMESTAMP DEFAULT CURRENT_TIMESTAMP
    )`,

    // Boarding bookings table
    `CREATE TABLE IF NOT EXISTS boarding_bookings (
      id INT AUTO_INCREMENT PRIMARY KEY,
      displayBookingId VARCHAR(20),
      guest_name VARCHAR(100) NOT NULL,
      guest_id VARCHAR(100) NOT NULL,
      mobile_number VARCHAR(15) NOT NULL,
      address TEXT NOT NULL,
      meal_items TEXT NOT NULL,
      subtotal DECIMAL(10,2) NOT NULL,
      gst_total DECIMAL(10,2) NOT NULL,
      total_amount DECIMAL(10,2) NOT NULL,
      payment_method ENUM('cash', 'card') NOT NULL,
      status VARCHAR(50) DEFAULT 'confirmed',
      room_number VARCHAR(50),
      guest_house VARCHAR(100),
      number_of_days INT DEFAULT 1,
      booked_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
    )`
  ];

  for (const table of tables) {
    await pool.execute(table);
  }

  // Handle migrations for existing tables
  try {
    await pool.execute(`ALTER TABLE boarding_bookings ADD COLUMN room_number VARCHAR(50) AFTER status`);
    await pool.execute(`ALTER TABLE boarding_bookings ADD COLUMN guest_house VARCHAR(100) AFTER room_number`);
    await pool.execute(`ALTER TABLE boarding_bookings ADD COLUMN number_of_days INT DEFAULT 1 AFTER guest_house`);
    console.log('✅ Boarding bookings table migrated');
  } catch (e) {
    // Ignore if columns already exist
  }
}

async function seedData() {
  if (!pool) return;

  try {
    // Check if admin user exists
    const [adminExists] = await pool.execute(
      'SELECT COUNT(*) as count FROM users WHERE role = ?',
      ['admin']
    );

    if ((adminExists as any)[0].count === 0) {
      // Insert default users (passwords will be hashed in the API)
      const users = [
        ['ADMIN001', 'admin123', 'System Administrator', 'admin'],
        ['EMP001', 'emp123', 'John Doe', 'employee'],
        ['SAIL_ADMIN', 'SAIL@2025', 'SAIL Admin', 'admin'],
      ];

      const bcrypt = await import('bcryptjs');

      for (const user of users) {
        const hashedPassword = await bcrypt.default.hash(user[1] as string, 12);
        await pool.execute(
          'INSERT INTO users (employeeId, password, name, role) VALUES (?, ?, ?, ?)',
          [user[0], hashedPassword, user[2], user[3]]
        );
      }

      console.log('✅ Default users created');
    }

    // Check if rooms exist
    const [roomsExist] = await pool.execute('SELECT COUNT(*) as count FROM rooms');

    if ((roomsExist as any)[0].count === 0) {
      const rooms = [
        ['101', 'Standard', 'Mohan Nagar', 1500.00],
        ['102', 'Deluxe', 'Mohan Nagar', 2000.00],
        ['103', 'Suite', 'Mohan Nagar', 3000.00],
        ['201', 'Standard', 'Stainless House', 1500.00],
        ['202', 'Deluxe', 'Stainless House', 2000.00],
        ['203', 'Suite', 'Stainless House', 3000.00],
      ];

      for (const room of rooms) {
        await pool.execute(
          'INSERT INTO rooms (number, type, guestHouse, price) VALUES (?, ?, ?, ?)',
          room
        );
      }

      console.log('✅ Sample rooms created');
    }

    // Seed meals
    const [mealsExist] = await pool.execute('SELECT COUNT(*) as count FROM meals');

    if ((mealsExist as any)[0].count === 0) {
      const meals = [
        ['South Indian Breakfast', 'Idli, Vada, Sambar, Chutney', 150.00, 'breakfast'],
        ['Continental Breakfast', 'Bread, Butter, Jam, Fruits', 200.00, 'breakfast'],
        ['Vegetarian Thali', 'Complete Indian vegetarian meal', 250.00, 'lunch'],
        ['Non-Veg Curry', 'Chicken/Mutton curry with rice/roti', 300.00, 'lunch'],
        ['Dinner Special', 'Chef special dinner combo', 280.00, 'dinner'],
        ['Evening Snacks', 'Tea/Coffee with snacks', 100.00, 'snacks'],
      ];

      for (const meal of meals) {
        await pool.execute(
          'INSERT INTO meals (name, description, price, category) VALUES (?, ?, ?, ?)',
          meal
        );
      }

      console.log('✅ Sample meals created');
    }

  } catch (error) {
    console.error('Error seeding data:', error);
  }
}

// User operations
export const UserDB = {
  create: async (userData: { employeeId: string; password: string; name: string; role?: string }) => {
    const pool = await getConnection();
    const bcrypt = await import('bcryptjs');
    const hashedPassword = await bcrypt.default.hash(userData.password, 12);

    const [result] = await pool.execute(
      'INSERT INTO users (employeeId, password, name, role) VALUES (?, ?, ?, ?)',
      [userData.employeeId, hashedPassword, userData.name, userData.role || 'employee']
    );

    return { id: (result as any).insertId, ...userData };
  },

  findByEmployeeId: async (employeeId: string) => {
    const pool = await getConnection();
    const [rows] = await pool.execute('SELECT * FROM users WHERE employeeId = ?', [employeeId]);
    return (rows as any)[0] || null;
  },

  findById: async (id: number) => {
    const pool = await getConnection();
    const [rows] = await pool.execute('SELECT * FROM users WHERE id = ?', [id]);
    return (rows as any)[0] || null;
  },

  verifyPassword: async (plainPassword: string, hashedPassword: string) => {
    const bcrypt = await import('bcryptjs');
    return await bcrypt.default.compare(plainPassword, hashedPassword);
  },

  getAll: async () => {
    const pool = await getConnection();
    const [rows] = await pool.execute('SELECT id, employeeId, name, role, createdAt FROM users');
    return rows;
  }
};

// Room operations
export const RoomDB = {
  getAll: async () => {
    const pool = await getConnection();
    const [rows] = await pool.execute('SELECT * FROM rooms ORDER BY guestHouse, number');
    return rows;
  },

  findById: async (id: number) => {
    const pool = await getConnection();
    const [rows] = await pool.execute('SELECT * FROM rooms WHERE id = ?', [id]);
    return (rows as any)[0] || null;
  },

  findByGuestHouse: async (guestHouse: string) => {
    const pool = await getConnection();
    const [rows] = await pool.execute('SELECT * FROM rooms WHERE guestHouse = ? ORDER BY number', [guestHouse]);
    return rows;
  },

  updateAvailability: async (id: number, available: boolean) => {
    const pool = await getConnection();
    const [result] = await pool.execute('UPDATE rooms SET available = ? WHERE id = ?', [available, id]);
    return result;
  },

  create: async (roomData: { number: string; type: string; guestHouse: string; price: number }) => {
    const pool = await getConnection();
    const [result] = await pool.execute(
      'INSERT INTO rooms (number, type, guestHouse, price) VALUES (?, ?, ?, ?)',
      [roomData.number, roomData.type, roomData.guestHouse, roomData.price]
    );

    return { id: (result as any).insertId, ...roomData, available: true };
  }
};

// Booking operations
export const BookingDB = {
  create: async (bookingData: { userId: number; roomId: number; checkIn: string; checkOut: string; guests: number; totalAmount: number }) => {
    const pool = await getConnection();
    const [result] = await pool.execute(
      'INSERT INTO bookings (userId, roomId, checkIn, checkOut, guests, totalAmount) VALUES (?, ?, ?, ?, ?, ?)',
      [bookingData.userId, bookingData.roomId, bookingData.checkIn, bookingData.checkOut, bookingData.guests, bookingData.totalAmount]
    );

    return { id: (result as any).insertId, ...bookingData, status: 'confirmed' };
  },

  getAll: async () => {
    const pool = await getConnection();
    const [rows] = await pool.execute(`
      SELECT b.*, u.name as userName, u.employeeId, r.number as roomNumber, r.type as roomType, r.guestHouse
      FROM bookings b
      JOIN users u ON b.userId = u.id
      JOIN rooms r ON b.roomId = r.id
      ORDER BY b.createdAt DESC
    `);
    return rows;
  },

  getByUserId: async (userId: number) => {
    const pool = await getConnection();
    const [rows] = await pool.execute(`
      SELECT b.*, r.number as roomNumber, r.type as roomType, r.guestHouse
      FROM bookings b
      JOIN rooms r ON b.roomId = r.id
      WHERE b.userId = ?
      ORDER BY b.createdAt DESC
    `, [userId]);
    return rows;
  }
};

// Meal operations
export const MealDB = {
  getAll: async () => {
    const pool = await getConnection();
    const [rows] = await pool.execute('SELECT * FROM meals WHERE available = TRUE ORDER BY category, name');
    return rows;
  },

  getByCategory: async (category: string) => {
    const pool = await getConnection();
    const [rows] = await pool.execute('SELECT * FROM meals WHERE category = ? AND available = TRUE ORDER BY name', [category]);
    return rows;
  }
};

export default getConnection;
