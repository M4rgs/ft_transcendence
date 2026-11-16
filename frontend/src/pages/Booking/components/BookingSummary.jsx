import { Wrench, CalendarDays, MapPin } from "lucide-react";
import { SummaryRow } from "./SummaryRow";

export function BookingSummary({
  step,
  totalSteps = 4,
  service,
  scheduleText,
  location,
  minimumRate,
  maximumRate,
}) {
  return (
    <div className="rounded-2xl border border-slate-100 bg-white p-5">
      <div className="flex items-center justify-between">
        <div className="text-sm font-bold text-slate-900">Booking Summary</div>
        <span className="text-[9px] font-semibold text-slate-400">
          Step {step + 1} of {totalSteps}
        </span>
      </div>

      <div className="mt-3 divide-y divide-slate-100">
        <SummaryRow icon={Wrench} label="Service" value={service} />
        <SummaryRow
          icon={CalendarDays}
          label="Requested schedule"
          value={scheduleText || "Not selected yet"}
        />
        <SummaryRow icon={MapPin} label="Service location" value={location} />
      </div>

      <div className="mt-2 rounded-xl bg-teal-50 p-4">
        <div className="flex items-center justify-between text-xs text-teal-800">
          <span>Estimated range</span>
          <b>
            {minimumRate} – {maximumRate} DH
          </b>
        </div>
        <div className="mt-2 flex items-center justify-between text-[10px] text-teal-600">
          <span>Due when request is sent</span>
          <b>0 DH</b>
        </div>
      </div>
    </div>
  );
}