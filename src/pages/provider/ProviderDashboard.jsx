import { useEffect, useRef, useState } from 'react';
import { useForm } from 'react-hook-form';
import { Link } from 'react-router-dom';
import api, { errMsg } from '../../api/axios';
import usePolling from '../../hooks/usePolling';
import Alert from '../../components/Alert';
import StatusBadge from '../../components/StatusBadge';
import VerifiedBadge from '../../components/VerifiedBadge';

function Skeleton() {
  return (
    <div className="space-y-6">
      <div className="h-24 animate-pulse rounded-2xl bg-slate-200" />
      <div className="card h-72 animate-pulse" />
    </div>
  );
}

function Stat({ label, value, tone }) {
  return (
    <div className="card flex items-center gap-4 p-4">
      <span className={`grid h-12 w-12 place-items-center rounded-xl font-display text-2xl font-extrabold ${tone}`}>{value}</span>
      <p className="text-sm font-semibold text-ink/70">{label}</p>
    </div>
  );
}

function SectionTitle({ title, live }) {
  return (
    <h2 className="mb-4 flex items-center gap-2.5 font-display text-xl font-extrabold text-pine">
      {title}
      {live && (
        <span className="relative flex h-2 w-2">
          <span className="absolute inline-flex h-full w-full animate-ping rounded-full bg-emerald-400 opacity-70" />
          <span className="relative inline-flex h-2 w-2 rounded-full bg-emerald-500" />
        </span>
      )}
    </h2>
  );
}

export default function ProviderDashboard() {
  const [profile, setProfile] = useState(undefined); // undefined = loading, null = none yet
  const [services, setServices] = useState([]);
  const [openJobs, setOpenJobs] = useState([]);
  const [myJobs, setMyJobs] = useState([]);
  const [msg, setMsg] = useState({ text: '', type: 'error' });
  const fileRef = useRef();
  const { register, handleSubmit, reset, formState: { errors, isSubmitting } } = useForm();

  const loadProfile = () =>
    api.get('/providers/me').then((r) => {
      setProfile(r.data);
      if (r.data) reset({ service: r.data.service?._id, area: r.data.area, bio: r.data.bio });
    });

  useEffect(() => {
    api.get('/services').then((r) => setServices(r.data));
    loadProfile();
    // eslint-disable-next-line
  }, []);

  const approved = profile?.verificationStatus === 'approved';

  // Live job feed: new requests and my assigned jobs refresh every 5 seconds.
  usePolling(() => {
    api.get('/bookings').then((r) => setMyJobs(r.data)).catch(() => {});
    if (approved) api.get('/bookings', { params: { view: 'open' } }).then((r) => setOpenJobs(r.data)).catch(() => {});
  }, 5000, [approved]);

  const saveProfile = async (data) => {
    setMsg({ text: '' });
    try { await api.post('/providers/profile', data); await loadProfile(); setMsg({ text: 'Profile saved', type: 'ok' }); }
    catch (e) { setMsg({ text: errMsg(e), type: 'error' }); }
  };

  const upload = async () => {
    const files = fileRef.current.files;
    if (!files.length) return setMsg({ text: 'Choose at least one file', type: 'error' });
    const form = new FormData();
    [...files].forEach((f) => form.append('documents', f));
    try {
      await api.post('/providers/documents', form);
      fileRef.current.value = '';
      await loadProfile();
      setMsg({ text: 'Documents submitted for review', type: 'ok' });
    } catch (e) { setMsg({ text: errMsg(e), type: 'error' }); }
  };

  const accept = async (id) => {
    try { await api.patch(`/bookings/${id}/status`, { status: 'Accepted' }); setMsg({ text: 'Job accepted', type: 'ok' }); }
    catch (e) { setMsg({ text: errMsg(e), type: 'error' }); }
  };

  if (profile === undefined) return <Skeleton />;

  const activeJobs = myJobs.filter((b) => !['Completed', 'Cancelled'].includes(b.status)).length;
  const doneJobs = myJobs.filter((b) => b.status === 'Completed').length;

  return (
    <div className="space-y-8">
      {/* Header */}
      <div>
        <h1 className="page-title">Provider dashboard</h1>
        <p className="mt-1 text-sm text-ink/60">Manage your profile, verification and jobs in one place.</p>
      </div>

      {/* Stats */}
      <div className={`grid gap-4 ${approved ? 'sm:grid-cols-3' : 'sm:grid-cols-2'}`}>
        {approved && <Stat label="Open requests" value={openJobs.length} tone="bg-saffron/20 text-amber-700" />}
        <Stat label="Active jobs" value={activeJobs} tone="bg-pine-soft text-pine" />
        <Stat label="Completed" value={doneJobs} tone="bg-emerald-50 text-emerald-700" />
      </div>

      {/* Profile */}
      <section className="card fade-in p-6 sm:p-8">
        <div className="mb-5 flex flex-wrap items-center gap-3">
          <span className="grid h-11 w-11 place-items-center rounded-xl bg-linear-to-br from-pine to-pine-light text-white shadow-md shadow-pine/20">
            <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.9" strokeLinecap="round" strokeLinejoin="round"><circle cx="12" cy="8" r="4" /><path d="M4 21c0-4 3.6-7 8-7s8 3 8 7" /></svg>
          </span>
          <h2 className="font-display text-xl font-extrabold text-pine">Your provider profile</h2>
          {approved && <VerifiedBadge />}
          {profile && !approved && (
            <span className={`rounded-full px-2.5 py-1 text-xs font-semibold capitalize ring-1 ring-inset ${
              profile.verificationStatus === 'rejected' ? 'bg-red-50 text-red-700 ring-red-200' : 'bg-amber-50 text-amber-800 ring-amber-200'
            }`}>
              {profile.verificationStatus}
            </span>
          )}
        </div>

        {!profile && (
          <p className="mb-4 rounded-xl bg-pine-soft px-4 py-3 text-sm text-pine">
            Fill in your details below, then upload your documents to get verified.
          </p>
        )}
        {profile && !approved && profile.verificationStatus !== 'rejected' && (
          <p className="mb-4 rounded-xl bg-amber-50 px-4 py-3 text-sm text-amber-800">
            Your profile is waiting for approval. Open requests will appear here once you are verified.
          </p>
        )}
        {profile?.verificationStatus === 'rejected' && <Alert message={`Rejected: ${profile.rejectionReason}. Fix the issue and upload your documents again.`} />}
        <Alert message={msg.text} type={msg.type} />

        <form onSubmit={handleSubmit(saveProfile)} className="grid gap-5 sm:grid-cols-2">
          <div>
            <label className="label" htmlFor="service">Service you offer</label>
            <select id="service" className="input" {...register('service', { required: 'Choose a service' })}>
              <option value="">Select…</option>
              {services.map((s) => <option key={s._id} value={s._id}>{s.name}</option>)}
            </select>
            {errors.service && <p className="err">{errors.service.message}</p>}
          </div>
          <div>
            <label className="label" htmlFor="area">Area</label>
            <input id="area" className="input" placeholder="e.g. Gulshan" {...register('area', { required: 'Area is required' })} />
            {errors.area && <p className="err">{errors.area.message}</p>}
          </div>
          <div className="sm:col-span-2">
            <label className="label" htmlFor="bio">About you</label>
            <textarea id="bio" rows="3" className="input resize-none" placeholder="Tell customers about your experience…" {...register('bio')} />
          </div>
          <div className="sm:col-span-2">
            <button className="btn" disabled={isSubmitting}>
              {isSubmitting && <span className="h-4 w-4 animate-spin rounded-full border-2 border-white/40 border-t-white" />}
              {isSubmitting ? 'Saving…' : 'Save profile'}
            </button>
          </div>
        </form>

        {profile && (
          <div className="mt-8 border-t border-slate-100 pt-6">
            <h3 className="font-display text-lg font-extrabold text-pine">Verification documents</h3>
            <p className="mb-4 mt-1 text-xs text-ink/55">CNIC, licence or certificate. JPG, PNG or PDF, up to 3 files, ~1.4 MB each.</p>

            <div className="mb-4 flex flex-wrap gap-2">
              {profile.documents.map((d) => (
                <a
                  key={d.publicId}
                  href={d.url}
                  target="_blank"
                  rel="noreferrer"
                  className="inline-flex items-center gap-2 rounded-xl border border-slate-200 bg-slate-50 px-3 py-2 text-sm font-semibold text-pine transition hover:border-pine/30 hover:bg-pine-soft"
                >
                  <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M14 3H7a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h10a2 2 0 0 0 2-2V8l-5-5z" /><path d="M14 3v5h5" /></svg>
                  {d.name || 'Document'}
                </a>
              ))}
              {profile.documents.length === 0 && <p className="text-sm text-ink/50">No documents uploaded yet.</p>}
            </div>

            <div className="flex flex-wrap items-center gap-3 rounded-2xl border-2 border-dashed border-pine/20 bg-pine-soft/40 p-4">
              <input
                ref={fileRef}
                type="file"
                multiple
                accept=".jpg,.jpeg,.png,.pdf"
                aria-label="Verification documents"
                className="min-w-0 flex-1 text-sm file:mr-3 file:cursor-pointer file:rounded-lg file:border-0 file:bg-white file:px-3.5 file:py-2 file:text-sm file:font-semibold file:text-pine file:shadow-sm hover:file:bg-pine-soft"
              />
              <button type="button" className="btn-ghost" onClick={upload}>Upload documents</button>
            </div>
          </div>
        )}
      </section>

      {/* Open requests */}
      {approved && (
        <section>
          <SectionTitle title="Open requests for you" live />
          {openJobs.length === 0 && (
            <div className="card flex items-center gap-3 text-sm text-ink/65">
              <span className="grid h-10 w-10 place-items-center rounded-xl bg-pine-soft text-pine">
                <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round"><circle cx="12" cy="12" r="9" /><path d="M12 7v5l3 2" /></svg>
              </span>
              No open requests right now. New jobs appear here automatically.
            </div>
          )}
          <div className="space-y-3">
            {openJobs.map((b, i) => (
              <div
                key={b._id}
                style={{ animationDelay: `${Math.min(i, 8) * 50}ms` }}
                className="card fade-in flex flex-wrap items-center justify-between gap-4 border-l-4 border-l-saffron"
              >
                <div className="min-w-0">
                  <Link to={`/bookings/${b._id}`} className="font-bold text-pine hover:underline">
                    {b.service?.name} <span className="ml-1 rounded-md bg-slate-100 px-1.5 py-0.5 text-[11px] font-semibold text-slate-500">{b.trackingId}</span>
                  </Link>
                  <p className="mt-1 text-sm text-ink/60">{b.area} · {new Date(b.scheduledAt).toLocaleString()}</p>
                </div>
                <div className="flex items-center gap-4">
                  <p className="font-display text-xl font-extrabold text-amber-600">Rs. {b.price}</p>
                  <button className="btn" onClick={() => accept(b._id)}>Accept job</button>
                </div>
              </div>
            ))}
          </div>
        </section>
      )}

      {/* My jobs */}
      <section>
        <SectionTitle title="My jobs" live />
        {myJobs.length === 0 && (
          <div className="card flex items-center gap-3 text-sm text-ink/65">
            <span className="grid h-10 w-10 place-items-center rounded-xl bg-pine-soft text-pine">
              <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round"><rect x="3" y="7" width="18" height="13" rx="2" /><path d="M8 7V5a2 2 0 0 1 2-2h4a2 2 0 0 1 2 2v2" /></svg>
            </span>
            Jobs you accept will show up here.
          </div>
        )}
        <div className="space-y-3">
          {myJobs.map((b, i) => (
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
                <p className="font-bold">
                  {b.service?.name} <span className="ml-1 rounded-md bg-slate-100 px-1.5 py-0.5 text-[11px] font-semibold text-slate-500">{b.trackingId}</span>
                </p>
                <p className="mt-0.5 text-sm text-ink/60">{b.customer?.name} · {b.area}</p>
              </div>
              <div className="flex items-center gap-3">
                <StatusBadge status={b.status} />
                <svg className="text-slate-300 transition group-hover:translate-x-1 group-hover:text-pine" width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round"><path d="M9 6l6 6-6 6" /></svg>
              </div>
            </Link>
          ))}
        </div>
      </section>
    </div>
  );
}