import { ArrowUp, ArrowDown } from "lucide-react";

export default function Metric({label,value,icon: Icon,note,tone = "teal",}) {
  const tones = {
    teal: "bg-teal-50 text-teal-700",
    blue: "bg-blue-50 text-blue-700",
    amber: "bg-amber-50 text-amber-700",
    purple: "bg-purple-50 text-purple-700",
  };

  return (
    <div className="min-w-0 rounded-2xl border border-slate-100 bg-white p-3 sm:p-4">
      {Icon && (
        <div
          className={`mb-3 flex h-9 w-9 items-center justify-center rounded-xl ${
            tones[tone] || tones.teal
          }`}
        >
          <Icon size={16} />
        </div>
      )}
      <p className="truncate text-xs text-slate-400">{label}</p>
      <p className="mt-1 break-words text-xl font-bold text-slate-900 sm:text-2xl">
        {value}
      </p>
      {note != null && (
        <div className="mt-2 flex items-center gap-1.5 text-xs sm:mt-3">
          {note > 0 ? (
            <ArrowUp size={12} className="shrink-0 text-green-500" />
          ) : (
            <ArrowDown size={12} className="shrink-0 text-red-500" />
          )}
          <span
            className={`font-semibold ${
              note > 0 ? "text-green-500" : "text-red-500"
            }`}
          >
            {note} %
          </span>
        </div>
      )}
    </div>
  );
}
