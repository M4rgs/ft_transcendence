import defaultAvatar from "../../../../assets/images/default.jpg";
import { useState } from "react";
import { CalendarDays, CheckCircle2, WalletCards, Heart, Trash2, MapPin, CircleDollarSign, MessageSquare, ChevronRight } from "lucide-react";
import Metric from "../../../../components/common/Metric";
import PageHeader from "../../../../components/common/PageHeader";
import Button from "../../../../components/common/Button";
import WorkerMiniCard from "../../../../components/common/WorkerMiniCard";
import { canReviewBooking } from "../services/reviewService";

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
// Worker card
// --------------------------------------------------

export default function DashboardPage({
  navigate,
  onOpenWorker,
  workers = [],
  customerCity,
  recommendationsStatus,
  onOpenBooking,
  bookings = [],
  dashboardData,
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

  const workerId = upcomingBooking?.workerId ?? upcomingBooking?.worker?.id;

  const recommendationMessage = {
    loading: "Finding available workers…",
    "no-city": "Add a city to your profile to see local recommendations.",
    error: "Couldn’t load worker recommendations. Try again later.",
    ready: `No available workers in ${customerCity} right now.`,
  }[recommendationsStatus];

  // Statistics
  const totalBookings = statistics?.totalBookings ?? 0;
  const bookingsChange = statistics?.bookingsChange ?? 0;

  const completedBookings = statistics?.completedBookings ?? 0;
  const completionRate = statistics?.completionRate ?? 0;

  const totalSpent = statistics?.totalSpent ?? 0;
  const spendingChange = statistics?.spendingChange;
  const spendingDelta = statistics?.spendingDelta ?? 0;
  const spendingNote = spendingChange == null
    ? `${spendingDelta > 0 ? "+" : ""}${formatMoney(spendingDelta)} vs last month`
    : `${spendingChange > 0 ? "+" : ""}${spendingChange}% vs last month`;

  const favoriteWorkers = statistics?.favoriteWorkers ?? 0;
  const availableFavoriteWorkers = statistics?.availableFavoriteWorkers;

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
          trend={bookingsChange}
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
          trend={spendingDelta}
          note={spendingNote}
          tone="amber"
        />

        <Metric
          label="Favorite Workers"
          value={favoriteWorkers}
          icon={Heart}
          note={availableFavoriteWorkers == null ? "Availability unavailable" : `${availableFavoriteWorkers} available now`}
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
                  src={upcomingWorker?.avatar || defaultAvatar}
                  alt={upcomingWorkerName}
                  onClick={() => window.location.href = `/customer/workers/${upcomingBooking.worker.id}`}
                  onError={(event) => {
                    if (event.currentTarget.getAttribute("src") !== defaultAvatar) {
                      event.currentTarget.src = defaultAvatar;
                    }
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
                    disabled={!workerId}
                    onClick={() => navigate?.("messages", workerId)}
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
                {customerCity && recommendationsStatus === "ready"
                  ? `${workers.length} available in ${customerCity}`
                  : "Browse the worker map"}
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
                  <div key={booking.id} className="flex items-center gap-2">
                    <button
                      type="button"
                      className="flex min-w-0 flex-1 items-center gap-3 py-3 text-left"
                      onClick={() => onOpenBooking?.(booking)}
                    >
                      <img
                        src={worker?.avatar || defaultAvatar}
                        alt={workerName}
                        onError={(event) => {
                          if (event.currentTarget.getAttribute("src") !== defaultAvatar) {
                            event.currentTarget.src = defaultAvatar;
                          }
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
                    {canReviewBooking(booking) && (
                      <button
                        type="button"
                        className="shrink-0 rounded-lg bg-amber-50 px-2 py-1.5 text-[10px] font-semibold text-amber-800 hover:bg-amber-100"
                        onClick={() => onOpenBooking?.(booking, true)}
                      >
                        Needs review
                      </button>
                    )}
                  </div>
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
                  key={`${activity.id}:${activity.type}`}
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
            {customerCity ? `Available workers in ${customerCity}` : "Based on location and availability"}
          </span>
        </div>

        <div className="grid gap-4 md:grid-cols-2 xl:grid-cols-3">
          {workers.length > 0 ? (
            workers.slice(0, 3).map((worker) => (
              <WorkerMiniCard
                key={worker.id}
                worker={worker}
                onOpen={onOpenWorker}
              />
            ))
          ) : (
            <div className="col-span-full rounded-2xl border border-dashed border-slate-200 bg-slate-50/50 py-8 text-center">
              <p className="text-sm font-semibold text-slate-700">
                {recommendationMessage}
              </p>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
