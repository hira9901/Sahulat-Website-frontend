import { useEffect, useState } from 'react';
import api from '../../api/axios';
import VerifiedBadge from '../../components/VerifiedBadge';

export default function Providers() {
  const [services, setServices] = useState([]);
  const [providers, setProviders] = useState(null);
  const [filters, setFilters] = useState({ service: '', area: '' });

  useEffect(() => { api.get('/services').then((r) => setServices(r.data)); }, []);
  useEffect(() => {
    const params = Object.fromEntries(Object.entries(filters).filter(([, v]) => v));
    api.get('/providers', { params }).then((r) => setProviders(r.data));
  }, [filters]);

  return (
    <div>
      <h1 className="mb-4 text-2xl font-bold">Verified providers</h1>
      <div className="mb-4 grid gap-3 sm:grid-cols-2">
        <select className="input" aria-label="Service" value={filters.service} onChange={(e) => setFilters({ ...filters, service: e.target.value })}>
          <option value="">All services</option>
          {services.map((s) => <option key={s._id} value={s._id}>{s.name}</option>)}
        </select>
        <input className="input" aria-label="Area" placeholder="Area (exact match)" value={filters.area} onChange={(e) => setFilters({ ...filters, area: e.target.value })} />
      </div>
      {!providers ? <p>Loading…</p> : providers.length === 0 ? (
        <p className="card text-sm">No verified providers match these filters.</p>
      ) : (
        <div className="grid gap-3 sm:grid-cols-2">
          {providers.map((p) => (
            <div key={p._id} className="card">
              <div className="flex items-center justify-between">
                <h2 className="font-semibold">{p.user?.name}</h2>
                <VerifiedBadge />
              </div>
              <p className="text-sm text-slate-600">{p.service?.name} · {p.area}</p>
              {p.bio && <p className="mt-2 text-sm">{p.bio}</p>}
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
