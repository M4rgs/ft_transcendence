import { useState, useMemo, useEffect } from "react";
import { useWorkerInfos } from "./apis/workerInfos";
import WorkerCard from "../../components/common/WorkerCard";
import Button from "../../components/common/Button";
import { StepNavigation } from "./components/StepNavigation";
import { BookingSummary } from "./components/BookingSummary";
import { stepComponents } from "./steps";
import { buildSchedule } from "./utils/slots";
import { createBooking } from "./apis/bookApi";
import customerService from "../Dashboards/customerDashboard/services/customerService";
import { useSearchParams, useNavigate } from "react-router-dom";


import {
  ArrowLeft,
  ShieldCheck,
  AlertCircle,
  ChevronRight,
  Check,
} from "lucide-react";

const initialForm = {
  selectedService: "Electrical repair",
  customService: "",
  selectedDateKey: null, // defaults to the first available day
  selectedTime: null, // ISO string of the chosen slot
  addressSelection: undefined,
  manualAddress: "",
  description:
    "",
  urgency: "Normal",
  termsAccepted: true,
  photos: []
};

export default function Booking({ onBack, onConfirm, onMessage }) {
  const [form, setForm] = useState(initialForm);

  const [step, setStep] = useState(0);
  const [error, setError] = useState("");

  const [isSubmitting, setIsSubmitting] = useState(false);

  const [searchParams] = useSearchParams();
  const workerId = Number(searchParams.get("id"));
  const projectId = Number(searchParams.get("projectId"));

  const update = (patch) => setForm((current) => ({ ...current, ...patch }));

  const [profile, , isLoading] = useWorkerInfos({ id: workerId });

  const service = profile?.profession;

  const [role, setRole] = useState(null);
  const [savedAddresses, setSavedAddresses] = useState(null);
  const [addressLoadError, setAddressLoadError] = useState(false);
  const navigate = useNavigate();

  useEffect(() => {
    fetch("/api/auth/me", {
      credentials: "include"
    })
      .then(async (res) => {
        if (res.ok) {
          const userRole = await res.text();
          setRole(userRole.trim().toLowerCase());
        }
      })
      .catch(() => {
        setRole(null);
      });
  }, []);

  useEffect(() => {
    if (role !== "customer") return;

    let active = true;
    customerService.getProfile()
      .then((customerProfile) => {
        if (!active) return;

        const addresses = (customerProfile.addresses ?? [])
          .map((address) => ({
            id: address.id,
            label: address.label?.trim() || "Saved address",
            isDefault: address.isDefault,
            location: [address.street, address.neighborhood, address.city]
              .map((part) => part?.trim())
              .filter(Boolean)
              .join(", "),
          }))
          .filter((address) => address.id != null && address.location);
        setSavedAddresses(addresses);
      })
      .catch(() => {
        if (active) setAddressLoadError(true);
      });

    return () => { active = false; };
  }, [role]);

  const selectedAddress = form.addressSelection === undefined
    ? savedAddresses?.find((address) => address.isDefault) ?? savedAddresses?.[0]
    : savedAddresses?.find((address) => address.id === form.addressSelection);
  const location = (selectedAddress?.location ?? form.manualAddress).trim();

  // Schedule built only from the worker's available slots
  const schedule = useMemo(
    () => buildSchedule(profile?.availableSlots),
    [profile?.availableSlots]
  );
  const activeDay =
    schedule.find((d) => d.key === form.selectedDateKey) || schedule[0] || null;
  const selectedSlot =
    activeDay?.times.find((t) => t.iso === form.selectedTime) || null;
  const scheduleText = selectedSlot
    ? `${activeDay.day} ${activeDay.date} ${activeDay.month} · ${selectedSlot.label}`
    : "";

  const canContinue = useMemo(() => {
    if (step === 0) return Boolean(selectedSlot);
    if (step === 1)
      return Boolean(
        location
        && form.description.trim().length >= 20
        && form.photos.every((photo) => photo.uploadId)
      );
    return form.termsAccepted && form.photos.every((photo) => photo.uploadId);
  }, [step, selectedSlot, form, location]);

  const next = async () => {
    if (!canContinue) {
      setError(
        step === 0
          ? "Please choose one of the available times."
          : step === 1
          ? "Add a service address and at least 20 characters describing the work."
          : "Complete the required information before continuing."
      );
      return;
    }

    setError("");

    if (step === 2) {
      const bookingData = {
        workerId: profile.id,
        service,
        selectedService: service,
        scheduledAt: selectedSlot.iso,
        location,
        description: form.description,
        urgency: form.urgency,
        addressType: selectedAddress?.label ?? "Other",
        price: form.urgency === "Urgent" && profile.emergencyPrice > 0
          ? profile.emergencyPrice
          : profile.minimumRate,
        photoIds: form.photos.map((photo) => photo.uploadId),
        projectId:projectId ? projectId : null
      };

      try {
        setIsSubmitting(true);
        const booking = await createBooking(bookingData);
        onConfirm?.(booking);
        window.location.href = "/customerDashboard";
      } catch (err) {
        setError(err.message);
      } finally {
        setIsSubmitting(false);
      }
      return;
    }

    setStep((current) => current + 1);
    window.scrollTo({ top: 0, behavior: "smooth" });
  };

  const previous = () => {
    setError("");

    if (step === 0) {
      onBack?.();
      return;
    }

    setStep((current) => current - 1);
  };

  if (isLoading) {
    return (
      <div className="flex min-h-screen items-center justify-center bg-slate-50">
        <p className="text-sm font-medium text-slate-500">
          Loading worker information...
        </p>
      </div>
    );
  }

  if (!profile) {
    return (
      <div className="flex min-h-screen flex-col items-center justify-center gap-3 bg-slate-50">
        <AlertCircle size={28} className="text-red-500" />
        <p className="text-sm font-semibold text-slate-700">
          Failed to load worker information.
        </p>
        <Button onClick={() => window.location.reload()}>Try again</Button>
        <Button onClick={onBack}>Go back</Button>
      </div>
    );
  }

  const Step = stepComponents[step];

  return (
    <div className="min-h-screen bg-slate-50">
      <header className="sticky top-0 z-30 border-b border-slate-100 bg-white">
        <div className="mx-auto flex max-w-7xl items-center gap-3 px-4 py-3 sm:px-6">
          <button
            type="button"
            onClick={step === 0 ? () => navigate(-1) : previous}
            className="flex h-9 w-9 items-center justify-center rounded-xl text-slate-500 hover:bg-slate-50"
            aria-label={step === 0 ? "Return to worker profile" : "Previous booking step"}
          >
            <ArrowLeft size={19} />
          </button>

          <div>
            <div className="text-sm font-bold text-slate-900">Book a Service</div>
            <div className="text-[9px] text-slate-400">
              Requesting {profile.firstname} {profile.lastname}
            </div>
          </div>

          <div className="ml-auto hidden items-center gap-2 text-[10px] text-slate-400 sm:flex">
            <ShieldCheck size={14} className="text-teal-600" />
            Secure MOQAF booking request
          </div>
        </div>
      </header>

      <main className="mx-auto max-w-7xl px-4 py-5 sm:px-6">
        <div className="mb-5 rounded-2xl border border-slate-100 bg-white p-4 sm:p-5">
          <StepNavigation current={step} />
        </div>

        <div className="grid items-start gap-5 lg:grid-cols-[minmax(0,1fr)_340px]">
          {/* LEFT: BOOKING FORM */}
          <section className="min-w-0 rounded-3xl border border-slate-100 bg-white p-5 sm:p-7">
            {error && (
              <div className="mb-5 flex gap-2 rounded-xl border border-red-100 bg-red-50 p-3 text-xs text-red-600">
                <AlertCircle size={15} className="shrink-0" />
                {error}
              </div>
            )}

            <Step
              profile={profile}
              form={form}
              update={update}
              schedule={schedule}
              activeDay={activeDay}
              role={role}
              location={location}
              savedAddresses={savedAddresses}
              selectedAddress={selectedAddress}
              addressLoadError={addressLoadError}
            />

            <div className="mt-7 flex flex-col-reverse gap-2 border-t border-slate-100 pt-5 sm:flex-row sm:justify-between">
              <Button onClick={previous} className="sm:min-w-28">
                {step === 0 ? "Cancel" : "Back"}
              </Button>

              <Button
                primary
                onClick={next}
                disabled={!canContinue || isSubmitting}
                className="sm:min-w-44"
              >
                {step === 2 ? (
                  <>
                    Send Booking Request
                    <Check size={14} />
                  </>
                ) : (
                  <>
                    Continue <ChevronRight size={14} />
                  </>
                )}
              </Button>
            </div>
          </section>

          {/* RIGHT: PROVIDER CARD + BOOKING SUMMARY */}
          <aside className="flex flex-col gap-5">
            <WorkerCard profile={profile} onMessage={onMessage} />
            <BookingSummary
              step={step}
              service={profile.profession}
              scheduleText={scheduleText}
              location={location}
              minimumRate={profile.minimumRate}
              maximumRate={profile.maximumRate}
            />
          </aside>
        </div>
      </main>
    </div>
  );
}
