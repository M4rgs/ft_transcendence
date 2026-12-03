export default function Pill({ children }) {
  
  const goodStatuses = [
    "completed",
    "paid",
    "confirmed",
    "available",
    "active",
    "verified",
  ];
  const activeStatuses = ["new request", "in progress", "pending", "arriving"];

  const label =
    typeof children === "string" ? children.trim().toLowerCase() : "";
  const isGood = goodStatuses.includes(label);
  const isActive = activeStatuses.includes(label);
  const colorClasses = isGood
    ? "bg-emerald-50 text-emerald-700"
    : isActive
    ? "bg-amber-50 text-amber-700"
    : "bg-slate-100 text-slate-600";

  return (
    <span
      className={`inline-flex items-center rounded-full px-2.5 py-1 text-[10px] font-bold ${colorClasses}`}
    >
      {children}
    </span>
  );
}
