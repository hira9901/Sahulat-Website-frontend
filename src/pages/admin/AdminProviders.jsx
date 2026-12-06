import { useState } from 'react';
import api, { errMsg } from '../../api/axios';
import usePolling from '../../hooks/usePolling';
import Alert from '../../components/Alert';
import VerifiedBadge from '../../components/VerifiedBadge';

export default function AdminProviders() {
  const [status, setStatus] = useState('pending');
  const [list, setList] = useState(null);
  const [reasons, setReasons] = useState({});
  const [error, setError] = useState('');

  const load = () => api.get('/admin/providers', { params: { status } }).then((r) => setList(r.data)).catch(() => {});
  usePolling(load, 10000, [status]);

  const decide = async (id, action) => {
    setError('');
    try { await api.patch(`/admin/providers/${id}/verify`, { action, reason: reasons[id] }); load(); }
    catch (e) { setError(errMsg(e)); }
  };

  return (
    <div>
      <div className="mb-4 flex flex-wrap items-center justify-between gap-3">
        <h1 className="text-2xl font-bold">Provider verification</h1>
        <select className="input !w-auto" aria-label="Status filter" value={status} onChange={(e) => { setList(null); setStatus(e.target.value); }}>
          <option value="pending">Pending</option>
          <option value="approved">Approved</option>
          <option value="rejected">Rejected</option>
        </select>
      </div>
      <Alert message={error} />
      {!list ? <p>Loading…</p> : list.length === 0 ? <p className="card text-sm">No {status} providers.</p> : (
        <div className="space-y-3">
          {list.map((p) => (
            <div key={p._id} className="card">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <div>
                  <h2 className="font-semibold">{p.user?.name} <span className="text-sm font-normal text-slate-500">{p.user?.email}</span></h2>
                  <p className="text-sm text-slate-600">{p.service?.name} · {p.area}</p>
                </div>
                {p.verificationStatus === 'approved' && <VerifiedBadge />}
              </div>
              <ul className="my-2 list-inside list-disc text-sm">
                {p.documents.map((d) => <li key={d.publicId}><a className="underline" href={d.url} target="_blank" rel="noreferrer">{d.name || 'Document'}</a></li>)}
                {p.documents.length === 0 && <li className="list-none text-slate-500">No documents uploaded.</li>}
              </ul>
              {p.verificationStatus === 'rejected' && <p className="text-sm text-red-700">Rejected: {p.rejectionReason}</p>}
              <div className="mt-3 flex flex-wrap items-center gap-2">
                <button className="btn" onClick={() => decide(p._id, 'approve')} disabled={p.verificationStatus === 'approved'}>Approve</button>
                <input className="input !w-auto flex-1" placeholder="Reason (needed to reject)" aria-label="Rejection reason"
                  value={reasons[p._id] || ''} onChange={(e) => setReasons({ ...reasons, [p._id]: e.target.value })} />
                <button className="btn-danger" onClick={() => decide(p._id, 'reject')}>Reject</button>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
