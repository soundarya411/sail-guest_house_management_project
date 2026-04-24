import mongoose from 'mongoose';

const boardingBookingSchema = new mongoose.Schema({
  guestName: {
    type: String,
    required: true
  },
  guestId: {
    type: String,
    required: true
  },
  mobileNumber: {
    type: String,
    required: true
  },
  address: {
    type: String,
    required: true
  },
  mealItems: [{
    name: String,
    basePrice: Number,
    gstAmount: Number,
    total: Number
  }],
  subtotal: {
    type: Number,
    required: true
  },
  gstTotal: {
    type: Number,
    required: true
  },
  totalAmount: {
    type: Number,
    required: true
  },
  paymentMethod: {
    type: String,
    enum: ['cash', 'card'],
    required: true
  },
  status: {
    type: String,
    default: 'confirmed'
  },
  roomNumber: String,
  guestHouse: String,
  numberOfDays: Number,
  displayBookingId: String,
  bookedAt: {
    type: Date,
    default: Date.now
  }
}, { timestamps: true });

const BoardingBooking = mongoose.models.BoardingBooking || mongoose.model('BoardingBooking', boardingBookingSchema);

export default BoardingBooking;
