import { useState } from "react";
import { CalendarDays, CheckCircle2, WalletCards, Heart, Trash2, MapPin, CircleDollarSign, MessageSquare, ChevronRight } from "lucide-react";

// --------------------------------------------------
// Constants and helpers
// --------------------------------------------------

export const statusStyles = {
  pending: "bg-slate-100 text-slate-600",
  "new-request": "bg-slate-100 text-slate-600",
  accepted: "bg-blue-50 text-blue-700",
  arriving: "bg-amber-50 text-amber-700",
  "in-progress": "bg-teal-50 text-teal-700",
  completed: "bg-emerald-50 text-emerald-700",
  cancelled: "bg-red-50 text-red-600",
  rejected: "bg-red-50 text-red-600",
  disputed: "bg-purple-50 text-purple-700",
};

const DEFAULT_AVATAR =
  "https://www.gravatar.com/avatar/2c7d99fe281ecd3bcd65ab915bac6dd5?s=250";

function normalizeStatus(status) {
  return String(status || "pending")
    .toLowerCase()
    .replaceAll("_", "-")
    .replaceAll(" ", "-");
}

function getStatusLabel(status) {
  return normalizeStatus(status)
    .split("-")
    .map((word) => word.charAt(0).toUpperCase() + word.slice(1))
    .join(" ");
}

function formatDate(date) {
  if (!date) return "Date not specified";

  const parsedDate = new Date(date);

  if (Number.isNaN(parsedDate.getTime())) {
    return "Date not specified";
  }

  return parsedDate.toLocaleString("en-GB", {
    day: "numeric",
    month: "short",
    year: "numeric",
    hour: "2-digit",
    minute: "2-digit",
  });
}

function getRelativeTime(date) {

  if (!date) 
    return "";

  const parsedDate = new Date(date);

  if (Number.isNaN(parsedDate.getTime())) 
    return "";

  const difference = Date.now() - parsedDate.getTime();
  const minutes = Math.floor(difference / 60000);

  if (minutes < 0) 
    return formatDate(date);
  if (minutes < 1) 
    return "Just now";
  if (minutes < 60)
    return `${minutes} min ago`;

  const hours = Math.floor(minutes / 60);

  if (hours < 24) return `${hours}h ago`;

  const days = Math.floor(hours / 24);

  if (days < 7) return `${days}d ago`;

  return parsedDate.toLocaleDateString();
}

function formatMoney(value, currency = "DH") {
  const amount = Number(value ?? 0);

  return `${amount.toLocaleString("en-US", {
    maximumFractionDigits: 2,
  })} ${currency || "DH"}`;
}

// --------------------------------------------------
// Reusable components
// --------------------------------------------------

export function Metric({
  label,
  value,
  icon: Icon,
  note,
  tone = "teal",
}) {
  const tones = {
    teal: "bg-teal-50 text-teal-700",
    blue: "bg-blue-50 text-blue-700",
    amber: "bg-amber-50 text-amber-700",
    purple: "bg-purple-50 text-purple-700",
  };

  return (
    <div className="rounded-2xl border border-slate-100 bg-white p-4">
      <div
        className={`mb-3 flex h-9 w-9 items-center justify-center rounded-xl ${
          tones[tone] || tones.teal
        }`}
      >
        <Icon size={16} />
      </div>

      <div className="text-2xl font-bold text-slate-900">
        {value}
      </div>

      <div className="mt-1 text-xs font-semibold text-slate-600">
        {label}
      </div>

      <p className="mt-1 text-[10px] text-slate-400">
        {note}
      </p>
    </div>
  );
}

export function PageHeader({ title, subtitle, action }) {
  return (
    <div className="flex flex-col justify-between gap-3 sm:flex-row sm:items-start">
      <div>
        <div className="text-xl font-bold text-slate-900">
          {title}
        </div>

        <p className="mt-1 text-sm text-slate-400">
          {subtitle}
        </p>
      </div>

      {action}
    </div>
  );
}

export function Button({
  children,
  onClick,
  primary,
  danger,
  disabled,
  className = "",
}) {
  return (
    <button
      type="button"
      disabled={disabled}
      onClick={onClick}
      className={`inline-flex items-center justify-center gap-2 rounded-xl px-3.5 py-2.5 text-xs font-bold transition-colors disabled:cursor-not-allowed disabled:opacity-40 ${
        primary
          ? "bg-teal-700 !text-white hover:bg-teal-800"
          : danger
          ? "border border-red-100 bg-red-50 !text-red-600 hover:bg-red-200"
          : "border border-slate-200 bg-white text-slate-600 hover:bg-slate-50"
      } ${className}`}
    >
      {children}
    </button>
  );
}

// --------------------------------------------------
// Worker card
// --------------------------------------------------

export function WorkerMiniCard({
  worker,
  onOpen,
  onRemove,
}) {
  if (!worker) return null;

  return (
    <div className="rounded-2xl border border-slate-100 bg-white p-4">
      <div className="flex items-center gap-3">
        <div className="relative">
          <img
            src={worker.avatar || worker.photo || DEFAULT_AVATAR}
            alt={worker.name || "Worker"}
            onError={(event) => {
              event.currentTarget.src = DEFAULT_AVATAR;
            }}
            className="h-12 w-12 rounded-xl object-cover"
          />

          <span
            className={`absolute -bottom-1 -right-1 h-3.5 w-3.5 rounded-full border-2 border-white ${
              worker.available
                ? "bg-emerald-500"
                : "bg-slate-300"
            }`}
          />
        </div>

        <div className="min-w-0 flex-1">
          <div className="truncate text-sm font-bold text-slate-800">
            {worker.name || "Worker"}
          </div>

          <div className="text-xs font-semibold text-teal-700">
            {worker.profession || "Professional"}
          </div>

          <div className="mt-1 flex flex-wrap gap-3 text-[10px] text-slate-500">
            <span>★ {Number(worker.rating || 0).toFixed(1)}</span>
            <span>
              {Number(worker.reliability || 0)}% reliable
            </span>
            {worker.distance != null && (
              <span>{worker.distance} km</span>
            )}
          </div>
        </div>
      </div>

      <div className="mt-3 flex gap-2 border-t border-slate-50 pt-3">
        <Button
          onClick={() => onOpen?.(worker)}
          className="flex-1"
        >
          View Profile
        </Button>

        {onRemove ? (
          <Button onClick={() => onRemove(worker)} danger>
            <Trash2 size={13} />
          </Button>
        ) : null}
      </div>
    </div>
  );
}


export default function DashboardPage({
  navigate,
  onOpenWorker,
  workers = [],
  onOpenBooking,
  bookings = [],
  dashboardData,
  cityName,
  customerProfile,
}) {
  const [showFullDescription, setShowFullDescription] = useState(false);

  const customer = dashboardData?.customer;
  const statistics = dashboardData?.statistics;

  const upcomingBooking = dashboardData?.upcomingBooking;

  const recentBookings = Array.isArray(dashboardData?.recentBookings)
    ? dashboardData.recentBookings
    : Array.isArray(bookings)
    ? bookings
    : [];

  const recentActivity = Array.isArray(dashboardData?.recentActivity)
    ? dashboardData.recentActivity
    : [];

  // Customer information
  const name =
    customer?.firstName ||
    customerProfile?.personalInfo?.firstName ||
    "there";

  const workerId = upcomingBooking?.worker?.id || null;

  const customerCity =
    customer?.city ||
    (typeof cityName === "string" ? cityName : cityName?.city) ||
    "your area";

  const availableWorkers = Array.isArray(workers)
    ? workers
    : [];

  // Statistics
  const totalBookings = statistics?.totalBookings ?? 0;
  const bookingsChange = statistics?.bookingsChange ?? 0;

  const completedBookings = statistics?.completedBookings ?? 0;
  const completionRate = statistics?.completionRate ?? 0;

  const totalSpent = statistics?.totalSpent ?? 0;
  const spendingChange = statistics?.spendingChange ?? 0;

  const favoriteWorkers = statistics?.favoriteWorkers ?? 0;
  const availableFavoriteWorkers =
    statistics?.availableFavoriteWorkers ?? 0;

  const upcomingWorker = upcomingBooking?.worker;

  const upcomingWorkerName =
    upcomingWorker?.name ||
    [
      upcomingWorker?.firstName,
      upcomingWorker?.lastName,
    ]
      .filter(Boolean)
      .join(" ") ||
    "Worker";

  const upcomingStatus = normalizeStatus(upcomingBooking?.status);

  return (
    <div className="space-y-5">


      <PageHeader
        title="My Dashboard"
        subtitle={`Welcome back, ${name}! Manage your bookings, discover trusted workers, and keep track of your activity.`}
      />



      <div className="grid grid-cols-2 gap-4 xl:grid-cols-4">
        <Metric
          label="Total Bookings"
          value={totalBookings}
          icon={CalendarDays}
          note={`${bookingsChange > 0 ? "+" : ""}${bookingsChange} vs previous period`}
        />

        <Metric
          label="Completed Jobs"
          value={completedBookings}
          icon={CheckCircle2}
          note={`${completionRate}% completion rate`}
          tone="blue"
        />

        <Metric
          label="Total Spent"
          value={formatMoney(totalSpent)}
          icon={WalletCards}
          note={`${spendingChange > 0 ? "+" : ""}${spendingChange}% vs previous period`}
          tone="amber"
        />

        <Metric
          label="Favorite Workers"
          value={favoriteWorkers}
          icon={Heart}
          note={`${availableFavoriteWorkers} available now`}
          tone="purple"
        />
      </div>



      <div className="grid gap-5 xl:grid-cols-3">
        <div className="rounded-2xl bg-slate-900 p-5 text-white xl:col-span-2">
          {upcomingBooking ? (
            <>
              <div className="mb-4 flex items-center justify-between">
                <div>
                  <div className="text-sm font-bold">
                    Upcoming Booking
                  </div>

                  <p className="mt-1 text-xs text-slate-400">
                    {formatDate(upcomingBooking.scheduledAt)}
                  </p>
                </div>

                <span
                  className={`rounded-full px-3 py-1 text-[10px] font-bold ${
                    statusStyles[upcomingStatus] ||
                    "bg-slate-100 text-slate-600"
                  }`}
                >
                  {getStatusLabel(upcomingBooking.status)}
                </span>
              </div>

              <div className="flex flex-col gap-4 sm:flex-row sm:items-center">
                <img
                  src={upcomingWorker?.avatar || DEFAULT_AVATAR}
                  alt={upcomingWorkerName}
                  onClick={() => window.location.href = `/customer/workers/${upcomingBooking.worker.id}`}
                  onError={(event) => {
                    event.currentTarget.src = DEFAULT_AVATAR;
                  }}
                  className="h-16 w-16 rounded-2xl object-cover cursor-pointer"
                />
                <div className="flex-1">
                  <div className="font-bold">
                    {upcomingWorkerName}
                  </div>

                  <div className="text-xs font-semibold text-teal-300">
                    {upcomingBooking.service || "Service"}{" "}
                    {upcomingBooking.description && (
                      <button
                        type="button"
                        onClick={() => setShowFullDescription((prev) => !prev)}
                        className="text-left text-xs font-semibold text-teal-300 hover:text-teal-200"
                      >
                        {showFullDescription
                          ? upcomingBooking.description
                          : ` ${upcomingBooking.description.slice(0, 20)}${
                              upcomingBooking.description.length > 20 ? "..." : ""
                            }`}

                        {upcomingBooking.description.length > 20 && (
                          <span className="ml-1 underline">
                            {showFullDescription ? "Show less" : "Read more"}
                          </span>
                        )}
                      </button>
                    )}
                  </div>

                  <div className="mt-2 flex flex-wrap gap-4 text-xs text-slate-400">
                    {upcomingBooking.location && (
                      <span className="flex items-center gap-1">
                        <MapPin size={12} />
                        {upcomingBooking.location}
                      </span>
                    )}

                    <span className="flex items-center gap-1">
                      <CircleDollarSign size={12} />
                      {formatMoney(
                        upcomingBooking.price,
                        upcomingBooking.currency
                      )}
                    </span>
                  </div>
                </div>

                <div className="flex gap-2">
                  <Button
                    className="border-teal-200 bg-teal-50 !text-teal-700 hover:bg-teal-100"
                    onClick={() => onOpenBooking?.(upcomingBooking)}
                  >
                    View Details
                  </Button>

                  <Button
                    primary
                    onClick={() => navigate?.("messages")}
                  >
                    <MessageSquare size={13} />
                    Chat
                  </Button>
                </div>
              </div>
            </>
          ) : (
            <div className="flex min-h-36 flex-col items-center justify-center text-center">
              <CalendarDays className="mb-3 text-teal-300" size={28} />

              <h3 className="text-sm font-bold">
                No Upcoming Booking
              </h3>

              <p className="mt-1 text-xs text-slate-400">
                Your upcoming bookings will appear here.
              </p>

              <Button
                primary
                className="mt-4"
                onClick={() => navigate?.("map")}
              >
                Find a Worker
              </Button>
            </div>
          )}
        </div>

        <button
          type="button"
          onClick={() => navigate?.("map")}
          className="group relative min-h-48 overflow-hidden rounded-2xl border border-slate-100 bg-[#dce8d4] text-left"
        >
          <div className="absolute inset-0 opacity-60 [background-image:linear-gradient(#c0ccbc_1px,transparent_1px),linear-gradient(90deg,#c0ccbc_1px,transparent_1px)] [background-size:42px_42px]" />

          <div className="absolute left-[38%] top-[48%] h-4 w-4 rounded-full border-4 border-white bg-teal-600 shadow-lg" />

          <div className="absolute left-[37%] top-[33%] rounded-xl p-2">
            <MapPin size={18} className="text-teal-700" />
          </div>

          <div className="absolute inset-x-3 bottom-3 rounded-xl bg-white/95 p-3 shadow-sm">
            <div className="text-sm font-bold text-slate-800">
              Explore workers nearby
            </div>

            <div className="mt-1 flex items-center justify-between text-xs text-slate-500">
              <span>
                {availableWorkers.length} workers in {customerCity}
              </span>

              <ChevronRight
                size={14}
                className="transition group-hover:translate-x-1"
              />
            </div>
          </div>
        </button>
      </div>


      <div className="grid gap-5 xl:grid-cols-3">

        <div className="rounded-2xl border border-slate-100 bg-white p-5 xl:col-span-2">
          <div className="mb-4 flex items-center justify-between">
            <div className="text-sm font-bold text-slate-900">
              Recent Bookings
            </div>

            <button
              type="button"
              onClick={() => navigate?.("bookings")}
              className="text-xs font-bold text-teal-700"
            >
              View all
            </button>
          </div>

          <div className="divide-y divide-slate-100">
            {recentBookings.length > 0 ? (
              recentBookings.slice(0, 3).map((booking) => {
                const worker = booking.worker;

                const workerName =
                  worker?.name ||
                  [worker?.firstName, worker?.lastName]
                    .filter(Boolean)
                    .join(" ") ||
                  "Worker";

                const normalizedStatus = normalizeStatus(
                  booking.status
                );

                return (
                  <button
                    type="button"
                    key={booking.id}
                    className="flex w-full items-center gap-3 py-3 text-left"
                    onClick={() => onOpenBooking?.(booking)}
                  >
                    <img
                      src={worker?.avatar || DEFAULT_AVATAR}
                      alt={workerName}
                      onError={(event) => {
                        event.currentTarget.src = DEFAULT_AVATAR;
                      }}
                      className="h-9 w-9 rounded-xl object-cover"
                    />

                    <div className="min-w-0 flex-1">
                      <div className="text-xs font-bold text-slate-800">
                        {booking.service || "Booking"}
                      </div>

                      <div className="mt-0.5 text-[10px] text-slate-400">
                        {workerName}
                        {booking.scheduledAt
                          ? ` · ${formatDate(booking.scheduledAt)}`
                          : ""}
                      </div>
                    </div>

                    <div className="text-right">
                      <div className="text-xs font-bold text-slate-800">
                        {formatMoney(
                          booking.price,
                          booking.currency
                        )}
                      </div>

                      <span
                        className={`mt-1 inline-block rounded-full px-2 py-0.5 text-[9px] font-bold ${
                          statusStyles[normalizedStatus] ||
                          "bg-slate-100 text-slate-600"
                        }`}
                      >
                        {getStatusLabel(booking.status)}
                      </span>
                    </div>
                  </button>
                );
              })
            ) : (
              <p className="py-6 text-center text-xs text-slate-400">
                You don't have any recent bookings yet.
              </p>
            )}
          </div>
        </div>

        {/* Recent activity */}

        <div className="rounded-2xl border border-slate-100 bg-white p-5">
          <div className="text-sm font-bold text-slate-900">
            Recent Activity
          </div>

          <div className="mt-4 space-y-4">
            {recentActivity.length > 0 ? (
              recentActivity.slice(0, 5).map((activity, index) => (
                <div
                  key={activity.id ?? index}
                  className="flex gap-3"
                >
                  <div
                    className={`mt-1 h-2.5 w-2.5 shrink-0 rounded-full ${
                      index < 2 ? "bg-teal-500" : "bg-slate-300"
                    }`}
                  />

                  <div className="min-w-0">
                    <div className="text-xs font-bold text-slate-700">
                      {activity.title}
                    </div>

                    <p className="mt-0.5 text-[10px] text-slate-500">
                      {activity.description}
                    </p>

                    <span className="text-[9px] text-slate-400">
                      {getRelativeTime(activity.createdAt)}
                    </span>
                  </div>
                </div>
              ))
            ) : (
              <p className="py-6 text-center text-xs text-slate-400">
                No recent activity yet.
              </p>
            )}
          </div>
        </div>
      </div>

      {/* Recommended workers */}

      <div>
        <div className="mb-3 flex items-center justify-between gap-3">
          <div className="text-sm font-bold text-slate-900">
            Recommended for you
          </div>

          <span className="text-right text-[10px] text-slate-400">
            Based on location and availability
          </span>
        </div>

        <div className="grid gap-4 md:grid-cols-2 xl:grid-cols-3">
          {availableWorkers.length > 0 ? (
            availableWorkers.slice(0, 3).map((worker) => (
              <WorkerMiniCard
                key={worker.id}
                worker={worker}
                onOpen={onOpenWorker}
              />
            ))
          ) : (
            <div className="col-span-full rounded-2xl border border-dashed border-slate-200 bg-slate-50/50 py-8 text-center">
              <p className="text-sm font-semibold text-slate-700">
                No workers available right now
              </p>

              <p className="mt-1 text-xs text-slate-400">
                Please try again later.
              </p>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
