import mongoose, { Schema, Document } from 'mongoose';

export interface IBooking extends Document {
  employeeId: string;
  guestName?: string;
  guestAddress?: string;
  guestIdCard?: string;
  forwardedBy?: string;
  forwardedByRole?: string;
  approvedBy?: string;
  approvedByRole?: string;
  roomNumber: string;
  roomType: string;
  guestHouse: string;
  checkIn: Date;
  checkOut: Date;
  guests: number;
  adults: number;
  children: number;
  singleOccupancy: number;
  doubleOccupancy: number;
  status: string;
  totalAmount: number;
  mealTotal: number;
  paymentMethod: string;
  meals?: { date: string; mealId: number; price?: number }[];
  modificationCount?: number;
  modificationLog?: string;
  createdAt: Date;
}

const BookingSchema: Schema = new Schema({
  employeeId: { type: String, required: true },
  guestName: { type: String },
  guestAddress: { type: String },
  guestIdCard: { type: String },
  forwardedBy: { type: String },
  forwardedByRole: { type: String },
  approvedBy: { type: String },
  approvedByRole: { type: String },
  roomNumber: { type: String, required: true },
  roomType: { type: String },
  guestHouse: { type: String, required: true },
  checkIn: { type: Date, required: true },
  checkOut: { type: Date, required: true },
  guests: { type: Number, default: 1 },
  adults: { type: Number, default: 1 },
  children: { type: Number, default: 0 },
  singleOccupancy: { type: Number, default: 0 },
  doubleOccupancy: { type: Number, default: 0 },
  status: { type: String, default: 'confirmed' },
  totalAmount: { type: Number, required: true },
  mealTotal: { type: Number, default: 0 },
  paymentMethod: { type: String },
  meals: [{
    date: { type: String },
    mealId: { type: Number },
    price: { type: Number }
  }],
  modificationCount: { type: Number, default: 0 },
  modificationLog: { type: String },
  createdAt: { type: Date, default: Date.now }
});

export default mongoose.models.Booking || mongoose.model<IBooking>('Booking', BookingSchema);
