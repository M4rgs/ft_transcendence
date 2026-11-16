export function SummaryRow({ icon: Icon, label, value }) {
  return (
    <div className="flex gap-3 py-3">
      <div className="flex h-8 w-8 shrink-0 items-center justify-center rounded-lg bg-slate-50 text-teal-700">
        <Icon size={14} />
      </div>
      <div className="min-w-0">
        <div className="text-[10px] font-semibold uppercase tracking-wide text-slate-400">
          {label}
        </div>
        <div className="mt-1 text-xs font-bold text-slate-700">{value}</div>
      </div>
    </div>
  );
}