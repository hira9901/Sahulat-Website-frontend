const FEATURES = [
  { title: 'Verified providers', text: 'Every professional is document-checked.', path: 'M12 3l7 3v5c0 4.5-3 8.2-7 10-4-1.8-7-5.5-7-10V6l7-3zM9 12l2 2 4-4' },
  { title: 'Live job updates', text: 'Track your booking in real time.', path: 'M13 2L3 14h8l-1 8 10-12h-8l1-8z' },
  { title: 'Book in a few taps', text: 'Home services, health visits and more.', path: 'M8 2v4M16 2v4M3 10h18M5 4h14a2 2 0 0 1 2 2v14a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V6a2 2 0 0 1 2-2z' },
];

export default function AuthLayout({ title, subtitle, image, children }) {
  return (
    <div className="fade-in mx-auto grid max-w-4xl overflow-hidden rounded-3xl border border-slate-200/70 bg-white shadow-2xl shadow-pine/10 md:grid-cols-5">
      {/* Left: brand panel */}
      <div className="relative hidden overflow-hidden bg-linear-to-br from-pine via-pine to-pine-light text-white md:col-span-2 md:block">
        {/* optional photo */}
        {image && (
          <img
            src={image}
            alt=""
            className="absolute inset-0 h-full w-full object-cover opacity-30 mix-blend-luminosity"
            onError={(e) => { e.currentTarget.style.display = 'none'; }}
          />
        )}
        {/* decorative glow + dots */}
        <div className="absolute -right-16 -top-16 h-56 w-56 rounded-full bg-saffron/30 blur-3xl" />
        <div className="absolute -bottom-20 -left-10 h-56 w-56 rounded-full bg-emerald-300/20 blur-3xl" />
        <div
          className="absolute inset-0 opacity-20"
          style={{ backgroundImage: 'radial-gradient(rgba(255,255,255,.7) 1px, transparent 1px)', backgroundSize: '22px 22px' }}
        />

        <div className="relative flex h-full flex-col justify-between gap-8 p-8">
          <div className="flex items-center gap-2.5">
            <span className="grid h-9 w-9 place-items-center rounded-xl bg-linear-to-br from-saffron to-amber-300 font-display text-lg font-extrabold text-ink shadow-lg shadow-saffron/30">S</span>
            <span className="font-display text-xl font-extrabold">Sahulat</span>
          </div>

          <div>
            <h2 className="font-display text-3xl font-extrabold leading-tight">
              Trusted help,<br />
              <span className="text-saffron">right at your door.</span>
            </h2>

            <ul className="mt-6 space-y-4">
              {FEATURES.map((f) => (
                <li key={f.title} className="flex items-start gap-3">
                  <span className="grid h-9 w-9 shrink-0 place-items-center rounded-xl bg-white/10 ring-1 ring-white/20">
                    <svg className="h-4.5 w-4.5" width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.9" strokeLinecap="round" strokeLinejoin="round">
                      <path d={f.path} />
                    </svg>
                  </span>
                  <span>
                    <span className="block text-sm font-bold">{f.title}</span>
                    <span className="block text-xs text-white/65">{f.text}</span>
                  </span>
                </li>
              ))}
            </ul>
          </div>

          {/* floating booking card */}
          <div className="rotate-2 rounded-2xl bg-white p-4 text-ink shadow-2xl shadow-black/30">
            <div className="flex items-center justify-between">
              <p className="text-[11px] font-semibold text-ink/50">SH-2026-0001</p>
              <span className="inline-flex items-center gap-1.5 rounded-full bg-amber-50 px-2 py-0.5 text-[11px] font-semibold text-amber-800 ring-1 ring-inset ring-amber-200">
                <span className="h-1.5 w-1.5 animate-pulse rounded-full bg-amber-500" />
                On the way
              </span>
            </div>
            <p className="mt-1 font-display text-base font-bold">AC repair · Gulshan</p>
            <div className="mt-3 h-1.5 overflow-hidden rounded-full bg-slate-100">
              <div className="h-full w-2/3 rounded-full bg-linear-to-r from-pine to-saffron" />
            </div>
          </div>
        </div>
      </div>

      {/* Right: form */}
      <div className="flex flex-col justify-center p-6 sm:p-10 md:col-span-3">
        <div className="mb-6 flex items-center gap-2.5 md:hidden">
          <span className="grid h-9 w-9 place-items-center rounded-xl bg-linear-to-br from-saffron to-amber-300 font-display text-lg font-extrabold text-ink">S</span>
          <span className="font-display text-xl font-extrabold text-pine">Sahulat</span>
        </div>
        <h1 className="text-3xl font-extrabold text-pine">{title}</h1>
        {subtitle && <p className="mb-6 mt-1 text-sm text-ink/60">{subtitle}</p>}
        {children}
      </div>
    </div>
  );
}