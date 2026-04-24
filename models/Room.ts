import mongoose from 'mongoose';

const roomSchema = new mongoose.Schema({
  number: { 
    type: String, 
    required: true, 
    unique: true 
  },
  type: { 
    type: String, 
    required: true,
    enum: ['Standard', 'Deluxe', 'Suite']
  },
  guestHouse: {
    type: String,
    required: true,
    enum: ['Mohan Nagar', 'Stainless House']
  },
  price: { 
    type: Number, 
    required: true 
  },
  available: { 
    type: Boolean, 
    default: true 
  }
});

export const Room = mongoose.models.Room || mongoose.model('Room', roomSchema);