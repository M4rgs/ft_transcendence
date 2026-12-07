export default function CompanyPageHeader({ title, subtitle, icon: Icon, children, className = "" }) {
  return (
    <header className={`flex min-w-0 flex-col gap-3 rounded-2xl border border-slate-200 bg-white p-4 sm:flex-row sm:items-center sm:justify-between md:px-5 ${className}`}>
      <div className="flex min-w-0 items-start gap-3 sm:items-center">
        <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-violet-50 text-violet-700">
          <Icon size={18} aria-hidden="true" />
        </div>
        <div className="min-w-0">
          <h1 className="text-base font-bold tracking-tight text-slate-900 md:text-lg">{title}</h1>
          {subtitle && <p className="mt-0.5 wrap-anywhere text-xs text-slate-500 md:text-sm">{subtitle}</p>}
        </div>
      </div>

      {children && <div className="flex flex-wrap items-center gap-2 sm:justify-end">{children}</div>}
    </header>
  );
}
