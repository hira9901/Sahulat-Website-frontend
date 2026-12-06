import { useState } from 'react';
import { Link } from 'react-router-dom';
import api from '../../api/axios';
import usePolling from '../../hooks/usePolling';
import StatusBadge from '../../components/StatusBadge';

export default function MyBookings() {
  const [bookings, setBookings] = useState(null);

  // Live status updates: refresh every 5 seconds.
  usePolling(() => api.get('/bookings').then((r) => setBookings(r.data)).catch(() => {}), 5000, []);

  if (!bookings) return <p>Loading…</p>;
  return (
    <div>
      <div className="mb-4 flex items-center justify-between">
        <h1 className="text-2xl font-bold">My bookings</h1>
        <Link to="/customer/new" className="btn">New booking</Link>
      </div>
      {bookings.length === 0 && <p className="card text-sm">No bookings yet. Book your first service to get started.</p>}
      <div className="space-y-3">
        {bookings.map((b) => (
          <Link key={b._id} to={`/bookings/${b._id}`} className="card flex flex-wrap items-center justify-between gap-2 hover:border-pine">
            <div>
              <p className="font-semibold">{b.service?.name} <span className="text-sm font-normal text-slate-500">{b.trackingId}</span></p>
              <p className="text-sm text-slate-600">{b.area} · {new Date(b.scheduledAt).toLocaleString()}</p>
            </div>
            <StatusBadge status={b.status} />
          </Link>
        ))}
      </div>
    </div>
  );
}
