import { useEffect, useState } from 'react';
import api from '../../api/axios';
import VerifiedBadge from '../../components/VerifiedBadge';

const AVATARS = [
  'from-pine to-pine-light',
  'from-saffron to-amber-300 text-ink',
  'from-teal-600 to-emerald-400',
  'from-indigo-600 to-sky-400',
  'from-rose-500 to-orange-400',
];

const avatarFor = (name = '') => AVATARS[(name.charCodeAt(0) || 0) % AVATARS.length];

function Skeleton() {
  return (
    <div className="grid gap-4 sm:grid-cols-2">
      {[1, 2, 3, 4].map((i) => (
        <div key={i} className="card animate-pulse">
          <div className="flex items-center gap-4">
            <div className="h-14 w-14 rounded-2xl bg-slate-200" />
            <div className="flex-1 space-y-2">
              <div className="h-4 w-1/2 rounded bg-slate-200" />
              <div className="h-3 w-1/3 rounded bg-slate-100" />
            </div>
          </div>
          <div className="mt-4 h-3 w-full rounded bg-slate-100" />
          <div className="mt-2 h-3 w-2/3 rounded bg-slate-100" />
        </div>
      ))}
    </div>
  );
}

export default function Providers() {
  const [services, setServices] = useState([]);
  const [providers, setProviders] = useState(null);
  const [filters, setFilters] = useState({ service: '', area: '' });

  useEffect(() => { api.get('/services').then((r) => setServices(r.data)); }, []);
  useEffect(() => {
    const params = Object.fromEntries(Object.entries(filters).filter(([, v]) => v));
    api.get('/providers', { params }).then((r) => setProviders(r.data));
  }, [filters]);

  const hasFilters = filters.service || filters.area;

  return (
    <div>
      {/* Hero header */}
      <div className="relative mb-6 overflow-hidden rounded-3xl bg-linear-to-br from-pine to-pine-light p-6 text-white shadow-xl shadow-pine/20 sm:p-8">
        <div className="absolute -right-12 -top-12 h-48 w-48 rounded-full bg-saffron/30 blur-3xl" />
        <div className="absolute -bottom-16 left-1/3 h-40 w-40 rounded-full bg-emerald-300/20 blur-3xl" />
        <div
          className="absolute inset-0 opacity-15"
          style={{ backgroundImage: 'radial-gradient(rgba(255,255,255,.8) 1px, transparent 1px)', backgroundSize: '22px 22px' }}
        />
        <div className="relative">
          <span className="inline-flex items-center gap-1.5 rounded-full bg-white/15 px-3 py-1 text-xs font-semibold backdrop-blur">
            <svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round"><path d="M12 3l7 3v5c0 4.5-3 8.2-7 10-4-1.8-7-5.5-7-10V6l7-3zM9 12l2 2 4-4" /></svg>
            Document-checked professionals
          </span>
          <h1 className="mt-3 font-display text-3xl font-extrabold sm:text-4xl">Verified providers</h1>
          <p className="mt-1 max-w-md text-sm text-white/75">Find trusted experts near you for any service.</p>
        </div>
      </div>

      {/* Filters */}
      <div className="card mb-6 grid gap-3 p-4 sm:grid-cols-2">
        <div className="relative">
          <svg className="pointer-events-none absolute left-3.5 top-1/2 -translate-y-1/2 text-slate-400" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M14.5 3h-5l-1 3H5a2 2 0 0 0-2 2v9a2 2 0 0 0 2 2h14a2 2 0 0 0 2-2V8a2 2 0 0 0-2-2h-3.5l-1-3z" /></svg>
          <select className="input pl-10" aria-label="Service" value={filters.service} onChange={(e) => setFilters({ ...filters, service: e.target.value })}>
            <option value="">All services</option>
            {services.map((s) => <option key={s._id} value={s._id}>{s.name}</option>)}
          </select>
        </div>
        <div className="relative">
          <svg className="pointer-events-none absolute left-3.5 top-1/2 -translate-y-1/2 text-slate-400" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M12 21s7-5.5 7-11a7 7 0 1 0-14 0c0 5.5 7 11 7 11z" /><circle cx="12" cy="10" r="2.5" /></svg>
          <input className="input pl-10" aria-label="Area" placeholder="Area (exact match)" value={filters.area} onChange={(e) => setFilters({ ...filters, area: e.target.value })} />
        </div>
      </div>

      {/* Result count */}
      {providers && (
        <div className="mb-4 flex items-center justify-between">
          <p className="text-sm text-ink/60">
            <b className="text-pine">{providers.length}</b> provider{providers.length === 1 ? '' : 's'} found
          </p>
          {hasFilters && (
            <button className="cursor-pointer text-sm font-semibold text-pine underline decoration-saffron decoration-2 underline-offset-4" onClick={() => setFilters({ service: '', area: '' })}>
              Clear filters
            </button>
          )}
        </div>
      )}

      {/* Content */}
      {!providers ? (
        <Skeleton />
      ) : providers.length === 0 ? (
        <div className="card fade-in flex flex-col items-center py-14 text-center">
          <span className="grid h-16 w-16 place-items-center rounded-2xl bg-pine-soft text-pine">
            <svg width="30" height="30" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.7" strokeLinecap="round" strokeLinejoin="round"><circle cx="11" cy="11" r="7" /><path d="M21 21l-4.3-4.3" /></svg>
          </span>
          <h2 className="mt-4 text-xl font-extrabold text-pine">No providers found</h2>
          <p className="mt-1 max-w-xs text-sm text-ink/60">No verified providers match these filters. Try another service or area.</p>
          {hasFilters && (
            <button className="btn-ghost mt-5" onClick={() => setFilters({ service: '', area: '' })}>Clear filters</button>
          )}
        </div>
      ) : (
        <div className="grid gap-4 sm:grid-cols-2">
          {providers.map((p, i) => (
            <div
              key={p._id}
              style={{ animationDelay: `${Math.min(i, 8) * 60}ms` }}
              className="card card-hover fade-in group relative overflow-hidden"
            >
              <div className="absolute inset-x-0 top-0 h-1 bg-linear-to-r from-pine via-pine-light to-saffron opacity-0 transition group-hover:opacity-100" />

              <div className="flex items-start gap-4">
                <span className={`grid h-14 w-14 shrink-0 place-items-center rounded-2xl bg-linear-to-br font-display text-2xl font-extrabold text-white shadow-md ${avatarFor(p.user?.name)}`}>
                  {p.user?.name?.charAt(0).toUpperCase() || '?'}
                </span>
                <div className="min-w-0 flex-1">
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <h2 className="truncate font-display text-lg font-extrabold">{p.user?.name}</h2>
                    <VerifiedBadge />
                  </div>
                  <div className="mt-2 flex flex-wrap gap-2">
                    {p.service?.name && <span className="badge">{p.service.name}</span>}
                    {p.area && (
                      <span className="inline-flex items-center gap-1 rounded-full bg-slate-100 px-2.5 py-0.5 text-xs font-semibold text-slate-600">
                        <svg width="11" height="11" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.4" strokeLinecap="round" strokeLinejoin="round"><path d="M12 21s7-5.5 7-11a7 7 0 1 0-14 0c0 5.5 7 11 7 11z" /><circle cx="12" cy="10" r="2.5" /></svg>
                        {p.area}
                      </span>
                    )}
                  </div>
                </div>
              </div>

              {p.bio && <p className="mt-4 line-clamp-3 text-sm leading-6 text-ink/75">{p.bio}</p>}
            </div>
          ))}
        </div>
      )}
    </div>
  );
}