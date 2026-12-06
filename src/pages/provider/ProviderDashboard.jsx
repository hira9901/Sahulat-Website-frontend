import { useEffect, useRef, useState } from 'react';
import { useForm } from 'react-hook-form';
import { Link } from 'react-router-dom';
import api, { errMsg } from '../../api/axios';
import usePolling from '../../hooks/usePolling';
import Alert from '../../components/Alert';
import StatusBadge from '../../components/StatusBadge';
import VerifiedBadge from '../../components/VerifiedBadge';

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

  if (profile === undefined) return <p>Loading…</p>;

  return (
    <div className="space-y-6">
      <section className="card">
        <div className="mb-3 flex flex-wrap items-center gap-3">
          <h1 className="text-2xl font-bold">Your provider profile</h1>
          {approved && <VerifiedBadge />}
          {profile && !approved && (
            <span className="rounded-full bg-amber-100 px-2.5 py-0.5 text-xs font-semibold capitalize text-amber-800">{profile.verificationStatus}</span>
          )}
        </div>
        {profile?.verificationStatus === 'rejected' && <Alert message={`Rejected: ${profile.rejectionReason}. Fix the issue and upload your documents again.`} />}
        <Alert message={msg.text} type={msg.type} />

        <form onSubmit={handleSubmit(saveProfile)} className="grid gap-3 sm:grid-cols-2">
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
            <input id="area" className="input" {...register('area', { required: 'Area is required' })} />
            {errors.area && <p className="err">{errors.area.message}</p>}
          </div>
          <div className="sm:col-span-2">
            <label className="label" htmlFor="bio">About you</label>
            <textarea id="bio" rows="2" className="input" {...register('bio')} />
          </div>
          <div className="sm:col-span-2"><button className="btn" disabled={isSubmitting}>Save profile</button></div>
        </form>

        {profile && (
          <div className="mt-5 border-t pt-4">
            <h2 className="mb-2 font-semibold">Verification documents</h2>
            <p className="mb-2 text-xs text-slate-600">CNIC, licence or certificate. JPG, PNG or PDF, up to 3 files, ~1.4 MB each.</p>
            <ul className="mb-3 list-inside list-disc text-sm">
              {profile.documents.map((d) => <li key={d.publicId}><a className="underline" href={d.url} target="_blank" rel="noreferrer">{d.name || 'Document'}</a></li>)}
              {profile.documents.length === 0 && <li className="list-none text-slate-500">No documents uploaded yet.</li>}
            </ul>
            <div className="flex flex-wrap items-center gap-3">
              <input ref={fileRef} type="file" multiple accept=".jpg,.jpeg,.png,.pdf" className="text-sm" aria-label="Verification documents" />
              <button type="button" className="btn-ghost" onClick={upload}>Upload documents</button>
            </div>
          </div>
        )}
      </section>

      {approved && (
        <section>
          <h2 className="mb-3 text-xl font-bold">Open requests for you</h2>
          {openJobs.length === 0 && <p className="card text-sm">No open requests right now. New jobs appear here automatically.</p>}
          <div className="space-y-3">
            {openJobs.map((b) => (
              <div key={b._id} className="card flex flex-wrap items-center justify-between gap-2">
                <div>
                  <Link to={`/bookings/${b._id}`} className="font-semibold underline">{b.service?.name} · {b.trackingId}</Link>
                  <p className="text-sm text-slate-600">{b.area} · {new Date(b.scheduledAt).toLocaleString()} · Rs. {b.price}</p>
                </div>
                <button className="btn" onClick={() => accept(b._id)}>Accept job</button>
              </div>
            ))}
          </div>
        </section>
      )}

      <section>
        <h2 className="mb-3 text-xl font-bold">My jobs</h2>
        {myJobs.length === 0 && <p className="card text-sm">Jobs you accept will show up here.</p>}
        <div className="space-y-3">
          {myJobs.map((b) => (
            <Link key={b._id} to={`/bookings/${b._id}`} className="card flex flex-wrap items-center justify-between gap-2 hover:border-pine">
              <div>
                <p className="font-semibold">{b.service?.name} <span className="text-sm font-normal text-slate-500">{b.trackingId}</span></p>
                <p className="text-sm text-slate-600">{b.customer?.name} · {b.area}</p>
              </div>
              <StatusBadge status={b.status} />
            </Link>
          ))}
        </div>
      </section>
    </div>
  );
}
