import { useNavigate } from 'react-router-dom';
import { useSelector } from 'react-redux';
import {
  Container,
  Typography,
  Box,
  Button,
  Grid,
  Card,
  CardContent,
  CardMedia,
} from '@mui/material';
import { RootState } from '../redux/store';

const featuredDestinations = [
  {
    title: 'Paris',
    image: '/images/paris.jpg',
    description: 'The City of Light awaits with its iconic landmarks and romantic atmosphere.',
  },
  {
    title: 'Tokyo',
    image: '/images/tokyo.jpg',
    description: 'Experience the perfect blend of tradition and modernity in Japan's capital.',
  },
  {
    title: 'New York',
    image: '/images/newyork.jpg',
    description: 'The city that never sleeps offers endless entertainment and cultural experiences.',
  },
];

const Home = () => {
  const navigate = useNavigate();
  const { isAuthenticated } = useSelector((state: RootState) => state.auth);

  return (
    <Container>
      {/* Hero Section */}
      <Box
        sx={{
          height: '60vh',
          display: 'flex',
          flexDirection: 'column',
          justifyContent: 'center',
          alignItems: 'center',
          textAlign: 'center',
          mb: 6,
        }}
      >
        <Typography
          component="h1"
          variant="h2"
          color="primary"
          gutterBottom
          sx={{ fontWeight: 'bold' }}
        >
          Your Journey Begins Here
        </Typography>
        <Typography variant="h5" color="text.secondary" paragraph>
          Discover amazing destinations and create unforgettable memories with our
          expertly curated travel experiences.
        </Typography>
        <Box sx={{ mt: 4 }}>
          <Button
            variant="contained"
            size="large"
            onClick={() => navigate(isAuthenticated ? '/search' : '/register')}
            sx={{ mr: 2 }}
          >
            {isAuthenticated ? 'Start Booking' : 'Join Now'}
          </Button>
          {!isAuthenticated && (
            <Button
              variant="outlined"
              size="large"
              onClick={() => navigate('/login')}
            >
              Sign In
            </Button>
          )}
        </Box>
      </Box>

      {/* Featured Destinations */}
      <Box sx={{ mb: 6 }}>
        <Typography
          component="h2"
          variant="h4"
          color="text.primary"
          gutterBottom
          sx={{ textAlign: 'center', mb: 4 }}
        >
          Featured Destinations
        </Typography>
        <Grid container spacing={4}>
          {featuredDestinations.map((destination) => (
            <Grid item key={destination.title} xs={12} md={4}>
              <Card sx={{ height: '100%' }}>
                <CardMedia
                  component="img"
                  height="200"
                  image={destination.image}
                  alt={destination.title}
                />
                <CardContent>
                  <Typography gutterBottom variant="h5" component="h3">
                    {destination.title}
                  </Typography>
                  <Typography variant="body2" color="text.secondary">
                    {destination.description}
                  </Typography>
                </CardContent>
              </Card>
            </Grid>
          ))}
        </Grid>
      </Box>

      {/* Features Section */}
      <Box sx={{ mb: 6 }}>
        <Typography
          component="h2"
          variant="h4"
          color="text.primary"
          gutterBottom
          sx={{ textAlign: 'center', mb: 4 }}
        >
          Why Choose Us
        </Typography>
        <Grid container spacing={4}>
          <Grid item xs={12} md={4}>
            <Box sx={{ textAlign: 'center' }}>
              <Typography variant="h6" gutterBottom>
                Best Prices Guaranteed
              </Typography>
              <Typography variant="body2" color="text.secondary">
                We offer competitive prices and price matching to ensure you get the
                best deals.
              </Typography>
            </Box>
          </Grid>
          <Grid item xs={12} md={4}>
            <Box sx={{ textAlign: 'center' }}>
              <Typography variant="h6" gutterBottom>
                24/7 Support
              </Typography>
              <Typography variant="body2" color="text.secondary">
                Our customer service team is always available to assist you with any
                queries.
              </Typography>
            </Box>
          </Grid>
          <Grid item xs={12} md={4}>
            <Box sx={{ textAlign: 'center' }}>
              <Typography variant="h6" gutterBottom>
                Flexible Booking
              </Typography>
              <Typography variant="body2" color="text.secondary">
                Change or cancel your bookings with ease and get instant
                confirmations.
              </Typography>
            </Box>
          </Grid>
        </Grid>
      </Box>
    </Container>
  );
};

export default Home;
