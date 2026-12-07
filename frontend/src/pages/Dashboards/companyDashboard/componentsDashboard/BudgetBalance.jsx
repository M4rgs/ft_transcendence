const amountFormat = new Intl.NumberFormat("en-US", {
  signDisplay: "exceptZero",
  minimumFractionDigits: 2,
  maximumFractionDigits: 2,
});

export default function BudgetBalance({ value }) {
  if (value == null || !Number.isFinite(Number(value))) return <span>—</span>;

  const amount = Number(value);
  const color = amount < 0
    ? "bg-red-50 text-red-700"
    : amount > 0 ? "bg-emerald-50 text-emerald-700" : "bg-slate-100 text-slate-600";
  const label = amount < 0 ? "Over budget" : amount > 0 ? "Under budget" : "On budget";

  return (
    <span className={`inline-flex flex-wrap items-center gap-x-2 rounded-lg px-2.5 py-1 text-xs font-semibold tabular-nums ${color}`}>
      <span>{label}</span>
      <span>{amountFormat.format(amount)} MAD</span>
    </span>
  );
}
