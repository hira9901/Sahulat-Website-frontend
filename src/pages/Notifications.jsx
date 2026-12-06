import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import api from '../api/axios';
import usePolling from '../hooks/usePolling';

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
      <div className="mb-4 flex items-center justify-between">
        <h1 className="text-2xl font-bold">Notifications ({data.unreadCount} unread)</h1>
        <button className="btn-ghost" onClick={readAll} disabled={!data.unreadCount}>Mark all as read</button>
      </div>
      {data.items.length === 0 && <p className="card text-sm">Nothing here yet. Updates about your bookings will appear here.</p>}
      <div className="space-y-2">
        {data.items.map((n) => (
          <button key={n._id} onClick={() => open(n)} className={`card block w-full cursor-pointer text-left ${n.isRead ? '' : 'border-saffron bg-amber-50'}`}>
            <p className="text-sm font-medium">{n.message}</p>
            <p className="text-xs text-slate-500">{new Date(n.createdAt).toLocaleString()}</p>
          </button>
        ))}
      </div>
    </div>
  );
}
