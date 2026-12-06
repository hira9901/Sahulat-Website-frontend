const COLORS = {
  Requested: 'bg-slate-100 text-slate-700',
  Accepted: 'bg-blue-100 text-blue-800',
  'On the way': 'bg-amber-100 text-amber-800',
  'In Progress': 'bg-purple-100 text-purple-800',
  Completed: 'bg-green-100 text-green-800',
  Cancelled: 'bg-red-100 text-red-800',
};

export default function StatusBadge({ status }) {
  return <span className={`rounded-full px-2.5 py-0.5 text-xs font-semibold ${COLORS[status] || ''}`}>{status}</span>;
}
