const COLORS = {
  Requested: 'bg-slate-100 text-slate-700 ring-slate-200',
  Accepted: 'bg-blue-50 text-blue-700 ring-blue-200',
  'On the way': 'bg-amber-50 text-amber-800 ring-amber-200',
  'In Progress': 'bg-purple-50 text-purple-700 ring-purple-200',
  Completed: 'bg-emerald-50 text-emerald-700 ring-emerald-200',
  Cancelled: 'bg-red-50 text-red-700 ring-red-200',
};

const DOTS = {
  Requested: 'bg-slate-400',
  Accepted: 'bg-blue-500',
  'On the way': 'bg-amber-500',
  'In Progress': 'bg-purple-500',
  Completed: 'bg-emerald-500',
  Cancelled: 'bg-red-500',
};

export default function StatusBadge({ status }) {
  const live = status === 'On the way' || status === 'In Progress';

  return (
    <span
      className={`inline-flex items-center gap-1.5 whitespace-nowrap rounded-full px-2.5 py-1 text-xs font-semibold ring-1 ring-inset ${
        COLORS[status] || 'bg-slate-100 text-slate-700 ring-slate-200'
      }`}
    >
      <span className="relative flex h-1.5 w-1.5">
        {live && (
          <span className={`absolute inline-flex h-full w-full animate-ping rounded-full opacity-60 ${DOTS[status]}`} />
        )}
        <span className={`relative inline-flex h-1.5 w-1.5 rounded-full ${DOTS[status] || 'bg-slate-400'}`} />
      </span>
      {status}
    </span>
  );
}