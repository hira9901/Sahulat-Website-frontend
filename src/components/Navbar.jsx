import { Link, NavLink, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import useLiveUpdates from '../hooks/useLiveUpdates';

const LINKS = {
  customer: [['/customer/new', 'Book a service'], ['/customer/bookings', 'My bookings'], ['/customer/providers', 'Providers']],
  provider: [['/provider', 'My jobs']],
  admin: [['/admin', 'Dashboard'], ['/admin/providers', 'Providers']],
};

export default function Navbar() {
  const { user, logout } = useAuth();
  const navigate = useNavigate();
  const [unread] = useLiveUpdates(!!user);

  return (
    <header className="bg-pine text-white">
      <div className="mx-auto flex max-w-5xl flex-wrap items-center gap-4 px-4 py-3">
        <Link to="/" className="font-display text-xl font-extrabold">Sahulat</Link>
        <nav className="flex flex-1 flex-wrap gap-4 text-sm">
          {user && LINKS[user.role].map(([to, label]) => (
            <NavLink key={to} to={to} className={({ isActive }) => (isActive ? 'font-semibold text-saffron' : 'opacity-90 hover:opacity-100')}>
              {label}
            </NavLink>
          ))}
        </nav>
        {user ? (
          <div className="flex items-center gap-4 text-sm">
            <Link to="/notifications" className="relative" aria-label="Notifications">
              Alerts
              {unread > 0 && (
                <span className="ml-1 rounded-full bg-saffron px-1.5 py-0.5 text-xs font-bold text-ink">{unread}</span>
              )}
            </Link>
            <span className="hidden sm:inline">{user.name} ({user.role})</span>
            <button className="cursor-pointer underline" onClick={() => { logout(); navigate('/login'); }}>Log out</button>
          </div>
        ) : (
          <div className="flex gap-4 text-sm">
            <Link to="/login">Log in</Link>
            <Link to="/signup">Sign up</Link>
          </div>
        )}
      </div>
    </header>
  );
}
