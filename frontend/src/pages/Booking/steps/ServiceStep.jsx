import { Wrench, Check, Info } from "lucide-react";
import SectionTitle from "../../../components/common/SectionTitle";
import { services } from "../constants/bookingData";

export function ServiceStep({ profile, form, update }) {
  const { selectedService, customService } = form;

  return (
    <div className="space-y-6">
      <SectionTitle
        icon={Wrench}
        title="What service do you need?"
        subtitle={`Choose the closest match for ${profile.firstname} to review.`}
      />

      <div className="grid gap-3 sm:grid-cols-2">
        {services.map((item) => {
          const active = selectedService === item && !customService;
          return (
            <button
              key={item}
              onClick={() => update({ selectedService: item, customService: "" })}
              className={`flex min-h-20 items-center gap-3 rounded-2xl border p-4 text-left transition ${
                active
                  ? "border-teal-400 bg-teal-50 shadow-sm"
                  : "border-slate-200 bg-white hover:border-teal-200"
              }`}
            >
              <div
                className={`flex h-9 w-9 shrink-0 items-center justify-center rounded-xl ${
                  active ? "bg-teal-700 text-white" : "bg-slate-100 text-slate-500"
                }`}
              >
                <Wrench size={15} />
              </div>
              <div className="flex-1 text-xs font-bold text-slate-700">{item}</div>
              {active && <Check size={15} className="text-teal-700" />}
            </button>
          );
        })}
      </div>

      <div className="rounded-2xl border border-slate-100 bg-slate-50 p-4">
        <label className="text-xs font-bold text-slate-700">
          Need something else?
          <input
            value={customService}
            onChange={(e) => update({ customService: e.target.value })}
            placeholder="Describe the service in a few words"
            className="mt-2 w-full rounded-xl border border-slate-200 bg-white px-3 py-3 text-sm font-normal outline-none focus:border-teal-400 focus:ring-2 focus:ring-teal-500/20"
          />
        </label>
      </div>

      <div className="flex gap-3 rounded-xl border border-blue-100 bg-blue-50 p-4">
        <Info size={16} className="mt-0.5 shrink-0 text-blue-600" />
        <p className="text-xs leading-5 text-blue-700">
          This creates a booking request, not an immediate charge. The worker can review the
          job details and confirm availability before the service begins.
        </p>
      </div>
    </div>
  );
}