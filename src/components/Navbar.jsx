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
    <header className="sticky top-0 z-40 border-b border-white/10 bg-pine/90 text-white shadow-lg shadow-pine/20 backdrop-blur-xl">
      <div className="mx-auto flex max-w-5xl flex-wrap items-center gap-x-6 gap-y-2 px-4 py-3">
        {/* Logo */}
        <Link to="/" className="group flex items-center gap-2.5">
          <span className="grid h-9 w-9 place-items-center rounded-xl bg-linear-to-br from-saffron to-amber-300 font-display text-lg font-extrabold text-ink shadow-lg shadow-saffron/30 transition group-hover:rotate-6">
            S
          </span>
          <span className="font-display text-xl font-extrabold tracking-tight">Sahulat</span>
        </Link>

        {/* Links */}
        <nav className="order-last flex w-full gap-1 overflow-x-auto sm:order-none sm:w-auto sm:flex-1">
          {user && LINKS[user.role].map(([to, label]) => (
            <NavLink
              key={to}
              to={to}
              end
              className={({ isActive }) =>
                `whitespace-nowrap rounded-full px-3.5 py-1.5 text-sm font-medium transition ${
                  isActive
                    ? 'bg-white/15 text-saffron shadow-inner'
                    : 'text-white/80 hover:bg-white/10 hover:text-white'
                }`
              }
            >
              {label}
            </NavLink>
          ))}
        </nav>

        {user ? (
          <div className="ml-auto flex items-center gap-3 text-sm">
            {/* Notifications */}
            <Link
              to="/notifications"
              aria-label="Notifications"
              className="relative grid h-9 w-9 place-items-center rounded-full bg-white/10 transition hover:bg-white/20"
            >
              <svg className="h-5 w-5" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round">
                <path d="M6 8a6 6 0 1 1 12 0c0 7 3 9 3 9H3s3-2 3-9" />
                <path d="M10.3 21a1.94 1.94 0 0 0 3.4 0" />
              </svg>
              {unread > 0 && (
                <span className="absolute -right-1 -top-1 grid min-w-5 place-items-center rounded-full bg-saffron px-1 text-[11px] font-bold leading-5 text-ink ring-2 ring-pine">
                  {unread}
                </span>
              )}
            </Link>

            {/* User chip */}
            <div className="hidden items-center gap-2.5 rounded-full bg-white/10 py-1 pl-1 pr-4 sm:flex">
              <span className="grid h-7 w-7 place-items-center rounded-full bg-saffron text-xs font-bold text-ink">
                {user.name?.charAt(0).toUpperCase()}
              </span>
              <span className="leading-tight">
                <span className="block text-sm font-semibold">{user.name}</span>
                <span className="block text-[11px] capitalize text-white/60">{user.role}</span>
              </span>
            </div>

            <button
              className="cursor-pointer rounded-full border border-white/20 px-4 py-1.5 text-sm font-medium transition hover:bg-white hover:text-pine"
              onClick={() => { logout(); navigate('/login'); }}
            >
              Log out
            </button>
          </div>
        ) : (
          <div className="ml-auto flex items-center gap-2 text-sm">
            <Link to="/login" className="rounded-full px-4 py-1.5 font-medium text-white/90 transition hover:bg-white/10">Log in</Link>
            <Link to="/signup" className="rounded-full bg-saffron px-4 py-1.5 font-bold text-ink shadow-md shadow-saffron/30 transition hover:-translate-y-0.5">Sign up</Link>
          </div>
        )}
      </div>
    </header>
  );
}