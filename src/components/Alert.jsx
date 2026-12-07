const STYLES = {
  error: {
    box: 'border-red-200 bg-red-50 text-red-800',
    icon: 'bg-red-100 text-red-600',
    path: 'M12 8v4m0 4h.01M10.3 3.9L1.8 18a2 2 0 0 0 1.7 3h17a2 2 0 0 0 1.7-3L13.7 3.9a2 2 0 0 0-3.4 0z',
  },
  success: {
    box: 'border-emerald-200 bg-emerald-50 text-emerald-800',
    icon: 'bg-emerald-100 text-emerald-600',
    path: 'M5 13l4 4L19 7',
  },
};

export default function Alert({ message, type = 'error' }) {
  if (!message) return null;
  const s = STYLES[type] || STYLES.success;

  return (
    <div
      role="alert"
      className={`fade-in mb-4 flex items-start gap-3 rounded-xl border px-3.5 py-3 text-sm font-medium shadow-sm ${s.box}`}
    >
      <span className={`mt-px grid h-6 w-6 shrink-0 place-items-center rounded-full ${s.icon}`}>
        <svg className="h-3.5 w-3.5" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round">
          <path d={s.path} />
        </svg>
      </span>
      <p className="leading-6">{message}</p>
    </div>
  );
}