import { useState } from 'react';
import { useParams } from 'react-router-dom';
import api, { errMsg } from '../api/axios';
import { useAuth } from '../context/AuthContext';
import usePolling from '../hooks/usePolling';
import StatusBadge from '../components/StatusBadge';
import Alert from '../components/Alert';

// Which status buttons each role sees (the server re-checks every one).
const ACTIONS = {
  provider: { Requested: ['Accepted'], Accepted: ['On the way', 'Cancelled'], 'On the way': ['In Progress'], 'In Progress': ['Completed'] },
  customer: { Requested: ['Cancelled'], Accepted: ['Cancelled'] },
};

export default function BookingDetail() {
  const { id } = useParams();
  const { user } = useAuth();
  const [booking, setBooking] = useState(null);
  const [error, setError] = useState('');
  const [busy, setBusy] = useState(false);

  const load = () =>
    api.get(`/bookings/${id}`).then((r) => setBooking(r.data)).catch((e) => setError(errMsg(e)));

  usePolling(load, 5000, [id]); // live tracking

  const change = async (status) => {
    setBusy(true); setError('');
    try { await api.patch(`/bookings/${id}/status`, { status }); await load(); }
    catch (e) { setError(errMsg(e)); }
    finally { setBusy(false); }
  };

  if (!booking) return error ? <Alert message={error} /> : <p>Loading…</p>;

  const actions = ACTIONS[user.role]?.[booking.status] || [];
  // A provider may only act on open requests or on jobs assigned to them.
  const canAct = user.role === 'customer' || (user.role === 'provider' && (booking.status === 'Requested' || booking.provider?._id === user._id));

  return (
    <div className="grid gap-4 md:grid-cols-5">
      <div className="card md:col-span-3">
        <div className="mb-3 flex flex-wrap items-center justify-between gap-2">
          <h1 className="text-2xl font-bold">{booking.trackingId}</h1>
          <StatusBadge status={booking.status} />
        </div>
        <Alert message={error} />
        <dl className="grid grid-cols-2 gap-3 text-sm">
          <div><dt className="text-slate-500">Service</dt><dd className="font-medium">{booking.service?.name}</dd></div>
          <div><dt className="text-slate-500">Price (simulated)</dt><dd className="font-medium">Rs. {booking.price}</dd></div>
          <div><dt className="text-slate-500">Scheduled</dt><dd className="font-medium">{new Date(booking.scheduledAt).toLocaleString()}</dd></div>
          <div><dt className="text-slate-500">Area</dt><dd className="font-medium">{booking.area}</dd></div>
          <div className="col-span-2"><dt className="text-slate-500">Address</dt><dd className="font-medium">{booking.address}</dd></div>
          <div><dt className="text-slate-500">Customer</dt><dd className="font-medium">{booking.customer?.name}</dd></div>
          <div><dt className="text-slate-500">Provider</dt><dd className="font-medium">{booking.provider?.name || 'Waiting for a provider'}</dd></div>
          {booking.notes && <div className="col-span-2"><dt className="text-slate-500">Notes</dt><dd>{booking.notes}</dd></div>}
        </dl>

        {canAct && actions.length > 0 && (
          <div className="mt-5 flex flex-wrap gap-2">
            {actions.map((a) => (
              <button key={a} disabled={busy} onClick={() => change(a)} className={a === 'Cancelled' ? 'btn-danger' : 'btn'}>
                {a === 'Accepted' ? 'Accept job' : a === 'Cancelled' ? 'Cancel booking' : `Mark as ${a}`}
              </button>
            ))}
          </div>
        )}
      </div>

      <div className="card md:col-span-2">
        <h2 className="mb-3 text-lg font-bold">Status history</h2>
        <ol className="space-y-3 border-l-2 border-pine-soft pl-4">
          {booking.statusHistory.map((h, i) => (
            <li key={i}>
              <p className="text-sm font-semibold">{h.status}</p>
              <p className="text-xs text-slate-500">{new Date(h.at).toLocaleString()} · {h.changedBy?.name || h.role}</p>
              {h.note && <p className="text-xs">{h.note}</p>}
            </li>
          ))}
        </ol>
      </div>
    </div>
  );
}
