import { useEffect, useRef, useState } from "react";
import { CalendarDays, Eye, Plus, X } from "lucide-react";
import BookingCalendar from "../componentsDashboard/BookingCalendar";
import CompanyPageHeader from "../componentsDashboard/CompanyPageHeader";
import { cancelCompanyBooking, getCompanyBookings, getMyProjects } from "../services/companyService";

const filters = ["All", "Active", "Completed", "Cancelled"];
const columns = ["Booking", "Worker", "Service", "Project", "Date & Time", "Amount", "Status", "Actions"];
const statuses = {
  "NEW-REQUEST": "Pending",
  "IN-PROGRESS": "Accepted",
  ACCEPTED: "Accepted",
  PENDING: "Pending",
  COMPLETED: "Completed",
  CANCELLED: "Cancelled",
  "NO-SHOW": "No show",
  REJECTED: "Rejected",
};
const statusStyles = {
  Pending: "bg-amber-50 text-amber-800",
  Accepted: "bg-blue-50 text-blue-700",
  Completed: "bg-emerald-50 text-emerald-700",
  Cancelled: "bg-red-50 text-red-700",
  Rejected: "bg-red-50 text-red-700",
  "No show": "bg-red-50 text-red-700",
};
const secondary = "inline-flex items-center justify-center gap-2 rounded-xl border border-slate-200 bg-white px-3 py-2 text-sm font-semibold !text-slate-700 hover:border-violet-200 hover:bg-violet-50 hover:!text-violet-700";

function labelFor(value) {
  if (!value) return "—";
  return value.toLowerCase().replace(/[-_]+/g, " ").replace(/^./, (letter) => letter.toUpperCase());
}

function formatSchedule(value) {
  if (!value) return { date: "—", time: "" };

  // Preserve wall-clock values from the API's LocalDateTime fields.
  const local = /^\d{4}-\d{2}-\d{2}T\d{2}:\d{2}(?::\d{2}(?:\.\d+)?)?$/.test(value);
  const parsed = new Date(local ? `${value}Z` : value);
  if (Number.isNaN(parsed.getTime())) return { date: "—", time: "" };

  const timeZone = local ? "UTC" : "Africa/Casablanca";
  return {
    date: parsed.toLocaleDateString("en-GB", { day: "2-digit", month: "short", year: "numeric", timeZone }),
    time: parsed.toLocaleTimeString("en-GB", { hour: "2-digit", minute: "2-digit", timeZone }),
  };
}

function normalizeBooking(booking, projectsById) {
  const { worker, workerId, projectId } = booking;
  const project = projectId == null ? null : projectsById.get(String(projectId));
  const currency = /^[A-Z]{3}$/.test(booking.currency ?? "") ? booking.currency : "MAD";
  const amount = booking.price == null || !Number.isFinite(Number(booking.price))
    ? "—"
    : Number(booking.price).toLocaleString("en-GB", { style: "currency", currency, currencyDisplay: "code" });

  return {
    ...booking,
    reference: `CBK-${booking.id}`,
    workerName: [worker?.firstName, worker?.lastName].filter(Boolean).join(" ").trim()
      || worker?.name || (workerId == null ? "Unknown worker" : `Worker #${workerId}`),
    avatar: worker?.avatar,
    profession: worker?.profession,
    projectName: project?.name || (projectId == null ? "—" : `Project #${projectId}`),
    projectLocation: project?.location,
    service: booking.service || booking.selectedService || "—",
    amount,
    status: statuses[booking.status] || labelFor(booking.status),
    ...formatSchedule(booking.scheduledAt),
  };
}

function WorkerIdentity({ booking }) {
  const [avatarFailed, setAvatarFailed] = useState(false);
  const initials = booking.workerName.split(/\s+/).slice(0, 2).map((word) => word[0]).join("").toUpperCase();

  return (
    <div className="flex min-w-0 items-center gap-3">
      <span className="flex h-10 w-10 shrink-0 items-center justify-center overflow-hidden rounded-xl bg-violet-100 text-xs font-bold text-violet-800">
        {booking.avatar && !avatarFailed ? (
          <img src={booking.avatar} alt="" loading="lazy" onError={() => setAvatarFailed(true)} className="h-full w-full object-cover" />
        ) : <span aria-hidden="true">{initials}</span>}
      </span>
      <div className="min-w-0">
        <p className="break-words font-semibold text-slate-900">{booking.workerName}</p>
        {booking.profession && <p className="mt-0.5 break-words text-xs text-slate-500">{booking.profession}</p>}
      </div>
    </div>
  );
}

function StatusBadge({ status }) {
  return (
    <span className={`inline-flex items-center gap-1.5 whitespace-nowrap rounded-full px-2.5 py-1 text-xs font-semibold ${statusStyles[status] ?? "bg-slate-100 text-slate-700"}`}>
      <span aria-hidden="true" className="h-1.5 w-1.5 rounded-full bg-current" />
      {status}
    </span>
  );
}

function ViewBookingButton({ booking, onView }) {
  return (
    <button type="button" onClick={() => onView(booking)} aria-label={`View booking ${booking.reference}`} className={secondary}>
      <Eye size={15} aria-hidden="true" />
      View
    </button>
  );
}

function BookingDetails({ booking, onClose, onCancelled }) {
  const dialogRef = useRef(null);
  const submitting = useRef(false);
  const [confirmCancellation, setConfirmCancellation] = useState(false);
  const [reason, setReason] = useState("");
  const [cancelling, setCancelling] = useState(false);
  const [cancelError, setCancelError] = useState("");
  const canCancel = booking.status === "Pending" || booking.status === "Accepted";
  const cancelledAt = formatSchedule(booking.cancelledAt);
  const fields = [
    ["Booking", booking.reference],
    ["Service", booking.service],
    ["Project", booking.projectName],
    ["Date & Time", [booking.date, booking.time].filter(Boolean).join(" · ")],
    ["Amount", booking.amount],
    ["Location", booking.location || booking.projectLocation],
    ["Urgency", booking.urgency && labelFor(booking.urgency)],
    ["Address type", booking.addressType && labelFor(booking.addressType)],
    ["Cancelled at", booking.cancelledAt && [cancelledAt.date, cancelledAt.time].filter(Boolean).join(" · ")],
    ["Cancellation reason", booking.cancellationReason],
  ];

  useEffect(() => {
    const dialog = dialogRef.current;
    dialog.showModal();
    return () => dialog.close();
  }, []);

  async function handleCancellation(event) {
    event.preventDefault();
    if (!canCancel || !reason.trim() || submitting.current) return;
    submitting.current = true;
    setCancelling(true);
    setCancelError("");
    try {
      await cancelCompanyBooking(booking.id, reason.trim());
      onCancelled();
    } catch (cause) {
      setCancelError(cause.message || "Unable to cancel this booking.");
    } finally {
      submitting.current = false;
      setCancelling(false);
    }
  }

  return (
    <dialog ref={dialogRef} aria-labelledby="booking-details-title" onCancel={(event) => { event.preventDefault(); if (!submitting.current) onClose(); }} className="fixed inset-0 m-auto max-h-[calc(100dvh-1.5rem)] w-[calc(100%-1.5rem)] max-w-xl overflow-auto rounded-3xl border-0 bg-white p-0 shadow-2xl backdrop:bg-slate-950/55">
      <header className="sticky top-0 z-10 flex items-center justify-between gap-3 border-b border-slate-200 bg-white px-4 py-4 sm:px-6">
        <div className="flex items-center gap-3">
          <span className="rounded-xl bg-violet-100 p-2.5 text-violet-700"><CalendarDays size={21} aria-hidden="true" /></span>
          <h2 id="booking-details-title" className="text-lg font-bold text-slate-900">Booking details</h2>
        </div>
        <button type="button" onClick={onClose} disabled={cancelling} aria-label="Close booking details" className={secondary}><X size={18} /></button>
      </header>
      <div className="space-y-4 bg-slate-50/70 p-4 text-sm sm:p-6">
        <div className="flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-slate-200 bg-white p-4">
          <WorkerIdentity key={booking.avatar} booking={booking} />
          <StatusBadge status={booking.status} />
        </div>
        <dl className="grid gap-x-4 gap-y-4 rounded-2xl border border-slate-200 bg-white p-4 sm:grid-cols-2">
          {fields.filter(([, value]) => value).map(([label, value]) => (
            <div key={label} className="min-w-0">
              <dt className="text-xs font-medium text-slate-500">{label}</dt>
              <dd className="mt-1 break-words font-semibold text-slate-900">{value}</dd>
            </div>
          ))}
          {booking.description && (
            <div className="min-w-0 sm:col-span-2">
              <dt className="text-xs font-medium text-slate-500">Description</dt>
              <dd className="mt-1 whitespace-pre-wrap break-words text-slate-900">{booking.description}</dd>
            </div>
          )}
        </dl>
        {canCancel && (
          confirmCancellation ? (
            <form onSubmit={handleCancellation} className="space-y-3 rounded-2xl border border-red-200 bg-white p-4">
              <label htmlFor="booking-cancellation-reason" className="block text-sm font-semibold text-slate-900">Cancellation reason</label>
              <textarea
                id="booking-cancellation-reason"
                value={reason}
                onChange={(event) => { setReason(event.target.value); setCancelError(""); }}
                rows={3}
                maxLength={255}
                required
                disabled={cancelling}
                className="w-full resize-y rounded-xl border border-slate-200 p-3 text-sm focus:border-red-500 focus:outline-none focus:ring-2 focus:ring-red-100"
              />
              {cancelError && <p role="alert" className="text-sm text-red-700">{cancelError}</p>}
              <div className="flex flex-wrap justify-end gap-2">
                <button type="button" className={secondary} disabled={cancelling} onClick={() => { setConfirmCancellation(false); setCancelError(""); }}>Keep booking</button>
                <button type="submit" disabled={cancelling || !reason.trim()} className="rounded-xl bg-red-700 px-4 py-2 text-sm font-semibold !text-white hover:bg-red-800 disabled:opacity-45">
                  {cancelling ? "Cancelling…" : "Confirm cancellation"}
                </button>
              </div>
            </form>
          ) : (
            <div className="flex justify-end">
              <button type="button" onClick={() => setConfirmCancellation(true)} className="rounded-xl bg-red-700 px-4 py-2 text-sm font-semibold !text-white hover:bg-red-800">Cancel booking</button>
            </div>
          )
        )}
      </div>
    </dialog>
  );
}

function SummaryCard({ label, value, color }) {
  return (
    <div className="rounded-2xl border border-slate-200 bg-white p-4">
      <p className="text-xs font-medium text-slate-500">{label}</p>
      <p className={`mt-1 text-2xl font-bold tabular-nums ${color}`}>{value}</p>
    </div>
  );
}

function BookingCard({ booking, onView }) {
  return (
    <article className="rounded-2xl border border-slate-200 bg-white p-4 text-sm">
      <div className="mb-3 flex flex-wrap items-center justify-between gap-2">
        <p className="font-semibold text-violet-800">{booking.reference}</p>
        <StatusBadge status={booking.status} />
      </div>
      <WorkerIdentity key={booking.avatar} booking={booking} />
      <dl className="mt-4 grid grid-cols-2 gap-3 border-t border-slate-100 pt-3">
        {[
          ["Service", booking.service],
          ["Project", booking.projectName],
          ["Date & Time", [booking.date, booking.time].filter(Boolean).join(" · ")],
          ["Amount", booking.amount],
        ].map(([label, value]) => (
          <div key={label} className="min-w-0">
            <dt className="text-xs text-slate-500">{label}</dt>
            <dd className="mt-0.5 break-words font-medium text-slate-900">{value}</dd>
          </div>
        ))}
      </dl>
      <div className="mt-3 flex justify-end"><ViewBookingButton booking={booking} onView={onView} /></div>
    </article>
  );
}

function BookingTable({ bookings, onView }) {
  return (
    <div className="hidden overflow-x-auto rounded-2xl border border-slate-200 bg-white lg:block">
      <table className="w-full min-w-[850px] text-left text-sm">
        <thead className="border-b border-slate-200 bg-slate-50 text-xs text-slate-600">
          <tr>
            {columns.map((heading) => <th key={heading} scope="col" className="whitespace-nowrap px-4 py-3 font-semibold">{heading}</th>)}
          </tr>
        </thead>
        <tbody className="divide-y divide-slate-100">
          {bookings.map((booking) => (
            <tr key={booking.id} className="align-middle transition-colors hover:bg-slate-50/80">
              <th scope="row" className="whitespace-nowrap px-4 py-4 font-semibold text-violet-800">{booking.reference}</th>
              <td className="min-w-40 px-4 py-4"><WorkerIdentity key={booking.avatar} booking={booking} /></td>
              <td className="min-w-28 max-w-56 break-words px-4 py-4 text-slate-700">{booking.service}</td>
              <td className="min-w-32 max-w-56 break-words px-4 py-4">
                <p className="font-medium text-slate-900">{booking.projectName}</p>
                {booking.projectLocation && <p className="mt-0.5 text-xs text-slate-500">{booking.projectLocation}</p>}
              </td>
              <td className="whitespace-nowrap px-4 py-4">
                <p className="font-medium text-slate-900">{booking.date}</p>
                {booking.time && <p className="mt-0.5 text-xs tabular-nums text-slate-500">{booking.time}</p>}
              </td>
              <td className="whitespace-nowrap px-4 py-4 font-semibold tabular-nums text-slate-900">{booking.amount}</td>
              <td className="px-4 py-4"><StatusBadge status={booking.status} /></td>
              <td className="px-4 py-4"><ViewBookingButton booking={booking} onView={onView} /></td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}

export default function BookingsPage({ bookingCreated = false }) {
  const [bookings, setBookings] = useState([]);
  const [loading, setLoading] = useState(true);
  const [loadError, setLoadError] = useState("");
  const [projectNamesUnavailable, setProjectNamesUnavailable] = useState(false);
  const [activeFilter, setActiveFilter] = useState("All");
  const [selectedBooking, setSelectedBooking] = useState(null);
  const [showNewBooking, setShowNewBooking] = useState(false);
  const [message, setMessage] = useState(bookingCreated ? "Booking created successfully." : "");
  const [refreshKey, setRefreshKey] = useState(0);

  useEffect(() => {
    let active = true;
    Promise.allSettled([getCompanyBookings(), getMyProjects()]).then(([bookingResult, projectResult]) => {
      if (!active) return;
      setLoading(false);
      if (bookingResult.status === "rejected" || !Array.isArray(bookingResult.value)) {
        setLoadError(bookingResult.reason?.message || "Failed to load bookings.");
        return;
      }

      const projects = Array.isArray(projectResult.value) ? projectResult.value : [];
      const projectsById = new Map(projects.map((project) => [String(project.id), project]));
      setBookings(bookingResult.value.map((booking) => normalizeBooking(booking, projectsById)));
      setProjectNamesUnavailable(!Array.isArray(projectResult.value) && bookingResult.value.some((booking) => booking.projectId != null));
    });
    return () => { active = false; };
  }, [refreshKey]);

  function reloadBookings() {
    setLoadError("");
    setProjectNamesUnavailable(false);
    setLoading(true);
    setRefreshKey((previous) => previous + 1);
  }

  const isActive = (booking) => booking.status === "Pending" || booking.status === "Accepted";
  const filteredBookings = bookings.filter((booking) => {
    if (activeFilter === "Active") return isActive(booking);
    return activeFilter === "All" || booking.status === activeFilter;
  });

  return (
    <div className="min-h-full bg-slate-50 pb-20">
      <CompanyPageHeader title="Bookings" subtitle="Track worker bookings across your projects." icon={CalendarDays} className="mb-6" />

      <div className="mb-5 grid grid-cols-2 gap-3 sm:grid-cols-4">
        <SummaryCard label="Total bookings" value={bookings.length} color="text-slate-900" />
        <SummaryCard label="Active" value={bookings.filter(isActive).length} color="text-violet-700" />
        <SummaryCard label="Completed" value={bookings.filter((booking) => booking.status === "Completed").length} color="text-emerald-700" />
        <SummaryCard label="Cancelled" value={bookings.filter((booking) => booking.status === "Cancelled").length} color="text-red-700" />
      </div>

      {message && (
        <div role="status" className="mb-4 flex items-center justify-between gap-3 rounded-xl border border-violet-100 bg-violet-50 px-4 py-3 text-sm text-violet-800">
          <span>{message}</span>
          <button type="button" onClick={() => setMessage("")} className="font-semibold">Dismiss</button>
        </div>
      )}

      <div className="mb-4 flex flex-wrap items-center justify-between gap-3">
        <div className="flex flex-wrap gap-1 rounded-xl bg-slate-100 p-1">
          {filters.map((filter) => (
            <button key={filter} type="button" aria-pressed={activeFilter === filter} onClick={() => setActiveFilter(filter)} className="rounded-lg px-3 py-2 text-sm font-medium !text-slate-600 hover:bg-white/60 aria-pressed:bg-white aria-pressed:!text-violet-800 aria-pressed:shadow-sm">
              {filter}
            </button>
          ))}
        </div>
        <button type="button" onClick={() => { setMessage(""); setShowNewBooking(true); }} className="inline-flex items-center gap-2 rounded-xl bg-violet-700 px-4 py-2.5 text-sm font-semibold !text-white hover:bg-violet-800">
          <Plus size={16} aria-hidden="true" /> New Booking
        </button>
      </div>

      {loading && <p role="status" className="rounded-2xl border border-slate-200 bg-white p-6 text-center text-sm text-slate-500">Loading bookings…</p>}
      {loadError && (
        <div role="alert" className="mb-4 flex flex-wrap items-center justify-between gap-2 rounded-xl border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-700">
          {loadError}<button type="button" className={secondary} onClick={reloadBookings}>Retry</button>
        </div>
      )}
      {!loading && !loadError && (
        <>
          {projectNamesUnavailable && (
            <div role="status" className="mb-4 flex flex-wrap items-center justify-between gap-2 rounded-xl border border-slate-200 bg-white px-4 py-3 text-sm text-slate-600">
              Project names are unavailable. Showing project IDs.
              <button type="button" className={secondary} onClick={reloadBookings}>Retry</button>
            </div>
          )}
          {filteredBookings.length ? (
            <>
              <BookingTable bookings={filteredBookings} onView={setSelectedBooking} />
              <div className="space-y-3 lg:hidden">
                {filteredBookings.map((booking) => <BookingCard key={booking.id} booking={booking} onView={setSelectedBooking} />)}
              </div>
              <p className="mt-3 px-1 text-xs text-slate-500">Showing {filteredBookings.length} of {bookings.length} bookings</p>
            </>
          ) : (
            <div className="rounded-2xl border border-dashed border-slate-300 bg-white px-4 py-10 text-center">
              <CalendarDays size={26} className="mx-auto text-slate-400" aria-hidden="true" />
              <p className="mt-3 text-sm font-semibold text-slate-700">No bookings found</p>
              <p className="mt-1 text-xs text-slate-500">Choose another status or create a new booking.</p>
            </div>
          )}
        </>
      )}

      {selectedBooking && (
        <BookingDetails
          booking={selectedBooking}
          onClose={() => setSelectedBooking(null)}
          onCancelled={() => {
            setSelectedBooking(null);
            setMessage("Booking cancelled successfully.");
            reloadBookings();
          }}
        />
      )}
      {showNewBooking && (
        <BookingCalendar
          onClose={() => setShowNewBooking(false)}
          onCreated={() => {
            setShowNewBooking(false);
            setMessage("Booking created successfully.");
            reloadBookings();
          }}
        />
      )}
    </div>
  );
}
