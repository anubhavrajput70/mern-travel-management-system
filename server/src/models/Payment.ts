import { Schema, model, Document } from 'mongoose';

export interface IPayment extends Document {
  booking: Schema.Types.ObjectId;
  amount: number;
  currency: string;
  status: 'pending' | 'completed' | 'failed';
  stripePaymentId?: string;
  refundStatus?: 'none' | 'partial' | 'full';
}

const paymentSchema = new Schema<IPayment>({
  booking: {
    type: Schema.Types.ObjectId,
    ref: 'Booking',
    required: true
  },
  amount: {
    type: Number,
    required: true
  },
  currency: {
    type: String,
    default: 'USD'
  },
  status: {
    type: String,
    enum: ['pending', 'completed', 'failed'],
    default: 'pending'
  },
  stripePaymentId: String,
  refundStatus: {
    type: String,
    enum: ['none', 'partial', 'full'],
    default: 'none'
  }
}, {
  timestamps: true
});

export const Payment = model<IPayment>('Payment', paymentSchema);
