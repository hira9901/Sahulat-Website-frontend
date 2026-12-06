export default function Alert({ message, type = 'error' }) {
  if (!message) return null;
  const cls = type === 'error' ? 'bg-red-50 text-red-700 border-red-200' : 'bg-green-50 text-green-700 border-green-200';
  return <p role="alert" className={`mb-3 rounded-lg border px-3 py-2 text-sm ${cls}`}>{message}</p>;
}
