import { Schema, model, Document } from 'mongoose';

export interface IBooking extends Document {
  user: Schema.Types.ObjectId;
  type: 'flight' | 'hotel' | 'package';
  details: {
    source?: string;
    destination?: string;
    checkIn?: Date;
    checkOut?: Date;
    passengers?: number;
    hotelName?: string;
    roomType?: string;
    packageName?: string;
  };
  status: 'pending' | 'confirmed' | 'cancelled';
  payment: Schema.Types.ObjectId;
  totalAmount: number;
}

const bookingSchema = new Schema<IBooking>({
  user: {
    type: Schema.Types.ObjectId,
    ref: 'User',
    required: true
  },
  type: {
    type: String,
    enum: ['flight', 'hotel', 'package'],
    required: true
  },
  details: {
    source: String,
    destination: String,
    checkIn: Date,
    checkOut: Date,
    passengers: Number,
    hotelName: String,
    roomType: String,
    packageName: String
  },
  status: {
    type: String,
    enum: ['pending', 'confirmed', 'cancelled'],
    default: 'pending'
  },
  payment: {
    type: Schema.Types.ObjectId,
    ref: 'Payment'
  },
  totalAmount: {
    type: Number,
    required: true
  }
}, {
  timestamps: true
});

export const Booking = model<IBooking>('Booking', bookingSchema);
