export default function Button({
  children,
  onClick,
  primary,
  danger,
  green,
  disabled,
  className = "",
}) {
  return (
    <button
      type="button"
      onClick={onClick}
      disabled={disabled}
      className={`inline-flex items-center justify-center gap-2 rounded-xl px-3.5 py-2.5 text-xs font-bold transition-colors disabled:cursor-not-allowed disabled:opacity-40 ${
        primary
          ? "bg-teal-700 text-white hover:bg-teal-800"
          : danger
          ? "border border-red-100 bg-red-50 text-red-600 hover:bg-red-100"
          : green
          ? "bg-amber-500 text-amber-900 hover:bg-amber-600"
          : "border border-slate-200 bg-white text-slate-600 hover:bg-slate-50"
      } ${className}`}
    >
      {children}
    </button>
  );
}
