import Database from 'better-sqlite3';
import path from 'path';
import bcrypt from 'bcryptjs';

const dbPath = path.join(process.cwd(), 'database.sqlite');
let db: Database.Database | null = null;

export function getDatabase() {
  if (!db) {
    db = new Database(dbPath);
    db.pragma('journal_mode = WAL');
    initializeTables();
    seedInitialData();
  }
  return db;
}

function initializeTables() {
  if (!db) return;

  // Create Users table
  db.exec(`
    CREATE TABLE IF NOT EXISTS users (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      employeeId TEXT UNIQUE NOT NULL,
      password TEXT NOT NULL,
      name TEXT NOT NULL,
      role TEXT NOT NULL DEFAULT 'employee' CHECK (role IN ('employee', 'admin')),
      createdAt DATETIME DEFAULT CURRENT_TIMESTAMP,
      updatedAt DATETIME DEFAULT CURRENT_TIMESTAMP
    )
  `);

  // Create Rooms table
  db.exec(`
    CREATE TABLE IF NOT EXISTS rooms (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      number TEXT UNIQUE NOT NULL,
      type TEXT NOT NULL CHECK (type IN ('Standard', 'Deluxe', 'Suite')),
      guestHouse TEXT NOT NULL CHECK (guestHouse IN ('Mohan Nagar', 'Stainless House')),
      price INTEGER NOT NULL,
      available BOOLEAN DEFAULT 1,
      createdAt DATETIME DEFAULT CURRENT_TIMESTAMP,
      updatedAt DATETIME DEFAULT CURRENT_TIMESTAMP
    )
  `);

  // Create Bookings table
  db.exec(`
    CREATE TABLE IF NOT EXISTS bookings (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      userId INTEGER NOT NULL,
      roomId INTEGER NOT NULL,
      checkIn DATE NOT NULL,
      checkOut DATE NOT NULL,
      guests INTEGER DEFAULT 1,
      status TEXT DEFAULT 'confirmed' CHECK (status IN ('pending', 'confirmed', 'cancelled')),
      totalAmount INTEGER NOT NULL,
      createdAt DATETIME DEFAULT CURRENT_TIMESTAMP,
      updatedAt DATETIME DEFAULT CURRENT_TIMESTAMP,
      FOREIGN KEY (userId) REFERENCES users(id),
      FOREIGN KEY (roomId) REFERENCES rooms(id)
    )
  `);

  // Create Meals table
  db.exec(`
    CREATE TABLE IF NOT EXISTS meals (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      name TEXT NOT NULL,
      description TEXT,
      price INTEGER NOT NULL,
      category TEXT NOT NULL CHECK (category IN ('breakfast', 'lunch', 'dinner', 'snacks')),
      available BOOLEAN DEFAULT 1,
      createdAt DATETIME DEFAULT CURRENT_TIMESTAMP
    )
  `);
}

async function seedInitialData() {
  if (!db) return;

  // Check if admin user already exists
  const adminExists = db.prepare('SELECT COUNT(*) as count FROM users WHERE role = ?').get('admin') as { count: number };
  
  if (adminExists.count === 0) {
    // Create default admin user
    const hashedPassword = await bcrypt.hash('admin123', 12);
    db.prepare(`
      INSERT INTO users (employeeId, password, name, role)
      VALUES (?, ?, ?, ?)
    `).run('ADMIN001', hashedPassword, 'System Administrator', 'admin');

    // Create sample employee
    const empPassword = await bcrypt.hash('emp123', 12);
    db.prepare(`
      INSERT INTO users (employeeId, password, name, role)
      VALUES (?, ?, ?, ?)
    `).run('EMP001', empPassword, 'John Doe', 'employee');

    console.log('✅ Default users created:');
    console.log('   Admin - ID: ADMIN001, Password: admin123');
    console.log('   Employee - ID: EMP001, Password: emp123');
  }

  // Check if rooms exist
  const roomsExist = db.prepare('SELECT COUNT(*) as count FROM rooms').get() as { count: number };
  
  if (roomsExist.count === 0) {
    // Seed sample rooms
    const rooms = [
      { number: '101', type: 'Standard', guestHouse: 'Mohan Nagar', price: 1500 },
      { number: '102', type: 'Deluxe', guestHouse: 'Mohan Nagar', price: 2000 },
      { number: '103', type: 'Suite', guestHouse: 'Mohan Nagar', price: 3000 },
      { number: '201', type: 'Standard', guestHouse: 'Stainless House', price: 1500 },
      { number: '202', type: 'Deluxe', guestHouse: 'Stainless House', price: 2000 },
      { number: '203', type: 'Suite', guestHouse: 'Stainless House', price: 3000 },
    ];

    const insertRoom = db.prepare(`
      INSERT INTO rooms (number, type, guestHouse, price, available)
      VALUES (?, ?, ?, ?, 1)
    `);

    rooms.forEach(room => {
      insertRoom.run(room.number, room.type, room.guestHouse, room.price);
    });

    console.log('✅ Sample rooms created');
  }

  // Seed sample meals
  const mealsExist = db.prepare('SELECT COUNT(*) as count FROM meals').get() as { count: number };
  
  if (mealsExist.count === 0) {
    const meals = [
      { name: 'South Indian Breakfast', description: 'Idli, Vada, Sambar, Chutney', price: 150, category: 'breakfast' },
      { name: 'Continental Breakfast', description: 'Bread, Butter, Jam, Fruits', price: 200, category: 'breakfast' },
      { name: 'Vegetarian Thali', description: 'Complete Indian vegetarian meal', price: 250, category: 'lunch' },
      { name: 'Non-Veg Curry', description: 'Chicken/Mutton curry with rice/roti', price: 300, category: 'lunch' },
      { name: 'Dinner Special', description: 'Chef special dinner combo', price: 280, category: 'dinner' },
      { name: 'Evening Snacks', description: 'Tea/Coffee with snacks', price: 100, category: 'snacks' },
    ];

    const insertMeal = db.prepare(`
      INSERT INTO meals (name, description, price, category, available)
      VALUES (?, ?, ?, ?, 1)
    `);

    meals.forEach(meal => {
      insertMeal.run(meal.name, meal.description, meal.price, meal.category);
    });

    console.log('✅ Sample meals created');
  }
}

// User operations
export const UserDB = {
  create: async (userData: { employeeId: string; password: string; name: string; role?: string }) => {
    const hashedPassword = await bcrypt.hash(userData.password, 12);
    const db = getDatabase();
    const result = db.prepare(`
      INSERT INTO users (employeeId, password, name, role)
      VALUES (?, ?, ?, ?)
    `).run(userData.employeeId, hashedPassword, userData.name, userData.role || 'employee');
    
    return { id: result.lastInsertRowid, ...userData, password: hashedPassword };
  },

  findByEmployeeId: (employeeId: string) => {
    const db = getDatabase();
    return db.prepare('SELECT * FROM users WHERE employeeId = ?').get(employeeId);
  },

  findById: (id: number) => {
    const db = getDatabase();
    return db.prepare('SELECT * FROM users WHERE id = ?').get(id);
  },

  verifyPassword: async (plainPassword: string, hashedPassword: string) => {
    return await bcrypt.compare(plainPassword, hashedPassword);
  },

  getAll: () => {
    const db = getDatabase();
    return db.prepare('SELECT id, employeeId, name, role, createdAt FROM users').all();
  }
};

// Room operations
export const RoomDB = {
  getAll: () => {
    const db = getDatabase();
    return db.prepare('SELECT * FROM rooms ORDER BY guestHouse, number').all();
  },

  findById: (id: number) => {
    const db = getDatabase();
    return db.prepare('SELECT * FROM rooms WHERE id = ?').get(id);
  },

  findByGuestHouse: (guestHouse: string) => {
    const db = getDatabase();
    return db.prepare('SELECT * FROM rooms WHERE guestHouse = ? ORDER BY number').all(guestHouse);
  },

  updateAvailability: (id: number, available: boolean) => {
    const db = getDatabase();
    return db.prepare('UPDATE rooms SET available = ? WHERE id = ?').run(available ? 1 : 0, id);
  },

  create: (roomData: { number: string; type: string; guestHouse: string; price: number }) => {
    const db = getDatabase();
    const result = db.prepare(`
      INSERT INTO rooms (number, type, guestHouse, price, available)
      VALUES (?, ?, ?, ?, 1)
    `).run(roomData.number, roomData.type, roomData.guestHouse, roomData.price);
    
    return { id: result.lastInsertRowid, ...roomData, available: true };
  }
};

// Booking operations
export const BookingDB = {
  create: (bookingData: { userId: number; roomId: number; checkIn: string; checkOut: string; guests: number; totalAmount: number }) => {
    const db = getDatabase();
    const result = db.prepare(`
      INSERT INTO bookings (userId, roomId, checkIn, checkOut, guests, totalAmount, status)
      VALUES (?, ?, ?, ?, ?, ?, 'confirmed')
    `).run(bookingData.userId, bookingData.roomId, bookingData.checkIn, bookingData.checkOut, bookingData.guests, bookingData.totalAmount);
    
    return { id: result.lastInsertRowid, ...bookingData, status: 'confirmed' };
  },

  getAll: () => {
    const db = getDatabase();
    return db.prepare(`
      SELECT b.*, u.name as userName, u.employeeId, r.number as roomNumber, r.type as roomType, r.guestHouse
      FROM bookings b
      JOIN users u ON b.userId = u.id
      JOIN rooms r ON b.roomId = r.id
      ORDER BY b.createdAt DESC
    `).all();
  },

  getByUserId: (userId: number) => {
    const db = getDatabase();
    return db.prepare(`
      SELECT b.*, r.number as roomNumber, r.type as roomType, r.guestHouse
      FROM bookings b
      JOIN rooms r ON b.roomId = r.id
      WHERE b.userId = ?
      ORDER BY b.createdAt DESC
    `).all(userId);
  }
};

// Meal operations
export const MealDB = {
  getAll: () => {
    const db = getDatabase();
    return db.prepare('SELECT * FROM meals WHERE available = 1 ORDER BY category, name').all();
  },

  getByCategory: (category: string) => {
    const db = getDatabase();
    return db.prepare('SELECT * FROM meals WHERE category = ? AND available = 1 ORDER BY name').all(category);
  }
};

export default getDatabase;