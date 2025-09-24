import Stripe from 'stripe';
import { Payment } from '../models/Payment';
import { Booking } from '../models/Booking';

const stripe = new Stripe(process.env.STRIPE_SECRET_KEY || '', {
  apiVersion: '2023-10-16'
});

export const processPayment = async (
  bookingId: string,
  token: string,
  amount: number
) => {
  try {
    // Create Stripe charge
    const charge = await stripe.charges.create({
      amount: amount * 100, // Stripe expects amount in cents
      currency: 'usd',
      source: token,
      description: `Payment for booking ${bookingId}`
    });

    // Create payment record
    const payment = new Payment({
      booking: bookingId,
      amount,
      status: 'completed',
      stripePaymentId: charge.id
    });
    await payment.save();

    // Update booking with payment reference
    await Booking.findByIdAndUpdate(bookingId, {
      payment: payment._id,
      status: 'confirmed'
    });

    return payment;
  } catch (error) {
    console.error('Payment processing error:', error);
    throw error;
  }
};

export const refundPayment = async (paymentId: string, amount?: number) => {
  try {
    const payment = await Payment.findById(paymentId);
    if (!payment || !payment.stripePaymentId) {
      throw new Error('Payment not found');
    }

    const refund = await stripe.refunds.create({
      charge: payment.stripePaymentId,
      amount: amount ? amount * 100 : undefined
    });

    payment.refundStatus = amount ? 'partial' : 'full';
    await payment.save();

    return refund;
  } catch (error) {
    console.error('Refund processing error:', error);
    throw error;
  }
};
