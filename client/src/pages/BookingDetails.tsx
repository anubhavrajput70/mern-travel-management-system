import { useEffect, useState } from 'react';
import { useParams } from 'react-router-dom';
import { useSelector } from 'react-redux';
import {
  Container,
  Paper,
  Typography,
  Box,
  Grid,
  Button,
  Chip,
  Divider,
  CircularProgress,
  Alert,
} from '@mui/material';
import axios from 'axios';
import { RootState } from '../redux/store';

interface BookingDetails {
  _id: string;
  type: 'flight' | 'hotel' | 'package';
  status: 'pending' | 'confirmed' | 'cancelled';
  details: {
    source?: string;
    destination?: string;
    checkIn?: string;
    checkOut?: string;
    passengers?: number;
    hotelName?: string;
    roomType?: string;
    packageName?: string;
  };
  totalAmount: number;
  createdAt: string;
}

const BookingDetails = () => {
  const { id } = useParams<{ id: string }>();
  const [booking, setBooking] = useState<BookingDetails | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const { token } = useSelector((state: RootState) => state.auth);

  useEffect(() => {
    const fetchBooking = async () => {
      try {
        const response = await axios.get(`/api/bookings/${id}`, {
          headers: { Authorization: `Bearer ${token}` },
        });
        setBooking(response.data);
      } catch (err) {
        setError('Failed to fetch booking details');
        console.error('Error fetching booking:', err);
      } finally {
        setLoading(false);
      }
    };

    fetchBooking();
  }, [id, token]);

  const handleCancel = async () => {
    try {
      await axios.patch(
        `/api/bookings/${id}/status`,
        { status: 'cancelled' },
        { headers: { Authorization: `Bearer ${token}` } }
      );
      setBooking((prev) => prev ? { ...prev, status: 'cancelled' } : null);
    } catch (err) {
      setError('Failed to cancel booking');
      console.error('Error cancelling booking:', err);
    }
  };

  if (loading) {
    return (
      <Box display="flex" justifyContent="center" mt={4}>
        <CircularProgress />
      </Box>
    );
  }

  if (error) {
    return (
      <Container maxWidth="md">
        <Alert severity="error" sx={{ mt: 4 }}>
          {error}
        </Alert>
      </Container>
    );
  }

  if (!booking) {
    return (
      <Container maxWidth="md">
        <Alert severity="info" sx={{ mt: 4 }}>
          Booking not found
        </Alert>
      </Container>
    );
  }

  return (
    <Container maxWidth="md">
      <Paper elevation={3} sx={{ p: 4, mt: 4 }}>
        <Box display="flex" justifyContent="space-between" alignItems="center" mb={3}>
          <Typography variant="h4">Booking Details</Typography>
          <Chip
            label={booking.status.toUpperCase()}
            color={
              booking.status === 'confirmed'
                ? 'success'
                : booking.status === 'cancelled'
                ? 'error'
                : 'warning'
            }
          />
        </Box>

        <Divider sx={{ mb: 3 }} />

        <Grid container spacing={3}>
          <Grid item xs={12} md={6}>
            <Typography variant="subtitle2" color="text.secondary">
              Booking Type
            </Typography>
            <Typography variant="body1" sx={{ mb: 2 }}>
              {booking.type.charAt(0).toUpperCase() + booking.type.slice(1)}
            </Typography>

            {booking.type === 'flight' && (
              <>
                <Typography variant="subtitle2" color="text.secondary">
                  Route
                </Typography>
                <Typography variant="body1" sx={{ mb: 2 }}>
                  {booking.details.source} → {booking.details.destination}
                </Typography>
              </>
            )}

            {booking.type === 'hotel' && (
              <>
                <Typography variant="subtitle2" color="text.secondary">
                  Hotel
                </Typography>
                <Typography variant="body1" sx={{ mb: 2 }}>
                  {booking.details.hotelName}
                </Typography>
              </>
            )}

            {booking.type === 'package' && (
              <>
                <Typography variant="subtitle2" color="text.secondary">
                  Package
                </Typography>
                <Typography variant="body1" sx={{ mb: 2 }}>
                  {booking.details.packageName}
                </Typography>
              </>
            )}
          </Grid>

          <Grid item xs={12} md={6}>
            <Typography variant="subtitle2" color="text.secondary">
              Check-in Date
            </Typography>
            <Typography variant="body1" sx={{ mb: 2 }}>
              {new Date(booking.details.checkIn || '').toLocaleDateString()}
            </Typography>

            {booking.details.checkOut && (
              <>
                <Typography variant="subtitle2" color="text.secondary">
                  Check-out Date
                </Typography>
                <Typography variant="body1" sx={{ mb: 2 }}>
                  {new Date(booking.details.checkOut).toLocaleDateString()}
                </Typography>
              </>
            )}

            <Typography variant="subtitle2" color="text.secondary">
              Passengers
            </Typography>
            <Typography variant="body1" sx={{ mb: 2 }}>
              {booking.details.passengers}
            </Typography>
          </Grid>

          <Grid item xs={12}>
            <Divider sx={{ my: 2 }} />
            <Box display="flex" justifyContent="space-between" alignItems="center">
              <div>
                <Typography variant="subtitle2" color="text.secondary">
                  Total Amount
                </Typography>
                <Typography variant="h5" color="primary">
                  ${booking.totalAmount}
                </Typography>
              </div>
              {booking.status === 'pending' && (
                <Button
                  variant="outlined"
                  color="error"
                  onClick={handleCancel}
                >
                  Cancel Booking
                </Button>
              )}
            </Box>
          </Grid>
        </Grid>
      </Paper>
    </Container>
  );
};

export default BookingDetails;
