export default function VerifiedBadge() {
  return (
    <span className="inline-flex items-center gap-1 rounded-full bg-linear-to-r from-pine-soft to-emerald-50 py-0.5 pl-1.5 pr-2.5 text-xs font-semibold text-pine ring-1 ring-inset ring-pine/15">
      <svg className="h-3.5 w-3.5" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round">
        <path d="M12 3l7 3v5c0 4.5-3 8.2-7 10-4-1.8-7-5.5-7-10V6l7-3z" />
        <path d="M9 12l2 2 4-4" />
      </svg>
      Verified
    </span>
  );
}