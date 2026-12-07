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

const FLOW = ['Requested', 'Accepted', 'On the way', 'In Progress', 'Completed'];

function Skeleton() {
  return (
    <div className="grid gap-4 md:grid-cols-5">
      <div className="card h-96 animate-pulse md:col-span-3" />
      <div className="card h-96 animate-pulse md:col-span-2" />
    </div>
  );
}

function Info({ label, children, wide }) {
  return (
    <div className={`rounded-xl bg-slate-50 px-4 py-3 ${wide ? 'col-span-2' : ''}`}>
      <dt className="text-[11px] font-semibold uppercase tracking-wider text-ink/45">{label}</dt>
      <dd className="mt-0.5 text-sm font-semibold">{children}</dd>
    </div>
  );
}

function Person({ role, name, empty }) {
  return (
    <div className="flex items-center gap-3 rounded-xl bg-slate-50 px-4 py-3">
      <span className={`grid h-10 w-10 shrink-0 place-items-center rounded-full font-bold ${name ? 'bg-linear-to-br from-pine to-pine-light text-white' : 'bg-slate-200 text-slate-400'}`}>
        {name ? name.charAt(0).toUpperCase() : '?'}
      </span>
      <div className="min-w-0">
        <p className="text-[11px] font-semibold uppercase tracking-wider text-ink/45">{role}</p>
        <p className="truncate text-sm font-semibold">{name || empty}</p>
      </div>
    </div>
  );
}

function Tracker({ status }) {
  if (status === 'Cancelled') {
    return (
      <div className="mb-6 flex items-center gap-3 rounded-xl border border-red-200 bg-red-50 px-4 py-3 text-sm font-semibold text-red-700">
        <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round"><circle cx="12" cy="12" r="9" /><path d="M15 9l-6 6M9 9l6 6" /></svg>
        This booking was cancelled.
      </div>
    );
  }
  const current = FLOW.indexOf(status);
  return (
    <ol className="mb-7 flex items-start">
      {FLOW.map((s, i) => {
        const done = i < current;
        const active = i === current;
        return (
          <li key={s} className="relative flex flex-1 flex-col items-center text-center">
            {i > 0 && <span className={`absolute left-[-50%] top-4 h-0.5 w-full ${i <= current ? 'bg-pine' : 'bg-slate-200'}`} />}
            <span
              className={`relative z-10 grid h-8 w-8 place-items-center rounded-full text-xs font-bold transition ${
                done ? 'bg-pine text-white' : active ? 'bg-saffron text-ink ring-4 ring-saffron/30' : 'bg-slate-100 text-slate-400'
              }`}
            >
              {done ? (
                <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="3" strokeLinecap="round" strokeLinejoin="round"><path d="M5 13l4 4L19 7" /></svg>
              ) : (
                i + 1
              )}
            </span>
            <span className={`mt-2 px-0.5 text-[11px] font-semibold leading-tight ${i <= current ? 'text-pine' : 'text-slate-400'}`}>{s}</span>
          </li>
        );
      })}
    </ol>
  );
}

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

  if (!booking) return error ? <Alert message={error} /> : <Skeleton />;

  const actions = ACTIONS[user.role]?.[booking.status] || [];
  // A provider may only act on open requests or on jobs assigned to them.
  const canAct = user.role === 'customer' || (user.role === 'provider' && (booking.status === 'Requested' || booking.provider?._id === user._id));

  return (
    <div className="grid gap-5 md:grid-cols-5">
      {/* Main card */}
      <div className="card fade-in overflow-hidden p-0 md:col-span-3">
        <div className="relative overflow-hidden bg-linear-to-br from-pine to-pine-light p-6 text-white">
          <div className="absolute -right-10 -top-10 h-40 w-40 rounded-full bg-saffron/30 blur-3xl" />
          <div className="relative flex flex-wrap items-start justify-between gap-3">
            <div>
              <p className="text-xs font-semibold uppercase tracking-wider text-white/60">Booking</p>
              <h1 className="font-display text-3xl font-extrabold">{booking.trackingId}</h1>
              <p className="mt-1 text-sm text-white/80">{booking.service?.name}</p>
            </div>
            <div className="text-right">
              <StatusBadge status={booking.status} />
              <p className="mt-3 text-xs text-white/60">Price (simulated)</p>
              <p className="font-display text-2xl font-extrabold text-saffron">Rs. {booking.price}</p>
            </div>
          </div>
        </div>

        <div className="p-6">
          <Alert message={error} />
          <Tracker status={booking.status} />

          <div className="mb-3 grid gap-3 sm:grid-cols-2">
            <Person role="Customer" name={booking.customer?.name} />
            <Person role="Provider" name={booking.provider?.name} empty="Waiting for a provider" />
          </div>

          <dl className="grid grid-cols-2 gap-3">
            <Info label="Scheduled">{new Date(booking.scheduledAt).toLocaleString()}</Info>
            <Info label="Area">{booking.area}</Info>
            <Info label="Address" wide>{booking.address}</Info>
            {booking.notes && <Info label="Notes" wide><span className="font-normal">{booking.notes}</span></Info>}
          </dl>

          {canAct && actions.length > 0 && (
            <div className="mt-6 flex flex-wrap gap-3 border-t border-slate-100 pt-5">
              {actions.map((a) => (
                <button key={a} disabled={busy} onClick={() => change(a)} className={a === 'Cancelled' ? 'btn-danger' : 'btn'}>
                  {busy && <span className="h-4 w-4 animate-spin rounded-full border-2 border-white/40 border-t-white" />}
                  {a === 'Accepted' ? 'Accept job' : a === 'Cancelled' ? 'Cancel booking' : `Mark as ${a}`}
                </button>
              ))}
            </div>
          )}
        </div>
      </div>

      {/* Status history */}
      <div className="card fade-in h-fit md:col-span-2">
        <h2 className="mb-5 flex items-center gap-2 font-display text-lg font-extrabold text-pine">
          Status history
          <span className="relative flex h-2 w-2">
            <span className="absolute inline-flex h-full w-full animate-ping rounded-full bg-emerald-400 opacity-70" />
            <span className="relative inline-flex h-2 w-2 rounded-full bg-emerald-500" />
          </span>
        </h2>
        <ol className="space-y-5 border-l-2 border-pine-soft pl-6">
          {booking.statusHistory.map((h, i) => {
            const last = i === booking.statusHistory.length - 1;
            return (
              <li key={i} className="relative">
                <span className={`absolute -left-[31px] top-1 h-3 w-3 rounded-full ring-4 ring-white ${last ? 'bg-saffron' : 'bg-pine'}`} />
                <p className="text-sm font-bold">{h.status}</p>
                <p className="text-xs text-ink/50">{new Date(h.at).toLocaleString()} · {h.changedBy?.name || h.role}</p>
                {h.note && <p className="mt-1 rounded-lg bg-slate-50 px-2.5 py-1.5 text-xs text-ink/70">{h.note}</p>}
              </li>
            );
          })}
        </ol>
      </div>
    </div>
  );
}