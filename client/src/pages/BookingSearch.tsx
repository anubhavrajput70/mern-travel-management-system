import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import {
  Container,
  Paper,
  Typography,
  Box,
  TextField,
  Button,
  Grid,
  FormControl,
  InputLabel,
  Select,
  MenuItem,
  SelectChangeEvent,
} from '@mui/material';
import { DatePicker } from '@mui/x-date-pickers/DatePicker';
import { AdapterDateFns } from '@mui/x-date-pickers/AdapterDateFns';
import { LocalizationProvider } from '@mui/x-date-pickers/LocalizationProvider';

const BookingSearch = () => {
  const navigate = useNavigate();
  const [bookingType, setBookingType] = useState('flight');
  const [searchParams, setSearchParams] = useState({
    source: '',
    destination: '',
    checkIn: null as Date | null,
    checkOut: null as Date | null,
    passengers: '1',
  });

  const handleTypeChange = (event: SelectChangeEvent) => {
    setBookingType(event.target.value);
  };

  const handleChange = (event: React.ChangeEvent<HTMLInputElement>) => {
    setSearchParams({
      ...searchParams,
      [event.target.name]: event.target.value,
    });
  };

  const handleDateChange = (field: 'checkIn' | 'checkOut', value: Date | null) => {
    setSearchParams({
      ...searchParams,
      [field]: value,
    });
  };

  const handleSearch = () => {
    // Add search logic here
    // Navigate to results page with search params
    navigate('/search/results', { state: { bookingType, searchParams } });
  };

  return (
    <Container maxWidth="md">
      <Paper elevation={3} sx={{ p: 4 }}>
        <Typography variant="h4" gutterBottom>
          Search {bookingType.charAt(0).toUpperCase() + bookingType.slice(1)}s
        </Typography>

        <Box sx={{ mb: 3 }}>
          <FormControl fullWidth>
            <InputLabel>Booking Type</InputLabel>
            <Select
              value={bookingType}
              label="Booking Type"
              onChange={handleTypeChange}
            >
              <MenuItem value="flight">Flight</MenuItem>
              <MenuItem value="hotel">Hotel</MenuItem>
              <MenuItem value="package">Package</MenuItem>
            </Select>
          </FormControl>
        </Box>

        <Grid container spacing={3}>
          {(bookingType === 'flight' || bookingType === 'package') && (
            <>
              <Grid item xs={12} md={6}>
                <TextField
                  fullWidth
                  label="From"
                  name="source"
                  value={searchParams.source}
                  onChange={handleChange}
                />
              </Grid>
              <Grid item xs={12} md={6}>
                <TextField
                  fullWidth
                  label="To"
                  name="destination"
                  value={searchParams.destination}
                  onChange={handleChange}
                />
              </Grid>
            </>
          )}

          <Grid item xs={12} md={6}>
            <LocalizationProvider dateAdapter={AdapterDateFns}>
              <DatePicker
                label={bookingType === 'hotel' ? 'Check-in Date' : 'Departure Date'}
                value={searchParams.checkIn}
                onChange={(newValue) => handleDateChange('checkIn', newValue)}
                sx={{ width: '100%' }}
              />
            </LocalizationProvider>
          </Grid>

          {(bookingType === 'hotel' || bookingType === 'package') && (
            <Grid item xs={12} md={6}>
              <LocalizationProvider dateAdapter={AdapterDateFns}>
                <DatePicker
                  label="Check-out Date"
                  value={searchParams.checkOut}
                  onChange={(newValue) => handleDateChange('checkOut', newValue)}
                  sx={{ width: '100%' }}
                />
              </LocalizationProvider>
            </Grid>
          )}

          <Grid item xs={12} md={6}>
            <TextField
              fullWidth
              label="Passengers"
              name="passengers"
              type="number"
              InputProps={{ inputProps: { min: 1 } }}
              value={searchParams.passengers}
              onChange={handleChange}
            />
          </Grid>
        </Grid>

        <Box sx={{ mt: 4, textAlign: 'center' }}>
          <Button
            variant="contained"
            size="large"
            onClick={handleSearch}
            sx={{ minWidth: 200 }}
          >
            Search
          </Button>
        </Box>
      </Paper>
    </Container>
  );
};

export default BookingSearch;
