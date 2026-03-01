export interface APIResponse {
  success: boolean;
  error?: string;
  data?: any;
}

export interface BookingResponse {
  id: string;
  employeeId: string;
  roomId: string;
  checkIn: string;
  checkOut: string;
  status: 'pending' | 'confirmed' | 'cancelled';
}

export interface RoomResponse {
  id: string;
  number: string;
  type: string;
  guestHouse: string;
  price: number;
  available: boolean;
}