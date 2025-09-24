import { createSlice, createAsyncThunk } from '@reduxjs/toolkit';
import axios from 'axios';

interface BookingState {
  bookings: any[];
  currentBooking: any | null;
  loading: boolean;
  error: string | null;
}

const initialState: BookingState = {
  bookings: [],
  currentBooking: null,
  loading: false,
  error: null
};

export const createBooking = createAsyncThunk(
  'booking/create',
  async (bookingData: {
    type: string;
    details: any;
    totalAmount: number;
  }) => {
    const response = await axios.post('/api/bookings', bookingData);
    return response.data;
  }
);

export const fetchUserBookings = createAsyncThunk(
  'booking/fetchUserBookings',
  async () => {
    const response = await axios.get('/api/bookings/user');
    return response.data;
  }
);

export const updateBookingStatus = createAsyncThunk(
  'booking/updateStatus',
  async ({ bookingId, status }: { bookingId: string; status: string }) => {
    const response = await axios.patch(`/api/bookings/${bookingId}/status`, { status });
    return response.data;
  }
);

const bookingSlice = createSlice({
  name: 'booking',
  initialState,
  reducers: {
    clearCurrentBooking: (state) => {
      state.currentBooking = null;
    },
    clearError: (state) => {
      state.error = null;
    }
  },
  extraReducers: (builder) => {
    builder
      .addCase(createBooking.pending, (state) => {
        state.loading = true;
        state.error = null;
      })
      .addCase(createBooking.fulfilled, (state, action) => {
        state.loading = false;
        state.currentBooking = action.payload;
        state.bookings.unshift(action.payload);
      })
      .addCase(createBooking.rejected, (state, action) => {
        state.loading = false;
        state.error = action.error.message || 'Booking creation failed';
      })
      .addCase(fetchUserBookings.pending, (state) => {
        state.loading = true;
        state.error = null;
      })
      .addCase(fetchUserBookings.fulfilled, (state, action) => {
        state.loading = false;
        state.bookings = action.payload;
      })
      .addCase(fetchUserBookings.rejected, (state, action) => {
        state.loading = false;
        state.error = action.error.message || 'Failed to fetch bookings';
      })
      .addCase(updateBookingStatus.fulfilled, (state, action) => {
        state.bookings = state.bookings.map(booking =>
          booking._id === action.payload._id ? action.payload : booking
        );
        if (state.currentBooking?._id === action.payload._id) {
          state.currentBooking = action.payload;
        }
      });
  }
});

export const { clearCurrentBooking, clearError } = bookingSlice.actions;
export default bookingSlice.reducer;
