import { useState } from 'react';
import { Link } from 'react-router-dom';
import api from '../../api/axios';
import usePolling from '../../hooks/usePolling';
import StatusBadge from '../../components/StatusBadge';

function Skeleton() {
  return (
    <div className="space-y-3">
      {[1, 2, 3].map((i) => (
        <div key={i} className="card flex animate-pulse items-center gap-4">
          <div className="h-12 w-12 rounded-2xl bg-slate-200" />
          <div className="flex-1 space-y-2">
            <div className="h-4 w-1/3 rounded bg-slate-200" />
            <div className="h-3 w-1/2 rounded bg-slate-100" />
          </div>
          <div className="h-6 w-20 rounded-full bg-slate-200" />
        </div>
      ))}
    </div>
  );
}

export default function MyBookings() {
  const [bookings, setBookings] = useState(null);

  // Live status updates: refresh every 5 seconds.
  usePolling(() => api.get('/bookings').then((r) => setBookings(r.data)).catch(() => {}), 5000, []);

  return (
    <div>
      {/* Header */}
      <div className="mb-6 flex flex-wrap items-end justify-between gap-3">
        <div>
          <h1 className="page-title">My bookings</h1>
          <p className="mt-1 flex items-center gap-2 text-sm text-ink/60">
            <span className="relative flex h-2 w-2">
              <span className="absolute inline-flex h-full w-full animate-ping rounded-full bg-emerald-400 opacity-70" />
              <span className="relative inline-flex h-2 w-2 rounded-full bg-emerald-500" />
            </span>
            Live updates {bookings ? `· ${bookings.length} total` : ''}
          </p>
        </div>
        <Link to="/customer/new" className="btn-accent">
          <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round"><path d="M12 5v14M5 12h14" /></svg>
          New booking
        </Link>
      </div>

      {!bookings && <Skeleton />}

      {/* Empty state */}
      {bookings && bookings.length === 0 && (
        <div className="card fade-in flex flex-col items-center py-14 text-center">
          <span className="grid h-16 w-16 place-items-center rounded-2xl bg-pine-soft text-pine">
            <svg width="30" height="30" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.7" strokeLinecap="round" strokeLinejoin="round">
              <path d="M8 2v4M16 2v4M3 10h18M5 4h14a2 2 0 0 1 2 2v14a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V6a2 2 0 0 1 2-2z" />
            </svg>
          </span>
          <h2 className="mt-4 text-xl font-extrabold text-pine">No bookings yet</h2>
          <p className="mt-1 max-w-xs text-sm text-ink/60">Book your first service and verified providers near you will be alerted.</p>
          <Link to="/customer/new" className="btn mt-5">Book a service</Link>
        </div>
      )}

      {/* List */}
      {bookings && bookings.length > 0 && (
        <div className="space-y-3">
          {bookings.map((b, i) => (
            <Link
              key={b._id}
              to={`/bookings/${b._id}`}
              style={{ animationDelay: `${Math.min(i, 8) * 50}ms` }}
              className="card card-hover fade-in group flex flex-wrap items-center gap-4"
            >
              <span className="grid h-12 w-12 shrink-0 place-items-center rounded-2xl bg-linear-to-br from-pine to-pine-light font-display text-lg font-extrabold text-white shadow-md shadow-pine/20">
                {b.service?.name?.charAt(0).toUpperCase() || 'S'}
              </span>

              <div className="min-w-0 flex-1">
                <p className="flex flex-wrap items-center gap-2 font-bold">
                  {b.service?.name}
                  <span className="rounded-md bg-slate-100 px-1.5 py-0.5 text-[11px] font-semibold text-slate-500">{b.trackingId}</span>
                </p>
                <p className="mt-1 flex flex-wrap items-center gap-x-4 gap-y-1 text-sm text-ink/60">
                  <span className="inline-flex items-center gap-1.5">
                    <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M12 21s7-5.5 7-11a7 7 0 1 0-14 0c0 5.5 7 11 7 11z" /><circle cx="12" cy="10" r="2.5" /></svg>
                    {b.area}
                  </span>
                  <span className="inline-flex items-center gap-1.5">
                    <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><circle cx="12" cy="12" r="9" /><path d="M12 7v5l3 2" /></svg>
                    {new Date(b.scheduledAt).toLocaleString()}
                  </span>
                </p>
              </div>

              <div className="flex items-center gap-3">
                <StatusBadge status={b.status} />
                <svg className="text-slate-300 transition group-hover:translate-x-1 group-hover:text-pine" width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round"><path d="M9 6l6 6-6 6" /></svg>
              </div>
            </Link>
          ))}
        </div>
      )}
    </div>
  );
}