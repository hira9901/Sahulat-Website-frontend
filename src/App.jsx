import { Routes, Route, Navigate } from 'react-router-dom';
import { useAuth } from './context/AuthContext';
import Navbar from './components/Navbar';
import ProtectedRoute from './components/ProtectedRoute';
import Login from './pages/auth/Login';
import Signup from './pages/auth/Signup';
import NewBooking from './pages/customer/NewBooking';
import MyBookings from './pages/customer/MyBookings';
import Providers from './pages/customer/Providers';
import ProviderDashboard from './pages/provider/ProviderDashboard';
import AdminDashboard from './pages/admin/AdminDashboard';
import AdminProviders from './pages/admin/AdminProviders';
import BookingDetail from './pages/BookingDetail';
import Notifications from './pages/Notifications';

const HOME = { customer: '/customer/bookings', provider: '/provider', admin: '/admin' };

function Home() {
  const { user } = useAuth();
  return <Navigate to={user ? HOME[user.role] : '/login'} replace />;
}

export default function App() {
  const { loading } = useAuth();
  if (loading) return <p className="p-8 text-center text-sm">Loading…</p>;

  return (
    <>
      <Navbar />
      <main className="mx-auto max-w-5xl px-4 py-6">
        <Routes>
          <Route path="/" element={<Home />} />
          <Route path="/login" element={<Login />} />
          <Route path="/signup" element={<Signup />} />

          <Route path="/customer/new" element={<ProtectedRoute roles={['customer']}><NewBooking /></ProtectedRoute>} />
          <Route path="/customer/bookings" element={<ProtectedRoute roles={['customer']}><MyBookings /></ProtectedRoute>} />
          <Route path="/customer/providers" element={<ProtectedRoute roles={['customer']}><Providers /></ProtectedRoute>} />

          <Route path="/provider" element={<ProtectedRoute roles={['provider']}><ProviderDashboard /></ProtectedRoute>} />

          <Route path="/admin" element={<ProtectedRoute roles={['admin']}><AdminDashboard /></ProtectedRoute>} />
          <Route path="/admin/providers" element={<ProtectedRoute roles={['admin']}><AdminProviders /></ProtectedRoute>} />

          <Route path="/bookings/:id" element={<ProtectedRoute><BookingDetail /></ProtectedRoute>} />
          <Route path="/notifications" element={<ProtectedRoute><Notifications /></ProtectedRoute>} />
          <Route path="*" element={<p>Page not found.</p>} />
        </Routes>
      </main>
    </>
  );
}
