import { Routes, Route, Navigate } from 'react-router-dom';
import { useSelector } from 'react-redux';
import Layout from '../components/Layout';
import Home from '../pages/Home';
import Login from '../pages/Login';
import Register from '../pages/Register';
import BookingSearch from '../pages/BookingSearch';
import BookingDetails from '../pages/BookingDetails';
import Profile from '../pages/Profile';
import Chat from '../pages/Chat';
import AdminDashboard from '../pages/AdminDashboard';
import { RootState } from '../redux/store';

const AppRoutes = () => {
  const { isAuthenticated, user } = useSelector((state: RootState) => state.auth);

  const PrivateRoute = ({ children }: { children: React.ReactNode }) => {
    return isAuthenticated ? <>{children}</> : <Navigate to="/login" />;
  };

  const AdminRoute = ({ children }: { children: React.ReactNode }) => {
    return isAuthenticated && user?.role === 'admin' ? (
      <>{children}</>
    ) : (
      <Navigate to="/" />
    );
  };

  return (
    <Routes>
      <Route path="/" element={<Layout />}>
        {/* Public Routes */}
        <Route index element={<Home />} />
        <Route path="login" element={<Login />} />
        <Route path="register" element={<Register />} />

        {/* Protected Routes */}
        <Route
          path="search"
          element={
            <PrivateRoute>
              <BookingSearch />
            </PrivateRoute>
          }
        />
        <Route
          path="booking/:id"
          element={
            <PrivateRoute>
              <BookingDetails />
            </PrivateRoute>
          }
        />
        <Route
          path="profile"
          element={
            <PrivateRoute>
              <Profile />
            </PrivateRoute>
          }
        />
        <Route
          path="chat"
          element={
            <PrivateRoute>
              <Chat />
            </PrivateRoute>
          }
        />

        {/* Admin Routes */}
        <Route
          path="admin"
          element={
            <AdminRoute>
              <AdminDashboard />
            </AdminRoute>
          }
        />

        {/* Catch all */}
        <Route path="*" element={<Navigate to="/" />} />
      </Route>
    </Routes>
  );
};

export default AppRoutes;
