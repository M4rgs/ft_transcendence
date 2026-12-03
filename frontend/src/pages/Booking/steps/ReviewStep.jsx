import { Check } from "lucide-react";
import SectionTitle from "../../../components/common/SectionTitle";

export function ReviewStep({ profile, form, update, location }) {
  return (
    <div className="space-y-6">
      <SectionTitle
        icon={Check}
        title="Review your request"
        subtitle={`Confirm the details before sending to ${profile.firstname}.`}
      />

      <div className="rounded-2xl border border-slate-100 bg-slate-50 p-4 text-xs leading-6 text-slate-700">
        <p className="font-bold">Service address</p>
        <p>{location}</p>
        <p className="mt-2 font-bold">Job description</p>
        <p>{form.description}</p>
        <p className="mt-2">
          <b>Urgency:</b> {form.urgency} · <b>Photos:</b> {form.photos.length}
        </p>
      </div>

      <label className="flex items-start gap-3 text-xs text-slate-600">
        <input
          type="checkbox"
          checked={form.termsAccepted}
          onChange={(e) => update({ termsAccepted: e.target.checked })}
          className="mt-0.5"
        />
        I agree to the terms and understand this is a request, not a confirmed booking.
      </label>
    </div>
  );
}