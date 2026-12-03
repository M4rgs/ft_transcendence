export default function Field({label,value,onChange,type = "text",maxlength = "20",required,error,}) {
  return (
    <label className="block text-xs font-semibold text-slate-600">
      {label} {required && <span className="text-red-500">*</span>}
      <input
        type={type}
        value={value ?? ""}
        maxLength={maxlength}
        readOnly={!onChange}
        onChange={(event) => onChange?.(event.target.value)}
        className={`mt-1.5 w-full rounded-xl border bg-slate-50 px-3 py-2.5 text-sm font-normal text-slate-800 outline-none transition focus:bg-white focus:ring-2 focus:ring-teal-500/20 ${
          error ? "border-red-300" : "border-slate-200 focus:border-teal-400"
        }`}
      />
      {error && (
        <span className="mt-1 block text-[10px] text-red-500">{error}</span>
      )}
    </label>
  );
}
