import { useEffect, useMemo, useRef, useState } from "react";
import { CalendarDays, ChevronLeft, ChevronRight, Clock3, Eye, X } from "lucide-react";
import { canBookProject, createCompanyBooking, getMyProjects, getAllPlatformWorkers } from "../services/companyService";
import { getWorkerFullProfile } from "../services/workerService";
import CompanyWorkerProfile from "./CompanyWorkerProfile";

const field = "w-full rounded-xl border border-slate-200 bg-white px-3 py-2.5 text-sm text-slate-900 focus:border-violet-500 focus:outline-none focus:ring-2 focus:ring-violet-100 disabled:bg-slate-50";
const secondary = "inline-flex items-center justify-center gap-2 rounded-xl border border-slate-200 bg-white px-3 py-2 text-sm font-semibold text-slate-700 hover:bg-slate-50 disabled:opacity-40";
const dayLabels = ["Mon", "Tue", "Wed", "Thu", "Fri", "Sat", "Sun"];
const dateTimeFormat = new Intl.DateTimeFormat("sv-SE", {
  timeZone: "Africa/Casablanca",
  dateStyle: "short",
  timeStyle: "medium",
});

function moroccoNow() {
  return dateTimeFormat.format(new Date()).replace(" ", "T");
}

function dateKey(date) {
  return date.toISOString().slice(0, 10);
}

function monthStart(day) {
  return new Date(`${day.slice(0, 7)}-01T00:00:00Z`);
}

function displayDate(day, options) {
  return new Date(`${day}T00:00:00Z`).toLocaleDateString("en-GB", { ...options, timeZone: "UTC" });
}

function getHourlyStarts(slots, now) {
  const startsByDay = new Map();
  for (const { start, end } of slots ?? []) {
    // Interpret the service's offset-free timestamps as calendar values.
    const first = Date.parse(`${start}Z`);
    const last = Date.parse(`${end}Z`);
    for (let cursor = first; cursor < last; cursor += 3_600_000) {
      const timestamp = new Date(cursor).toISOString().slice(0, 19);
      if (timestamp <= now) continue;
      const day = timestamp.slice(0, 10);
      if (!startsByDay.has(day)) startsByDay.set(day, new Set());
      startsByDay.get(day).add(timestamp);
    }
  }
  return startsByDay;
}

function Availability({ month, day, startsByDay, onDayChange, onMonthChange, scheduledAt, onTimeChange }) {
  const year = month.getUTCFullYear();
  const monthIndex = month.getUTCMonth();
  const offset = (month.getUTCDay() + 6) % 7;
  const dayCount = new Date(Date.UTC(year, monthIndex + 1, 0)).getUTCDate();
  const todayMonth = monthStart(moroccoNow());
  const times = [...(startsByDay.get(day) ?? [])].sort();

  return (
    <div className="space-y-5">
      <div className="rounded-2xl border border-slate-200 bg-white p-3 sm:p-4">
        <div className="mb-4 flex items-center justify-between gap-2">
          <button type="button" className={secondary} aria-label="Previous month" disabled={month <= todayMonth} onClick={() => onMonthChange(new Date(Date.UTC(year, monthIndex - 1, 1)))}>
            <ChevronLeft size={16} />
          </button>
          <p aria-live="polite" className="text-sm font-semibold text-slate-900">
            {displayDate(dateKey(month), { month: "long", year: "numeric" })}
          </p>
          <button type="button" className={secondary} aria-label="Next month" onClick={() => onMonthChange(new Date(Date.UTC(year, monthIndex + 1, 1)))}>
            <ChevronRight size={16} />
          </button>
        </div>
        <div className="grid grid-cols-7 gap-1 text-center">
          {dayLabels.map((label) => <span key={label} className="pb-2 text-xs text-slate-500">{label}</span>)}
          {Array.from({ length: offset }, (_, index) => <span key={`blank-${index}`} />)}
          {Array.from({ length: dayCount }, (_, index) => {
            const key = dateKey(new Date(Date.UTC(year, monthIndex, index + 1)));
            const available = startsByDay.has(key);
            return (
              <button
                key={key}
                type="button"
                disabled={!available}
                aria-pressed={day === key}
                aria-label={displayDate(key, { dateStyle: "full" })}
                onClick={() => onDayChange(key)}
                className={`min-h-9 rounded-lg text-sm font-semibold transition-colors sm:min-h-10 ${day === key ? "bg-violet-700 !text-white" : "bg-violet-50 text-violet-800 hover:bg-violet-100 disabled:bg-transparent disabled:text-slate-400"}`}
              >
                {index + 1}
              </button>
            );
          })}
        </div>
      </div>
      <section aria-label="Available start times">
        <div className="mb-2 flex items-center gap-2 text-sm font-semibold text-slate-900">
          <Clock3 size={16} aria-hidden="true" />
          {day ? displayDate(day, { weekday: "long", day: "numeric", month: "long" }) : "Available start times"}
        </div>
        {times.length ? (
          <div className="flex flex-wrap gap-2">
            {times.map((timestamp) => (
              <button key={timestamp} type="button" aria-pressed={scheduledAt === timestamp} onClick={() => onTimeChange(timestamp)} className={`${secondary} aria-pressed:border-violet-600 aria-pressed:bg-violet-50 aria-pressed:text-violet-800`}>
                {timestamp.slice(11, 16)}
              </button>
            ))}
          </div>
        ) : <p className="text-sm text-slate-500">{startsByDay.size ? "Select an available day." : "This worker has no upcoming availability."}</p>}
        <p className="mt-2 text-xs text-slate-500">Times are shown in Morocco local time.</p>
      </section>
    </div>
  );
}

export default function BookingCalendar({ initialProjectId, initialWorkerId, onClose, onCreated }) {
  const dialog = useRef(null);
  const submitting = useRef(false);
  const [workers, setWorkers] = useState([]);
  const [projects, setProjects] = useState([]);
  const [projectId, setProjectId] = useState(String(initialProjectId ?? ""));
  const [workerId, setWorkerId] = useState(String(initialWorkerId ?? ""));
  const [profile, setProfile] = useState(null);
  const [showProfile, setShowProfile] = useState(false);
  const [month, setMonth] = useState(() => monthStart(moroccoNow()));
  const [day, setDay] = useState("");
  const [scheduledAt, setScheduledAt] = useState("");
  const [amount, setAmount] = useState("");
  const [serviceOverride, setServiceOverride] = useState(null);
  const [loadingOptions, setLoadingOptions] = useState(true);
  const [optionsError, setOptionsError] = useState("");
  const [optionsAttempt, setOptionsAttempt] = useState(0);
  const [profileError, setProfileError] = useState("");
  const [profileAttempt, setProfileAttempt] = useState(0);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState("");

  const startsByDay = useMemo(() => getHourlyStarts(profile?.availableSlots, moroccoNow()), [profile]);
  const selectedProject = projects.find((project) => String(project.id) === projectId);
  const selectedWorker = workers.find((worker) => String(worker.id) === workerId);
  const selectedWorkerId = selectedWorker?.id;
  const service = serviceOverride ?? selectedWorker?.profession ?? "";

  useEffect(() => {
    const element = dialog.current;
    element.showModal();
    return () => element.close();
  }, []);

  useEffect(() => {
    let active = true;
    Promise.all([getAllPlatformWorkers(() => active), getMyProjects()])
      .then(([availableWorkers, companyProjects]) => {
        if (!active) return;
        setWorkers(availableWorkers);
        setProjects(companyProjects.filter(canBookProject));
      })
      .catch((cause) => { if (active) setOptionsError(cause.message); })
      .finally(() => { if (active) setLoadingOptions(false); });
    return () => { active = false; };
  }, [optionsAttempt]);

  useEffect(() => {
    if (selectedWorkerId == null) return;
    let active = true;
    getWorkerFullProfile(selectedWorkerId)
      .then((data) => {
        if (!active) return;
        const firstDay = [...getHourlyStarts(data.availableSlots, moroccoNow()).keys()].sort()[0];
        setProfile(data);
        if (firstDay) {
          setMonth(monthStart(firstDay));
          setDay(firstDay);
        }
      })
      .catch((cause) => { if (active) setProfileError(cause.message); });
    return () => { active = false; };
  }, [selectedWorkerId, profileAttempt]);

  function changeWorker(id) {
    setWorkerId(id);
    setProfile(null);
    setProfileError("");
    setShowProfile(false);
    setMonth(monthStart(moroccoNow()));
    setDay("");
    setScheduledAt("");
    setError("");
    setServiceOverride(null);
  }

  function selectDay(nextDay) {
    setDay(nextDay);
    setScheduledAt("");
    setError("");
  }

  function toggleProfile(visible) {
    setShowProfile(visible);
    dialog.current.scrollTop = 0;
  }

  async function handleSubmit(event) {
    event.preventDefault();
    if (submitting.current) return;
    const price = Number(amount);
    if (!selectedWorker || !selectedProject || !service.trim() || !Number.isFinite(price) || price <= 0) {
      setError("Select a worker and project, enter a service and provide a positive amount.");
      return;
    }
    if (!startsByDay.get(day)?.has(scheduledAt) || scheduledAt <= moroccoNow()) {
      setError("Choose an available start time in the future.");
      return;
    }

    submitting.current = true;
    setSaving(true);
    setError("");
    try {
      await createCompanyBooking({
        workerId: selectedWorker.id,
        projectId: selectedProject.id,
        service: service.trim(),
        selectedService: service.trim(),
        description: service.trim(),
        urgency: "NORMAL",
        addressType: "SITE",
        location: selectedProject.location ?? "",
        scheduledAt,
        price,
        photoIds: [],
      });
    } catch (cause) {
      setError(cause.message || "Could not book this worker.");
      return;
    } finally {
      submitting.current = false;
      setSaving(false);
    }
    onCreated();
  }

  return (
    <dialog
      ref={dialog}
      aria-labelledby={showProfile ? "company-worker-profile-title" : "booking-calendar-title"}
      onCancel={(event) => {
        event.preventDefault();
        if (showProfile) toggleProfile(false);
        else if (!submitting.current) onClose();
      }}
      className="fixed inset-0 m-auto max-h-[calc(100dvh-1.5rem)] w-[calc(100%-1.5rem)] max-w-5xl overflow-auto rounded-3xl border-0 bg-white p-0 text-slate-900 shadow-2xl backdrop:bg-slate-950/55"
    >
      {showProfile && profile && (
        <CompanyWorkerProfile profile={profile} onBack={() => toggleProfile(false)} onBook={() => toggleProfile(false)} />
      )}
      <form hidden={showProfile} onSubmit={handleSubmit}>
        <header className="sticky top-0 z-10 flex items-center justify-between gap-3 border-b border-slate-200 bg-white px-4 py-4 sm:px-6">
          <div className="flex items-center gap-3">
            <span className="rounded-xl bg-violet-100 p-2.5 text-violet-700"><CalendarDays size={21} aria-hidden="true" /></span>
            <div>
              <h2 id="booking-calendar-title" className="text-lg font-bold sm:text-xl">Book a worker</h2>
              {selectedProject && <p className="text-sm text-slate-500">{selectedProject.name}</p>}
            </div>
          </div>
          <button type="button" disabled={saving} aria-label="Close booking calendar" onClick={onClose} className={secondary}><X size={18} /></button>
        </header>

        <div className="grid gap-5 p-4 sm:p-6 md:grid-cols-[minmax(0,1.45fr)_minmax(0,1fr)]">
          <fieldset disabled={saving} className="min-w-0 space-y-4">
            <div className="flex flex-wrap items-end gap-2">
              <label className="min-w-0 flex-1 space-y-1.5 text-sm font-semibold">
                <span>Select worker</span>
                <select className={field} value={selectedWorker ? workerId : ""} onChange={(event) => changeWorker(event.target.value)} disabled={loadingOptions || !!optionsError} required>
                  <option value="">{loadingOptions ? "Loading workers…" : "Choose a worker"}</option>
                  {workers.map((worker) => (
                    <option key={worker.id} value={worker.id}>
                      {[worker.firstName, worker.lastName].filter(Boolean).join(" ") || `Worker #${worker.id}`}{worker.profession ? ` · ${worker.profession}` : ""}
                    </option>
                  ))}
                </select>
              </label>
              {profile && (
                <button type="button" onClick={() => toggleProfile(true)} className={secondary}>
                  <Eye size={16} aria-hidden="true" />View profile
                </button>
              )}
            </div>
            {optionsError && (
              <div role="alert" className="space-y-2 text-sm text-red-700">
                <p>{optionsError}</p>
                <button type="button" className={secondary} onClick={() => { setOptionsError(""); setLoadingOptions(true); setOptionsAttempt((attempt) => attempt + 1); }}>Retry</button>
              </div>
            )}
            {!loadingOptions && !optionsError && !workers.length && <p className="text-sm text-slate-500">No verified workers are available to book.</p>}
            {profileError ? (
              <div role="alert" className="space-y-2 text-sm text-red-700">
                <p>{profileError}</p>
                <button type="button" className={secondary} onClick={() => { setProfileError(""); setProfileAttempt((attempt) => attempt + 1); }}>Retry</button>
              </div>
            ) : profile ? (
              <Availability
                month={month} day={day} startsByDay={startsByDay} scheduledAt={scheduledAt}
                onMonthChange={(nextMonth) => { setMonth(nextMonth); selectDay(""); }}
                onDayChange={selectDay}
                onTimeChange={(time) => { setScheduledAt(time); setError(""); }}
              />
            ) : (
              <p role="status" className="rounded-2xl border border-dashed border-slate-200 bg-slate-50 p-5 text-sm text-slate-600">
                {selectedWorker ? "Loading worker profile and availability…"
                  : !loadingOptions && !optionsError && workerId ? "This worker is no longer available to book. Choose another worker."
                  : "Select a worker to see their availability."}
              </p>
            )}
          </fieldset>

          <fieldset disabled={saving} className="min-w-0 space-y-4 rounded-2xl border border-slate-200 bg-slate-50 p-4">
            <h3 className="font-semibold">Booking details</h3>
            <label className="block space-y-1.5 text-sm font-semibold">
              <span>Project</span>
              <select className={field} value={selectedProject ? projectId : ""} onChange={(event) => setProjectId(event.target.value)} disabled={loadingOptions || !!optionsError} required>
                <option value="">{loadingOptions ? "Loading projects…" : "Choose a project"}</option>
                {projects.map((project) => <option key={project.id} value={project.id}>{project.name}</option>)}
              </select>
            </label>
            {selectedProject?.location && <p className="text-sm text-slate-600">{selectedProject.location}</p>}
            {!loadingOptions && !optionsError && !projects.length && <p className="text-sm text-slate-500">Choose a project that is open for bookings.</p>}
            <label className="block space-y-1.5 text-sm font-semibold">
              <span>Service</span>
              <input className={field} value={service} onChange={(event) => setServiceOverride(event.target.value)} placeholder="e.g. Electrical installation" required />
            </label>
            <label className="block space-y-1.5 text-sm font-semibold">
              <span>Amount (MAD)</span>
              <input className={field} type="number" inputMode="decimal" min="0.01" step="0.01" value={amount} onChange={(event) => setAmount(event.target.value)} placeholder="0.00" required />
            </label>
          </fieldset>
        </div>

        <div className="sticky bottom-0 space-y-2 border-t border-slate-200 bg-white px-4 py-4 sm:px-6">
          {error && <p role="alert" className="text-sm text-red-700">{error}</p>}
          <div className="flex flex-wrap items-center justify-between gap-3">
            <p className="text-sm text-slate-600">
              {scheduledAt ? `${displayDate(day, { weekday: "short", day: "numeric", month: "short" })} · ${scheduledAt.slice(11, 16)}` : "Choose a date and start time"}
            </p>
            <div className="flex gap-2">
              <button type="button" disabled={saving} onClick={onClose} className="rounded-xl bg-red-700 px-4 py-2.5 text-sm font-semibold !text-white hover:bg-red-800 disabled:opacity-40">Cancel</button>
              <button type="submit" disabled={saving || !scheduledAt || !selectedProject || !selectedWorker} className="rounded-xl bg-violet-700 px-4 py-2.5 text-sm font-semibold !text-white hover:bg-violet-800 disabled:opacity-45">
                {saving ? "Booking…" : "Create booking"}
              </button>
            </div>
          </div>
        </div>
      </form>
    </dialog>
  );
}
