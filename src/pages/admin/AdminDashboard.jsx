import { useState } from 'react';
import { Link } from 'react-router-dom';
import api from '../../api/axios';
import usePolling from '../../hooks/usePolling';
import StatusBadge from '../../components/StatusBadge';

const STATUSES = ['Requested', 'Accepted', 'On the way', 'In Progress', 'Completed', 'Cancelled'];

// Simple horizontal bars, no chart library needed.
function Bars({ title, rows }) {
  const max = Math.max(1, ...rows.map((r) => r.count));
  return (
    <div className="card">
      <h2 className="mb-3 font-bold">{title}</h2>
      {rows.length === 0 && <p className="text-sm text-slate-500">No data yet.</p>}
      <div className="space-y-2">
        {rows.map((r) => (
          <div key={r._id}>
            <div className="flex justify-between text-sm"><span>{r._id}</span><span className="font-semibold">{r.count}</span></div>
            <div className="h-2 rounded bg-pine-soft"><div className="h-2 rounded bg-pine" style={{ width: `${(r.count / max) * 100}%` }} /></div>
          </div>
        ))}
      </div>
    </div>
  );
}

export default function AdminDashboard() {
  const [stats, setStats] = useState(null);
  const [data, setData] = useState({ items: [], count: 0, pages: 1 });
  const [filters, setFilters] = useState({ search: '', status: '', area: '', category: '', from: '', to: '' });
  const [page, setPage] = useState(1);

  const set = (k, v) => { setFilters({ ...filters, [k]: v }); setPage(1); };

  usePolling(() => {
    api.get('/admin/stats').then((r) => setStats(r.data)).catch(() => {});
    const params = { ...Object.fromEntries(Object.entries(filters).filter(([, v]) => v)), page };
    api.get('/admin/bookings', { params }).then((r) => setData(r.data)).catch(() => {});
  }, 8000, [filters, page]);

  const byStatus = STATUSES.map((s) => ({ _id: s, count: stats?.byStatus.find((x) => x._id === s)?.count || 0 }));

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-end justify-between gap-3">
        <h1 className="text-2xl font-bold">Admin dashboard</h1>
        <div className="grid grid-cols-2 gap-3 text-right">
          <div><p className="text-xs text-slate-500">Total bookings</p><p className="font-display text-2xl font-bold">{stats?.total ?? '…'}</p></div>
          <div><p className="text-xs text-slate-500">Simulated revenue</p><p className="font-display text-2xl font-bold">Rs. {stats?.revenue ?? '…'}</p></div>
        </div>
      </div>

      <div className="grid gap-4 md:grid-cols-3">
        <Bars title="Bookings by status" rows={byStatus} />
        <Bars title="Bookings by category" rows={stats?.byCategory || []} />
        <Bars title="Bookings by area" rows={stats?.byArea || []} />
      </div>

      <section>
        <h2 className="mb-3 text-xl font-bold">All bookings</h2>
        <div className="mb-3 grid gap-2 sm:grid-cols-3 lg:grid-cols-6">
          <input className="input" aria-label="Search tracking ID" placeholder="Tracking ID" value={filters.search} onChange={(e) => set('search', e.target.value)} />
          <select className="input" aria-label="Status" value={filters.status} onChange={(e) => set('status', e.target.value)}>
            <option value="">All statuses</option>
            {STATUSES.map((s) => <option key={s}>{s}</option>)}
          </select>
          <select className="input" aria-label="Category" value={filters.category} onChange={(e) => set('category', e.target.value)}>
            <option value="">All categories</option>
            <option>Home</option>
            <option>Health</option>
          </select>
          <input className="input" aria-label="Area" placeholder="Area" value={filters.area} onChange={(e) => set('area', e.target.value)} />
          <input className="input" type="date" aria-label="From date" value={filters.from} onChange={(e) => set('from', e.target.value)} />
          <input className="input" type="date" aria-label="To date" value={filters.to} onChange={(e) => set('to', e.target.value)} />
        </div>

        <div className="card overflow-x-auto !p-0">
          <table className="w-full text-left text-sm">
            <thead className="bg-pine-soft"><tr>
              {['Tracking ID', 'Service', 'Customer', 'Provider', 'Area', 'Status', 'Price'].map((h) => <th key={h} className="px-3 py-2 font-semibold">{h}</th>)}
            </tr></thead>
            <tbody>
              {data.items.map((b) => (
                <tr key={b._id} className="border-t">
                  <td className="px-3 py-2"><Link to={`/bookings/${b._id}`} className="font-medium underline">{b.trackingId}</Link></td>
                  <td className="px-3 py-2">{b.service?.name}</td>
                  <td className="px-3 py-2">{b.customer?.name}</td>
                  <td className="px-3 py-2">{b.provider?.name || '-'}</td>
                  <td className="px-3 py-2">{b.area}</td>
                  <td className="px-3 py-2"><StatusBadge status={b.status} /></td>
                  <td className="px-3 py-2">Rs. {b.price}</td>
                </tr>
              ))}
              {data.items.length === 0 && <tr><td colSpan="7" className="px-3 py-6 text-center text-slate-500">No bookings match these filters.</td></tr>}
            </tbody>
          </table>
        </div>

        <div className="mt-3 flex items-center justify-between text-sm">
          <span>{data.count} bookings</span>
          <div className="flex items-center gap-2">
            <button className="btn-ghost" disabled={page <= 1} onClick={() => setPage(page - 1)}>Previous</button>
            <span>Page {page} of {data.pages || 1}</span>
            <button className="btn-ghost" disabled={page >= data.pages} onClick={() => setPage(page + 1)}>Next</button>
          </div>
        </div>
      </section>
    </div>
  );
}
