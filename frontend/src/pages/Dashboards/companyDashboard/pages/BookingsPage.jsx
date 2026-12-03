import { useEffect, useState } from "react";
import { getCompanyBookings, createCompanyBooking, getPlatformWorkers, getMyProjects } from "../services/companyService";
import {
  Bell,
  CalendarDays,
   Eye,
  Plus,
  X,
} from "lucide-react";

const filters = ["All", "Active", "Completed", "Cancelled"];

function getStatusClass(status) {
  if (status === "Completed") return "bg-green-50 text-green-700";
  if (status === "Cancelled") return "bg-red-50 text-red-600";
  if (status === "Accepted") return "bg-blue-50 text-blue-600";
  return "bg-amber-50 text-amber-700";
}

function getStatusDot(status) {
  if (status === "Completed") return "bg-green-500";
  if (status === "Cancelled") return "bg-red-500";
  if (status === "Accepted") return "bg-blue-500";
  return "bg-amber-500";
}

function BookingModal({ booking, onClose, onSave }) {
  const [workerName, setWorkerName] = useState(booking?.worker || "");
  const [service, setService] = useState(booking?.service || "");
  const [project, setProject] = useState(booking?.project || "");
  const [projectId, setProjectId] = useState(
    booking?.raw?.projectId ? String(booking.raw.projectId) : ""
  );
  const [workerId, setWorkerId] = useState(
    booking?.raw?.workerId ? String(booking.raw.workerId) : ""
  );
  const [date, setDate] = useState(booking?.raw?.scheduledAt?.slice(0, 10) || "");
  const [time, setTime] = useState(booking?.time || "09:00");
  const [amount, setAmount] = useState(booking ? String(booking.amount) : "");
  const [error, setError] = useState("");

  const [workers, setWorkers] = useState([]);
  const [projects, setProjects] = useState([]);

  useEffect(() => {
    let cancelled = false;
    (async () => {
      try {
        const wPage = await getPlatformWorkers(0, 100);
        if (!cancelled) {
          const all = (wPage?.content || []).map((w) => ({
            id: w.id,
            name: `${w.firstName ?? ""} ${w.lastName ?? ""}`.trim(),
            profession: w.profession,
          }));
          setWorkers(all);
        }
      } catch {}
      try {
        const ps = await getMyProjects();
        if (!cancelled && Array.isArray(ps)) setProjects(ps);
      } catch {}
    })();
    return () => { cancelled = true; };
  }, []);

  const selectedWorker = workers.find(
    (w) => String(w.id) === String(workerId)
  );

  function handleSubmit(event) {
    event.preventDefault();
    if (!workerId || !projectId || !service.trim() || !date || !amount) {
      setError("Please complete all required fields.");
      return;
    }
    if (!Number.isFinite(Number(workerId)) || !Number.isFinite(Number(projectId))) {
      setError("Please select a valid worker and project.");
      return;
    }
    if (!Number.isFinite(Number(amount)) || Number(amount) <= 0) {
      setError("Amount must be greater than zero.");
      return;
    }
    const formattedDate = new Date(`${date}T12:00:00`)
      .toLocaleDateString("en-GB", { day: "2-digit", month: "short", year: "numeric" })
      .replace(/ /g, " ");

    onSave({
      ...(booking || {}),
      id: booking?.id || `CBK-${String(Date.now()).slice(-4)}`,
      workerId: Number(workerId),
      projectId: Number(projectId),
      worker: workerName,
      profession: selectedWorker?.profession || "Worker",
      service: service.trim(),
      project,
      date: formattedDate,
      rawDate: date,
      scheduledAt: `${date}T${time || "09:00"}:00`,
      time,
      amount: Number(amount),
      status: booking?.status || "Pending",
    });
  }

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/40 p-4"
      onClick={onClose}
    >
      <section
        role="dialog"
        aria-modal="true"
        aria-labelledby="booking-modal-title"
        className="max-h-[90vh] w-full max-w-lg overflow-y-auto rounded-2xl bg-white p-5 shadow-xl sm:p-6"
        onClick={(event) => event.stopPropagation()}
      >
        <div className="flex items-start justify-between gap-3">
          <div>
            <h2 id="booking-modal-title" className="text-lg font-bold text-slate-900">
              {booking ? "Booking Details" : "New Booking"}
            </h2>
            <p className="mt-1 text-sm text-slate-500">
              {booking ? `Booking ${booking.id}` : "Schedule a worker for a project."}
            </p>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close modal"
            className="rounded-lg p-2 text-slate-400 hover:bg-slate-100"
          >
            <X size={18} />
          </button>
        </div>

        {booking ? (
          <div className="mt-5 space-y-3 text-sm">
            <p><span className="font-medium text-slate-500">Worker:</span> {booking.worker}</p>
            <p><span className="font-medium text-slate-500">Service:</span> {booking.service}</p>
            <p><span className="font-medium text-slate-500">Project:</span> {booking.project}</p>
            <p><span className="font-medium text-slate-500">Date:</span> {booking.date} at {booking.time}</p>
            <p><span className="font-medium text-slate-500">Amount:</span> {booking.amount} DH</p>
            <p><span className="font-medium text-slate-500">Status:</span> {booking.status}</p>
            <div className="flex justify-end border-t border-slate-100 pt-4">
              <button
                type="button"
                onClick={onClose}
                className="rounded-lg bg-violet-600 px-4 py-2.5 text-sm font-medium text-white hover:bg-violet-700"
              >
                Close
              </button>
            </div>
          </div>
        ) : (
        <form onSubmit={handleSubmit} className="mt-5 space-y-4">
          <div>
            <label htmlFor="booking-worker" className="mb-1.5 block text-sm font-medium text-slate-700">
              Worker *
            </label>
            <select
              id="booking-worker"
              value={workerId}
              onChange={(e) => {
                const w = workers.find((x) => String(x.id) === String(e.target.value));
                setWorkerId(e.target.value);
                setWorkerName(w?.name || "");
              }}
              className="w-full rounded-lg border border-slate-200 bg-white px-3 py-2.5 text-sm outline-none focus:border-violet-500"
              required
            >
              <option value="">Select a worker</option>
              {workers.map((w) => (
                <option key={w.id} value={w.id}>{w.name} — {w.profession}</option>
              ))}
            </select>
          </div>

          <div>
            <label htmlFor="booking-service" className="mb-1.5 block text-sm font-medium text-slate-700">
              Service *
            </label>
            <input
              id="booking-service"
              value={service}
              onChange={(e) => setService(e.target.value)}
              placeholder="e.g. Electrical installation"
              className="w-full rounded-lg border border-slate-200 px-3 py-2.5 text-sm outline-none focus:border-violet-500"
              required
            />
          </div>

          <div>
            <label htmlFor="booking-project" className="mb-1.5 block text-sm font-medium text-slate-700">
              Project *
            </label>
            <select
              id="booking-project"
              value={projectId}
              onChange={(e) => {
                const selectedId = e.target.value;
                const selectedProject = projects.find(
                  (item) => String(item.id) === selectedId
                );

                setProjectId(selectedId);
                setProject(selectedProject?.name || "");
              }}
              className="w-full rounded-lg border border-slate-200 bg-white px-3 py-2.5 text-sm outline-none focus:border-violet-500"
              required
            >
              <option value="">Select a project</option>
              {projects.map((item) => (
                <option key={item.id} value={String(item.id)}>
                  {item.name}
                </option>
              ))}
            </select>
          </div>

          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
            <div>
              <label htmlFor="booking-date" className="mb-1.5 block text-sm font-medium text-slate-700">
                Date *
              </label>
              <input
                id="booking-date"
                type="date"
                value={date}
                onChange={(e) => setDate(e.target.value)}
                className="w-full rounded-lg border border-slate-200 px-3 py-2.5 text-sm outline-none focus:border-violet-500"
                required
              />
            </div>
            <div>
              <label htmlFor="booking-time" className="mb-1.5 block text-sm font-medium text-slate-700">
                Time
              </label>
              <input
                id="booking-time"
                type="time"
                value={time}
                onChange={(e) => setTime(e.target.value)}
                className="w-full rounded-lg border border-slate-200 px-3 py-2.5 text-sm outline-none focus:border-violet-500"
              />
            </div>
          </div>

          <div>
            <label htmlFor="booking-amount" className="mb-1.5 block text-sm font-medium text-slate-700">
              Amount (DH) *
            </label>
            <input
              id="booking-amount"
              type="number"
              min="1"
              step="0.01"
              value={amount}
              onChange={(e) => setAmount(e.target.value)}
              placeholder="e.g. 850"
              className="w-full rounded-lg border border-slate-200 px-3 py-2.5 text-sm outline-none focus:border-violet-500"
              required
            />
          </div>

          {error && <p role="alert" className="text-sm text-red-600">{error}</p>}

          <div className="flex justify-end gap-3 border-t border-slate-100 pt-4">
            <button
              type="button"
              onClick={onClose}
              className="rounded-lg border border-slate-200 px-4 py-2.5 text-sm font-medium text-slate-600 hover:bg-slate-50"
            >
              Close
            </button>
            <button
              type="submit"
              className="rounded-lg bg-violet-600 px-4 py-2.5 text-sm font-medium text-white hover:bg-violet-700"
            >
              <span className="text-white">{booking ? "Save Changes" : "Create Booking"}</span>
            </button>
          </div>
        </form>
        )}
      </section>
    </div>
  );
}

function SummaryCard({ label, value, color }) {
  return (
    <div className="rounded-xl border border-slate-100 bg-white px-4 py-4 text-center shadow-sm">
      <p className={`text-2xl font-bold ${color}`}>{value}</p>
      <p className="mt-1 text-xs text-slate-500">{label}</p>
    </div>
  );
}

function BookingCard({ booking, onView }) {
  return (
    <div className="rounded-xl border border-slate-100 bg-white p-4 shadow-sm">
      <div className="flex items-start justify-between gap-3">
        <div className="min-w-0">
          <p className="text-xs font-medium text-slate-400">{booking.id}</p>
          <div className="mt-1 flex items-center gap-2.5">
            <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg bg-violet-100 text-xs font-semibold text-violet-700">
              {booking.worker.split(" ").map((p) => p[0]).join("").slice(0, 2)}
            </div>
            <div className="min-w-0">
              <p className="truncate font-semibold text-slate-800">{booking.worker}</p>
              <p className="text-[10px] text-teal-600">{booking.profession}</p>
            </div>
          </div>
        </div>
        <span
          className={`inline-flex shrink-0 items-center gap-1.5 rounded-full px-2.5 py-1 text-[10px] font-semibold ${getStatusClass(booking.status)}`}
        >
          <span className={`h-1.5 w-1.5 rounded-full ${getStatusDot(booking.status)}`} />
          {booking.status}
        </span>
      </div>

      <div className="mt-3 space-y-2 text-xs">
        <div className="flex justify-between">
          <span className="text-slate-400">Service</span>
          <span className="max-w-[60%] truncate text-right text-slate-600">{booking.service}</span>
        </div>
        <div className="flex justify-between">
          <span className="text-slate-400">Project</span>
          <span className="text-slate-600">{booking.project}</span>
        </div>
        <div className="flex justify-between">
          <span className="text-slate-400">Date & Time</span>
          <span className="text-slate-600">{booking.date} · {booking.time}</span>
        </div>
        <div className="flex justify-between">
          <span className="text-slate-400">Amount</span>
          <span className="font-semibold text-slate-700">{booking.amount.toLocaleString("en-US")} DH</span>
        </div>
      </div>

      <div className="mt-3 flex justify-end border-t border-slate-100 pt-3">
        <button
          type="button"
          onClick={() => onView(booking)}
          aria-label={`View booking ${booking.id}`}
          title="View booking details"
          className="rounded-lg border border-slate-200 p-2 text-slate-500 hover:border-violet-200 hover:text-violet-600"
        >
          <Eye size={14} />
        </button>
      </div>
    </div>
  );
}

export default function BookingsPage() {
  const [bookings, setBookings] = useState([]);
  const [loading, setLoading] = useState(true);
  const [loadError, setLoadError] = useState("");
  const [activeFilter, setActiveFilter] = useState("All");
  const [selectedBooking, setSelectedBooking] = useState(null);
  const [showNewBooking, setShowNewBooking] = useState(false);
  const [message, setMessage] = useState("");

  useEffect(() => {
    let cancelled = false;
    (async () => {
      try {
        setLoading(true);
        setLoadError("");
        const data = await getCompanyBookings();
        if (!cancelled) {
          const mapped = (Array.isArray(data) ? data : []).map((b) => {
            const scheduled = b.scheduledAt ? new Date(b.scheduledAt) : null;
            const dateStr = scheduled
              ? scheduled.toLocaleDateString("en-GB", { day: "2-digit", month: "short", year: "numeric" }).replace(/ /g, " ")
              : "";
            const timeStr = scheduled
              ? scheduled.toLocaleTimeString("en-GB", { hour: "2-digit", minute: "2-digit" })
              : "";
            // Status mapping per Taha: NEW-REQUEST -> PENDING, IN-PROGRESS -> APPROVED
            const uiStatus =
              b.status === "NEW-REQUEST"
                ? "Pending"
                : b.status === "IN-PROGRESS"
                ? "Accepted"
                : b.status === "COMPLETED"
                ? "Completed"
                : b.status === "CANCELLED"
                ? "Cancelled"
                : b.status;
            return {
              id: b.id ? `CBK-${b.id}` : "CBK-0000",
              worker: b.worker?.name || (b.workerId ? `Worker #${b.workerId}` : "Unknown"),
              profession: b.worker?.profession || "",
              service: b.service || "",
              project: b.projectId ? `Project #${b.projectId}` : "",
              date: dateStr,
              time: timeStr,
              amount: Number(b.price) || 0,
              status: uiStatus,
              raw: b,
            };
          });
          setBookings(mapped);
        }
      } catch (err) {
        if (!cancelled) setLoadError(err.message || "Failed to load bookings.");
      } finally {
        if (!cancelled) setLoading(false);
      }
    })();
    return () => { cancelled = true; };
  }, []);

  const activeCount = bookings.filter(
    (b) => b.status === "Pending" || b.status === "Accepted" || b.status === "In Progress"
  ).length;

  const completedCount = bookings.filter((b) => b.status === "Completed").length;
  const cancelledCount = bookings.filter((b) => b.status === "Cancelled").length;

  const filteredBookings = bookings.filter((booking) => {
    if (activeFilter === "Active") {
      return ["Pending", "Accepted", "In Progress"].includes(booking.status);
    }
    return activeFilter === "All" || booking.status === activeFilter;
  });

  async function handleSaveBooking(booking) {
    const isNew = !bookings.some((item) => item.id === booking.id);
    if (isNew) {
      try {
        // IDs are selected from the API-backed dropdowns in BookingModal.
        const payload = {
          workerId: Number(booking.workerId),
          projectId: Number(booking.projectId),
          service: booking.service,
          selectedService: booking.service,
          urgency: "NORMAL",
          description: booking.service,
          addressType: "SITE",
          price: Number(booking.amount) || 0,
          location: "",
          scheduledAt: booking.scheduledAt || null,
          photoIds: [],
        };
        if (
          !Number.isFinite(payload.workerId) ||
          !Number.isFinite(payload.projectId) ||
          !payload.scheduledAt
        ) {
          throw new Error("Please select a valid worker, project, date, and time.");
        }

        await createCompanyBooking(payload);
        // reload real data
        const data = await getCompanyBookings();
        const mapped = (Array.isArray(data) ? data : []).map((b) => {
          const scheduled = b.scheduledAt ? new Date(b.scheduledAt) : null;
          const dateStr = scheduled
            ? scheduled.toLocaleDateString("en-GB", { day: "2-digit", month: "short", year: "numeric" }).replace(/ /g, " ")
            : "";
          const timeStr = scheduled
            ? scheduled.toLocaleTimeString("en-GB", { hour: "2-digit", minute: "2-digit" })
            : "";
          const uiStatus =
            b.status === "NEW-REQUEST" ? "Pending"
            : b.status === "IN-PROGRESS" ? "Accepted"
            : b.status === "COMPLETED" ? "Completed"
            : b.status === "CANCELLED" ? "Cancelled"
            : b.status;
          return {
            id: b.id ? `CBK-${b.id}` : "CBK-0000",
            worker: b.worker?.name || (b.workerId ? `Worker #${b.workerId}` : "Unknown"),
            profession: b.worker?.profession || "",
            service: b.service || "",
            project: b.projectId ? `Project #${b.projectId}` : "",
            date: dateStr,
            time: timeStr,
            amount: Number(b.price) || 0,
            status: uiStatus,
            raw: b,
          };
        });
        setBookings(mapped);
        setMessage(`Booking created successfully.`);
      } catch (err) {
        setMessage(err.message || "Failed to create booking.");
      }
    } else {
      setMessage(`Editing is not supported yet.`);
    }
    setShowNewBooking(false);
    setSelectedBooking(null);
  }

  return (
    <div className="min-h-full bg-slate-50">
      <header className="mb-6 flex items-center justify-between gap-3">
        <div>
          <h1 className="text-xl font-bold text-slate-900">Bookings</h1>
          <p className="mt-1 text-xs text-slate-500">Track all worker bookings across projects</p>
        </div>
        <button
          type="button"
          aria-label="Notifications"
          className="relative rounded-lg p-2 text-slate-500 hover:bg-white"
        >
          <Bell size={18} />
          <span className="absolute right-1.5 top-1.5 h-1.5 w-1.5 rounded-full bg-red-500" />
        </button>
      </header>

      <div className="mb-5 grid grid-cols-2 gap-3 xl:grid-cols-4">
        <SummaryCard label="Total Bookings" value={bookings.length} color="text-slate-900" />
        <SummaryCard label="Active" value={activeCount} color="text-orange-500" />
        <SummaryCard label="Completed" value={completedCount} color="text-green-600" />
        <SummaryCard label="Cancelled" value={cancelledCount} color="text-red-500" />
      </div>

      {message && (
        <div
          role="status"
          className={`mb-4 flex items-center justify-between gap-3 rounded-lg border px-4 py-3 text-sm ${
            message.toLowerCase().includes("success")
              ? "border-green-200 bg-green-50 text-green-700"
              : "border-red-200 bg-red-50 text-red-700"
          }`}
        >
          <span>{message}</span>
          <button type="button" onClick={() => setMessage("")} className="font-semibold">Dismiss</button>
        </div>
      )}

      {/* Filter bar + New Booking button */}
      <div className="mb-4 flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <div className="flex flex-wrap gap-1 rounded-lg bg-slate-100 p-1">
          {filters.map((filter) => (
            <button
              key={filter}
              type="button"
              onClick={() => setActiveFilter(filter)}
              className={`rounded-md px-3 py-2 text-xs font-medium transition ${
                activeFilter === filter
                  ? "bg-white text-violet-700 shadow-sm"
                  : "text-slate-500 hover:text-slate-900"
              }`}
            >
              {filter}
            </button>
          ))}
        </div>

        <button
          type="button"
          onClick={() => { setMessage(""); setShowNewBooking(true); }}
          className="inline-flex items-center justify-center gap-2 rounded-lg bg-violet-600 px-4 py-2.5 text-xs font-semibold text-white transition hover:bg-violet-700"
        >
          <Plus size={15} color="#fff" />
          <span className="text-[#fff]">New Booking</span>
        </button>
      </div>

      {loading && (
        <div className="rounded-xl border border-slate-100 bg-white px-4 py-10 text-center text-sm text-slate-500">
          Loading bookings...
        </div>
      )}

      {loadError && (
        <div role="alert" className="mb-4 rounded-lg border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-700">
          {loadError}
        </div>
      )}

      {/* Desktop table (hidden on mobile) */}
      {!loading && !loadError && (
      <section className="hidden overflow-hidden rounded-xl border border-slate-100 bg-white shadow-sm lg:block">
        <div className="overflow-x-auto">
          <table className="w-full min-w-[1000px] text-left">
            <thead className="bg-slate-50">
              <tr className="text-[11px] font-medium text-slate-500">
                {["Booking", "Worker", "Service", "Project", "Date & Time", "Amount", "Status", "Actions"].map((h) => (
                  <th key={h} className="px-4 py-3 font-medium">{h}</th>
                ))}
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {filteredBookings.map((booking) => (
                <tr key={booking.id} className="text-xs transition hover:bg-slate-50">
                  <td className="whitespace-nowrap px-4 py-4 font-medium text-slate-400">{booking.id}</td>
                  <td className="px-4 py-4">
                    <div className="flex items-center gap-2.5">
                      <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg bg-violet-100 text-xs font-semibold text-violet-700">
                        {booking.worker.split(" ").map((p) => p[0]).join("").slice(0, 2)}
                      </div>
                      <div>
                        <p className="whitespace-nowrap font-semibold text-slate-800">{booking.worker}</p>
                        <p className="mt-1 text-[10px] text-teal-600">{booking.profession}</p>
                      </div>
                    </div>
                  </td>
                  <td className="max-w-48 px-4 py-4 text-slate-600">{booking.service}</td>
                  <td className="whitespace-nowrap px-4 py-4 text-slate-500">{booking.project}</td>
                  <td className="whitespace-nowrap px-4 py-4">
                    <p className="font-medium text-slate-700">{booking.date}</p>
                    <p className="mt-1 text-[10px] text-slate-400">{booking.time}</p>
                  </td>
                  <td className="whitespace-nowrap px-4 py-4 font-semibold text-slate-700">
                    {booking.amount.toLocaleString("en-US")} DH
                  </td>
                  <td className="px-4 py-4">
                    <span className={`inline-flex items-center gap-1.5 whitespace-nowrap rounded-full px-2.5 py-1 text-[10px] font-semibold ${getStatusClass(booking.status)}`}>
                      <span className={`h-1.5 w-1.5 rounded-full ${getStatusDot(booking.status)}`} />
                      {booking.status}
                    </span>
                  </td>
                  <td className="px-4 py-4">
                    <button
                      type="button"
                      onClick={() => setSelectedBooking(booking)}
                      aria-label={`View booking ${booking.id}`}
                      title="View booking details"
                      className="rounded-lg border border-slate-200 p-2 text-slate-500 hover:border-violet-200 hover:text-violet-600"
                    >
                      <Eye size={14} />
                    </button>
                  </td>
                </tr>
              ))}
              {filteredBookings.length === 0 && (
                <tr>
                  <td colSpan={8} className="px-4 py-12 text-center">
                    <CalendarDays size={28} className="mx-auto text-slate-300" />
                    <p className="mt-3 text-sm font-semibold text-slate-700">No bookings found</p>
                    <p className="mt-1 text-xs text-slate-500">Choose another status or create a new booking.</p>
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
        <div className="border-t border-slate-100 px-4 py-3 text-xs text-slate-500">
          Showing {filteredBookings.length} of {bookings.length} bookings
        </div>
      </section>

      )}

      {/* Mobile card layout (hidden on desktop) */}
      {!loading && !loadError && (
      <div className="space-y-3 lg:hidden">
        {filteredBookings.length === 0 ? (
          <div className="rounded-xl border border-dashed border-slate-300 bg-white px-4 py-12 text-center">
            <CalendarDays size={28} className="mx-auto text-slate-300" />
            <p className="mt-3 text-sm font-semibold text-slate-700">No bookings found</p>
            <p className="mt-1 text-xs text-slate-500">Choose another status or create a new booking.</p>
          </div>
        ) : (
          filteredBookings.map((booking) => (
            <BookingCard key={booking.id} booking={booking} onView={setSelectedBooking} />
          ))
        )}
        {filteredBookings.length > 0 && (
          <div className="text-center text-xs text-slate-500">
            Showing {filteredBookings.length} of {bookings.length} bookings
          </div>
        )}
      </div>

      )}

      {(showNewBooking || selectedBooking) && (
        <BookingModal
          key={selectedBooking?.id || "new-booking"}
          booking={selectedBooking}
          onClose={() => { setShowNewBooking(false); setSelectedBooking(null); }}
          onSave={handleSaveBooking}
        />
      )}
    </div>
  );
}