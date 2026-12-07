import { Routes, Route, Navigate, Link, useLocation } from 'react-router-dom';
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

function Loader() {
  return (
    <div className="grid min-h-screen place-items-center">
      <div className="flex flex-col items-center gap-5">
        <div className="relative grid h-16 w-16 place-items-center">
          <span className="absolute inset-0 animate-ping rounded-2xl bg-saffron/40" />
          <span className="relative grid h-16 w-16 place-items-center rounded-2xl bg-linear-to-br from-saffron to-amber-300 font-display text-3xl font-extrabold text-ink shadow-xl shadow-saffron/30">
            S
          </span>
        </div>
        <div className="text-center">
          <p className="font-display text-2xl font-extrabold text-pine">Sahulat</p>
          <p className="mt-1 text-sm text-ink/60">Getting things ready…</p>
        </div>
        <div className="h-1 w-32 overflow-hidden rounded-full bg-pine/10">
          <div className="h-full w-1/2 animate-pulse rounded-full bg-pine" />
        </div>
      </div>
    </div>
  );
}

function NotFound() {
  return (
    <div className="fade-in mx-auto max-w-md py-16 text-center">
      <p className="font-display text-8xl font-extrabold tracking-tight text-transparent bg-linear-to-br from-pine to-saffron bg-clip-text">
        404
      </p>
      <h1 className="mt-2 text-2xl font-extrabold text-pine">This page took a day off</h1>
      <p className="mt-2 text-sm text-ink/60">
        The page you're looking for doesn't exist or has been moved.
      </p>
      <Link to="/" className="btn mt-6">Take me home</Link>
    </div>
  );
}

function Footer() {
  return (
    <footer className="mt-10 border-t border-pine/10">
      <div className="mx-auto flex max-w-5xl flex-wrap items-center justify-between gap-2 px-4 py-6 text-xs text-ink/60">
        <p className="flex items-center gap-2">
          <span className="grid h-6 w-6 place-items-center rounded-lg bg-linear-to-br from-saffron to-amber-300 font-display text-xs font-extrabold text-ink">
            S
          </span>
          <span><b className="font-display text-sm text-pine">Sahulat</b> · Everyday services, made simple</span>
        </p>
        <p>© {new Date().getFullYear()} Sahulat. All rights reserved.</p>
      </div>
    </footer>
  );
}

export default function App() {
  const { loading } = useAuth();
  const { pathname } = useLocation();

  if (loading) return <Loader />;

  return (
    <div className="flex min-h-screen flex-col">
      <Navbar />
      <main key={pathname} className="fade-in mx-auto w-full max-w-5xl flex-1 px-4 py-8">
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
          <Route path="*" element={<NotFound />} />
        </Routes>
      </main>
      <Footer />
    </div>
  );
}