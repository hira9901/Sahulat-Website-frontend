import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import api from '../api/axios';
import usePolling from '../hooks/usePolling';

function timeAgo(date) {
  const s = Math.floor((Date.now() - new Date(date)) / 1000);
  if (s < 60) return 'Just now';
  const m = Math.floor(s / 60);
  if (m < 60) return `${m} min ago`;
  const h = Math.floor(m / 60);
  if (h < 24) return `${h} hr ago`;
  const d = Math.floor(h / 24);
  if (d < 7) return `${d} day${d > 1 ? 's' : ''} ago`;
  return new Date(date).toLocaleDateString();
}

const BellIcon = ({ size = 20 }) => (
  <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round">
    <path d="M6 8a6 6 0 1 1 12 0c0 7 3 9 3 9H3s3-2 3-9" />
    <path d="M10.3 21a1.94 1.94 0 0 0 3.4 0" />
  </svg>
);

export default function Notifications() {
  const [data, setData] = useState({ items: [], unreadCount: 0 });
  const navigate = useNavigate();

  const load = () => api.get('/notifications').then((r) => setData(r.data)).catch(() => {});
  usePolling(load, 5000, []);

  const open = async (n) => {
    if (!n.isRead) await api.patch(`/notifications/${n._id}/read`);
    if (n.booking) navigate(`/bookings/${n.booking}`);
    else load();
  };

  const readAll = async () => { await api.patch('/notifications/read-all'); load(); };

  return (
    <div className="mx-auto max-w-2xl">
      {/* Header */}
      <div className="mb-6 flex flex-wrap items-end justify-between gap-3">
        <div>
          <h1 className="page-title">Notifications</h1>
          <p className="mt-1 text-sm text-ink/60">
            {data.unreadCount > 0 ? (
              <><b className="text-pine">{data.unreadCount}</b> unread update{data.unreadCount === 1 ? '' : 's'}</>
            ) : (
              "You're all caught up"
            )}
          </p>
        </div>
        <button className="btn-ghost" onClick={readAll} disabled={!data.unreadCount}>
          <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.4" strokeLinecap="round" strokeLinejoin="round"><path d="M2 12l5 5L17 7M12 17l1 1L22 8" /></svg>
          Mark all as read
        </button>
      </div>

      {/* Empty state */}
      {data.items.length === 0 && (
        <div className="card fade-in flex flex-col items-center py-14 text-center">
          <span className="grid h-16 w-16 place-items-center rounded-2xl bg-pine-soft text-pine">
            <BellIcon size={30} />
          </span>
          <h2 className="mt-4 text-xl font-extrabold text-pine">Nothing here yet</h2>
          <p className="mt-1 max-w-xs text-sm text-ink/60">Updates about your bookings will appear here.</p>
        </div>
      )}

      {/* List */}
      <div className="space-y-3">
        {data.items.map((n, i) => (
          <button
            key={n._id}
            onClick={() => open(n)}
            style={{ animationDelay: `${Math.min(i, 8) * 40}ms` }}
            className={`card card-hover fade-in flex w-full cursor-pointer items-start gap-4 text-left ${
              n.isRead ? '' : 'border-saffron/60 bg-linear-to-r from-amber-50 to-white'
            }`}
          >
            <span className={`grid h-10 w-10 shrink-0 place-items-center rounded-xl ${n.isRead ? 'bg-slate-100 text-slate-400' : 'bg-saffron text-ink shadow-md shadow-saffron/30'}`}>
              <BellIcon size={18} />
            </span>
            <span className="min-w-0 flex-1">
              <span className={`block text-sm ${n.isRead ? 'font-medium text-ink/75' : 'font-bold'}`}>{n.message}</span>
              <span className="mt-1 block text-xs text-ink/50" title={new Date(n.createdAt).toLocaleString()}>{timeAgo(n.createdAt)}</span>
            </span>
            {!n.isRead && <span className="mt-2 h-2.5 w-2.5 shrink-0 rounded-full bg-saffron ring-4 ring-saffron/20" />}
          </button>
        ))}
      </div>
    </div>
  );
}