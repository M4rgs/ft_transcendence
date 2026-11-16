import { Check } from "lucide-react";

export const steps = [
  { label: "Service", helper: "What you need" },
  { label: "Schedule", helper: "Date and time" },
  { label: "Location", helper: "Address and details" },
  { label: "Review", helper: "Confirm request" },
];
export function StepNavigation({ current }) {
  return (
    <div className="grid grid-cols-4">
      {steps.map((item, index) => (
        <div key={item.label} className="relative">
          {index < steps.length - 1 && (
            <div
              className={`absolute left-1/2 top-4 h-0.5 w-full ${
                index < current ? "bg-teal-600" : "bg-slate-200"
              }`}
            />
          )}
          <div className="relative z-10 flex flex-col items-center text-center">
            <div
              className={`flex h-8 w-8 items-center justify-center rounded-full text-xs font-bold transition ${
                index < current
                  ? "bg-teal-700 text-white"
                  : index === current
                  ? "bg-teal-700 text-white ring-4 ring-teal-100"
                  : "bg-slate-100 text-slate-400"
              }`}
            >
              {index < current ? <Check size={14} /> : index + 1}
            </div>
            <div
              className={`mt-2 text-xs font-bold ${
                index === current ? "text-teal-700" : "text-slate-500"
              }`}
            >
              {item.label}
            </div>
            <div className="mt-0.5 hidden text-[9px] text-slate-400 sm:block">
              {item.helper}
            </div>
          </div>
        </div>
      ))}
    </div>
  );
}