import mongoose from 'mongoose';
import { Room } from '../models/Room.js';

const mockRooms = [
  {
    number: '101',
    type: 'Standard',
    guestHouse: 'Mohan Nagar',
    price: 1000,
    available: true
  },
  {
    number: '102',
    type: 'Deluxe',
    guestHouse: 'Mohan Nagar',
    price: 1500,
    available: true
  },
  {
    number: '201',
    type: 'Suite',
    guestHouse: 'Steel House',
    price: 2000,
    available: true
  }
];

async function seedDatabase() {
  try {
    await mongoose.connect(process.env.NEXT_PUBLIC_MONGO_URL + '/sail_guesthouse');
    console.log('Connected to MongoDB');
    
    await Room.deleteMany({});
    console.log('Cleaned up existing rooms');
    
    await Room.insertMany(mockRooms);
    console.log('Added mock rooms');
    
    console.log('Database seeded successfully');
    process.exit(0);
  } catch (error) {
    console.error('Error seeding database:', error);
    process.exit(1);
  }
}

seedDatabase();