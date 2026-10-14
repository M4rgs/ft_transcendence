import { useEffect, useState } from "react";
import { Area, AreaChart, Bar, BarChart, CartesianGrid, Cell, Pie, PieChart, ResponsiveContainer, Tooltip, XAxis, YAxis} from "recharts";
import { AlertCircle, Bell, CalendarDays, Check, CheckCircle2, ChevronDown, ChevronRight, CircleDollarSign, CreditCard, Download, Edit3, Filter, Heart, Home, Languages, LifeBuoy, LockKeyhole, MapPin, MessageSquare, MoreHorizontal, Paperclip, Phone, Plus, Search, Send, Settings, ShieldCheck, Star, Trash2, User, WalletCards, X} from "lucide-react";


// Temporary mock data for frontend testing.
// Replace this with backend API calls later.

export const workers = [
  {
    id: 1,
    name: "Ahmed Benali",
    profession: "Electrician",
    rating: 4.9,
    reviews: 124,
    price: 150,
    experience: 6,
    distance: 1.2,
    available: true,
    location: "Maarif, Casablanca",
    image: "",
  },
  {
    id: 2,
    name: "Yassine Amrani",
    profession: "Plumber",
    rating: 4.8,
    reviews: 98,
    price: 120,
    experience: 4,
    distance: 2.5,
    available: true,
    location: "Gauthier, Casablanca",
    image: "",
  },
  {
    id: 3,
    name: "Omar Idrissi",
    profession: "Painter",
    rating: 4.7,
    reviews: 76,
    price: 200,
    experience: 8,
    distance: 3.1,
    available: false,
    location: "Anfa, Casablanca",
    image: "",
  },
  {
    id: 4,
    name: "Hamza Alaoui",
    profession: "Carpenter",
    rating: 4.6,
    reviews: 52,
    price: 180,
    experience: 5,
    distance: 1.8,
    available: true,
    location: "Bourgogne, Casablanca",
    image: "",
  },
];

export const bookings = [
  {
    id: 101,
    workerId: 1,
    worker: workers[0],
    service: "Electrical repair",
    status: "completed",
    date: "2026-10-10",
    time: "10:00",
    price: 300,
    address: "Maarif, Casablanca",
  },
  {
    id: 102,
    workerId: 2,
    worker: workers[1],
    service: "Kitchen pipe repair",
    status: "confirmed",
    date: "2026-10-16",
    time: "14:30",
    price: 250,
    address: "Gauthier, Casablanca",
  },
  {
    id: 103,
    workerId: 3,
    worker: workers[2],
    service: "Paint bedroom",
    status: "pending",
    date: "2026-10-18",
    time: "09:00",
    price: 600,
    address: "Anfa, Casablanca",
  },
  {
    id: 104,
    workerId: 4,
    worker: workers[3],
    service: "Repair wooden door",
    status: "cancelled",
    date: "2026-10-05",
    time: "11:00",
    price: 180,
    address: "Bourgogne, Casablanca",
  },
];

const customerPhoto = "https://cdn.intra.42.fr/users/5f8d212aa15a19393f92e7ea4b2724e3/yhajji.jpg"

const demoBookings = [
  ...bookings,
  {
    ...bookings[1],
    id: "BK-2404",
    date: "8 May 2026",
    service: "Bedroom repainting",
    price: 520,
  },
  {
    ...bookings[0],
    id: "BK-2391",
    date: "2 May 2026",
    service: "Lighting installation",
    status: "completed",
    price: 350,
  },
];

const statusStyles = {
  pending: "bg-slate-100 text-slate-600",
  accepted: "bg-blue-50 text-blue-700",
  arriving: "bg-amber-50 text-amber-700",
  "in-progress": "bg-teal-50 text-teal-700",
  completed: "bg-emerald-50 text-emerald-700",
  cancelled: "bg-red-50 text-red-600",
  disputed: "bg-purple-50 text-purple-700",
};

function Button({
  children,
  onClick,
  primary,
  danger,
  disabled,
  className = "",
}) {
  return (
    <button
      disabled={disabled}
      onClick={onClick}
      className={`inline-flex items-center justify-center gap-2 rounded-xl px-3.5 py-2.5 text-xs font-bold transition-colors disabled:cursor-not-allowed disabled:opacity-40 ${
        primary
          ? "bg-teal-700 text-white hover:bg-teal-800"
          : danger
            ? "border border-red-100 bg-red-50 text-red-600 hover:bg-red-100"
            : "border border-slate-200 bg-white text-slate-600 hover:bg-slate-50"
      } ${className}`}
    >
      {children}
    </button>
  );
}

function Field({
  label,
  value,
  onChange,
  type = "text",
  required,
  error,
}) {
  return (
    <label className="block text-xs font-semibold text-slate-600">
      {label} {required && <span className="text-red-500">*</span>}
      <input
        type={type}
        value={value}
        readOnly={!onChange}
        onChange={(event) => onChange?.(event.target.value)}
        className={`mt-1.5 w-full rounded-xl border bg-slate-50 px-3 py-2.5 text-sm font-normal text-slate-800 outline-none transition focus:bg-white focus:ring-2 focus:ring-teal-500/20 ${
          error ? "border-red-300" : "border-slate-200 focus:border-teal-400"
        }`}
      />
      {error && (
        <span className="mt-1 block text-[10px] text-red-500">{error}</span>
      )}
    </label>
  );
}

function PageHeader({ title, subtitle, action }) {
  return (
    <div className="flex flex-col justify-between gap-3 sm:flex-row sm:items-start">
      <div>
        <div className="text-xl font-bold text-slate-900">{title}</div>
        <p className="mt-1 text-sm text-slate-400">{subtitle}</p>
      </div>
      {action}
    </div>
  );
}

function Metric({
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
        className={`mb-3 flex h-9 w-9 items-center justify-center rounded-xl ${tones[tone]}`}
      >
        <Icon size={17} />
      </div>
      <div className="text-2xl font-bold text-slate-900">{value}</div>
      <div className="mt-1 text-xs font-semibold text-slate-600">{label}</div>
      <p className="mt-1 text-[10px] text-slate-400">{note}</p>
    </div>
  );
}

export function DateRangeFilter({ compact }) {
  const [open, setOpen] = useState(false);
  const [selected, setSelected] = useState("This Month");
  const [draft, setDraft] = useState("This Month");
  const [compare, setCompare] = useState(true);
  const [start, setStart] = useState("2026-05-01");
  const [end, setEnd] = useState("2026-05-31");

  const presets = [
    "Today",
    "Yesterday",
    "Last 7 Days",
    "Last 30 Days",
    "Last 90 Days",
    "This Month",
    "Last Month",
    "Last 3 Months",
    "This Year",
    "All Time",
    "Custom Range",
  ];

  return (
    <div className="relative">
      <Button onClick={() => setOpen(!open)}>
        <CalendarDays size={14} />
        {compact ? selected : `Date Range: ${selected}`}
        <ChevronDown size={13} />
      </Button>

      {open && (
        <div className="absolute right-0 top-full z-40 mt-2 w-80 rounded-2xl border border-slate-100 bg-white p-4 shadow-xl">
          <div className="mb-3 flex items-center justify-between">
            <div className="text-sm font-bold text-slate-900">Date Range</div>
            <button
              onClick={() => setOpen(false)}
              className="text-slate-400"
            >
              <X size={16} />
            </button>
          </div>

          <div className="grid grid-cols-2 gap-1">
            {presets.map((preset) => (
              <button
                key={preset}
                onClick={() => setDraft(preset)}
                className={`rounded-lg px-2.5 py-2 text-left text-[11px] font-medium ${
                  draft === preset
                    ? "bg-teal-50 text-teal-700"
                    : "text-slate-500 hover:bg-slate-50"
                }`}
              >
                {preset}
              </button>
            ))}
          </div>

          {draft === "Custom Range" && (
            <div className="mt-3 grid grid-cols-2 gap-2 border-t border-slate-100 pt-3">
              <Field
                label="Start Date"
                value={start}
                type="date"
                onChange={setStart}
              />
              <Field
                label="End Date"
                value={end}
                type="date"
                onChange={(value) => value >= start && setEnd(value)}
                error={end < start ? "Must be after start date" : undefined}
              />
            </div>
          )}

          <label className="mt-3 flex items-center gap-2 text-xs text-slate-600">
            <input
              type="checkbox"
              checked={compare}
              onChange={(event) => setCompare(event.target.checked)}
              className="accent-teal-700"
            />
            Compare with previous period
          </label>

          <div className="mt-4 flex justify-between gap-2">
            <Button
              onClick={() => {
                setDraft("This Month");
                setSelected("This Month");
              }}
            >
              Reset
            </Button>
            <Button
              primary
              onClick={() => {
                setSelected(draft);
                setOpen(false);
              }}
            >
              Apply Filters
            </Button>
          </div>
        </div>
      )}
    </div>
  );
}

function WorkerMiniCard({ worker, onOpen, onRemove }) {
  return (
    <div className="rounded-2xl border border-slate-100 bg-white p-4">
      <div className="flex items-center gap-3">
        <div className="relative">
          <img
            src={worker.photo}
            alt={worker.name}
            className="h-12 w-12 rounded-xl object-cover"
          />
          <span
            className={`absolute -bottom-1 -right-1 h-3.5 w-3.5 rounded-full border-2 border-white ${
              worker.available ? "bg-emerald-500" : "bg-slate-300"
            }`}
          />
        </div>

        <div className="min-w-0 flex-1">
          <div className="truncate text-sm font-bold text-slate-800">
            {worker.name}
          </div>
          <div className="text-xs font-semibold text-teal-700">
            {worker.profession}
          </div>
          <div className="mt-1 flex gap-3 text-[10px] text-slate-500">
            <span>★ {worker.rating}</span>
            <span>{worker.reliability}% reliable</span>
            <span>{worker.distance} km</span>
          </div>
        </div>
      </div>

      <div className="mt-3 flex gap-2 border-t border-slate-50 pt-3">
        <Button onClick={onOpen} className="flex-1">
          View Profile
        </Button>
        {onRemove ? (
          <Button onClick={onRemove} danger>
            <Trash2 size={13} />
          </Button>
        ) : (
          <Button primary>Book</Button>
        )}
      </div>
    </div>
  );
}

function DashboardPage({ navigate, onOpenWorker, onOpenBooking }) {
  const activity = [
    ["Booking accepted", "Ahmed confirmed your electrical repair", "8 min ago"],
    ["Worker arriving", "Ahmed is 8 minutes away", "18 min ago"],
    ["Job completed", "Living room painting was completed", "2 days ago"],
    ["New message", "Omar replied to your question", "3 days ago"],
  ];

  return (
    <div className="space-y-5">
      <PageHeader
        title="My Dashboard"
        subtitle="Welcome back, Youssef! Manage your bookings, discover trusted workers, and keep track of your activity."
        action={<DateRangeFilter compact />}
      />

      <div className="rounded-xl border border-blue-100 bg-blue-50 px-4 py-2.5 text-xs text-blue-700">
        Demo overview for May 2026. Values are illustrative until payment and
        booking data are connected.
      </div>

      <div className="grid grid-cols-2 gap-4 xl:grid-cols-4">
        <Metric
          label="Total Bookings"
          value="28"
          icon={CalendarDays}
          note="+4 vs previous period"
        />
        <Metric
          label="Completed Jobs"
          value="23"
          icon={CheckCircle2}
          note="82% completion rate"
          tone="blue"
        />
        <Metric
          label="Total Spent"
          value="8,450 DH"
          icon={WalletCards}
          note="+12% vs previous period"
          tone="amber"
        />
        <Metric
          label="Favorite Workers"
          value="6"
          icon={Heart}
          note="2 available now"
          tone="purple"
        />
      </div>

      <div className="grid gap-5 xl:grid-cols-3">
        <div className="rounded-2xl bg-slate-900 p-5 text-white xl:col-span-2">
          <div className="mb-4 flex items-center justify-between">
            <div>
              <div className="text-sm font-bold">Upcoming Booking</div>
              <p className="mt-1 text-xs text-slate-400">
                Today, 24 May · 15:30
              </p>
            </div>
            <span className="rounded-full bg-amber-400/15 px-3 py-1 text-[10px] font-bold text-amber-300">
              Arriving
            </span>
          </div>

          <div className="flex flex-col gap-4 sm:flex-row sm:items-center">
            <img
              src={workers[0].photo}
              alt={workers[0].name}
              className="h-16 w-16 rounded-2xl object-cover"
            />
            <div className="flex-1">
              <div className="font-bold">{workers[0].name}</div>
              <div className="text-xs font-semibold text-teal-300">
                Electrician · Kitchen electrical repair
              </div>
              <div className="mt-2 flex flex-wrap gap-4 text-xs text-slate-400">
                <span className="flex items-center gap-1">
                  <MapPin size={12} /> Maarif, Casablanca
                </span>
                <span className="flex items-center gap-1">
                  <CircleDollarSign size={12} /> 250 DH
                </span>
              </div>
            </div>
            <div className="flex gap-2">
              <Button onClick={() => onOpenBooking(bookings[0])}>
                View Details
              </Button>
              <Button primary onClick={() => navigate("messages")}>
                <MessageSquare size={13} /> Chat
              </Button>
            </div>
          </div>
        </div>

        <button
          onClick={() => navigate("map")}
          className="group relative min-h-48 overflow-hidden rounded-2xl border border-slate-100 bg-[#dce8d4] text-left"
        >
          <div className="absolute inset-0 opacity-60 [background-image:linear-gradient(#c0ccbc_1px,transparent_1px),linear-gradient(90deg,#c0ccbc_1px,transparent_1px)] [background-size:42px_42px]" />
          <div className="absolute left-[38%] top-[48%] h-4 w-4 rounded-full border-4 border-white bg-teal-600 shadow-lg" />
          <div className="absolute right-[20%] top-[30%] rounded-xl bg-white p-2 shadow">
            <MapPin size={15} className="text-teal-700" />
          </div>
          <div className="absolute inset-x-3 bottom-3 rounded-xl bg-white/95 p-3 shadow-sm">
            <div className="text-sm font-bold text-slate-800">
              Explore workers nearby
            </div>
            <div className="mt-1 flex items-center justify-between text-xs text-slate-500">
              <span>5 available in Maarif</span>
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
              onClick={() => navigate("bookings")}
              className="text-xs font-bold text-teal-700"
            >
              View all
            </button>
          </div>

          <div className="divide-y divide-slate-100">
            {demoBookings.slice(1, 4).map((booking) => (
              <button
                key={booking.id}
                onClick={() => onOpenBooking(booking)}
                className="flex w-full items-center gap-3 py-3 text-left"
              >
                <img
                  src={booking.worker.photo}
                  alt=""
                  className="h-9 w-9 rounded-xl object-cover"
                />
                <div className="min-w-0 flex-1">
                  <div className="text-xs font-bold text-slate-800">
                    {booking.service}
                  </div>
                  <div className="mt-0.5 text-[10px] text-slate-400">
                    {booking.worker.name} · {booking.date}
                  </div>
                </div>
                <div className="text-right">
                  <div className="text-xs font-bold">{booking.price} DH</div>
                  <span
                    className={`mt-1 inline-block rounded-full px-2 py-0.5 text-[9px] font-bold ${statusStyles[booking.status]}`}
                  >
                    {booking.status}
                  </span>
                </div>
              </button>
            ))}
          </div>
        </div>

        <div className="rounded-2xl border border-slate-100 bg-white p-5">
          <div className="text-sm font-bold text-slate-900">Recent Activity</div>
          <div className="mt-4 space-y-4">
            {activity.map(([title, text, time], index) => (
              <div key={title} className="flex gap-3">
                <div
                  className={`mt-1 h-2.5 w-2.5 rounded-full ${
                    index < 2 ? "bg-teal-500" : "bg-slate-300"
                  }`}
                />
                <div>
                  <div className="text-xs font-bold text-slate-700">
                    {title}
                  </div>
                  <p className="mt-0.5 text-[10px] text-slate-500">{text}</p>
                  <span className="text-[9px] text-slate-400">{time}</span>
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>

      <div>
        <div className="mb-3 flex items-center justify-between">
          <div className="text-sm font-bold text-slate-900">
            Recommended for you
          </div>
          <span className="text-[10px] text-slate-400">
            Based on location, availability and past activity
          </span>
        </div>

        <div className="grid gap-4 md:grid-cols-2 xl:grid-cols-3">
          {workers.slice(0, 3).map((worker) => (
            <WorkerMiniCard
              key={worker.id}
              worker={worker}
              onOpen={() => onOpenWorker(worker)}
            />
          ))}
        </div>
      </div>
    </div>
  );
}

function MapPage({ onOpenWorker }) {
  const [filtersOpen, setFiltersOpen] = useState(false);
  const [profession, setProfession] = useState("All professions");
  const [distance, setDistance] = useState(10);
  const [rating, setRating] = useState(4);
  const [reliability, setReliability] = useState(85);
  const [verified, setVerified] = useState(true);
  const [available, setAvailable] = useState(false);

  const filtered = workers.filter(
    (worker) =>
      (profession === "All professions" ||
        worker.profession === profession) &&
      worker.distance <= distance &&
      worker.rating >= rating &&
      worker.reliability >= reliability &&
      (!verified || worker.verified) &&
      (!available || worker.available),
  );

  return (
    <div className="space-y-5">
      <PageHeader
        title="Find Workers"
        subtitle="Discover trusted professionals around your selected Casablanca location."
      />

      <div className="flex flex-wrap gap-2">
        <div className="relative min-w-64 flex-1">
          <Search
            size={15}
            className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400"
          />
          <input
            className="w-full rounded-xl border border-slate-200 bg-white py-2.5 pl-9 pr-3 text-sm outline-none focus:border-teal-400"
            placeholder="Search profession or worker"
          />
        </div>
        <Button
          onClick={() => setFiltersOpen(!filtersOpen)}
          primary={filtersOpen}
        >
          <Filter size={14} /> Filters
        </Button>
        <Button>
          <MapPin size={14} /> Maarif, Casablanca
        </Button>
      </div>

      {filtersOpen && (
        <div className="rounded-2xl border border-slate-100 bg-white p-5 shadow-sm">
          <div className="grid gap-5 md:grid-cols-2 xl:grid-cols-4">
            <label className="text-xs font-semibold text-slate-600">
              Profession
              <select
                value={profession}
                onChange={(event) => setProfession(event.target.value)}
                className="mt-1.5 w-full rounded-xl border border-slate-200 bg-slate-50 p-2.5 font-normal"
              >
                {[
                  "All professions",
                  "Electrician",
                  "Plumber",
                  "Painter",
                  "Mason",
                  "Carpenter",
                  "AC Technician",
                  "Welder",
                  "Construction Worker",
                  "Other",
                ].map((item) => (
                  <option key={item}>{item}</option>
                ))}
              </select>
            </label>

            <label className="text-xs font-semibold text-slate-600">
              Distance · {distance} km
              <input
                type="range"
                min="1"
                max="20"
                value={distance}
                onChange={(event) => setDistance(+event.target.value)}
                className="mt-4 w-full accent-teal-700"
              />
            </label>

            <label className="text-xs font-semibold text-slate-600">
              Minimum rating · {rating.toFixed(1)}
              <input
                type="range"
                min="1"
                max="5"
                step=".5"
                value={rating}
                onChange={(event) => setRating(+event.target.value)}
                className="mt-4 w-full accent-teal-700"
              />
            </label>

            <label className="text-xs font-semibold text-slate-600">
              Minimum reliability · {reliability}%
              <input
                type="range"
                min="50"
                max="100"
                step="5"
                value={reliability}
                onChange={(event) => setReliability(+event.target.value)}
                className="mt-4 w-full accent-teal-700"
              />
            </label>
          </div>

          <div className="mt-5 grid gap-4 border-t border-slate-100 pt-5 md:grid-cols-3">
            <Field label="Minimum price" value="100" />
            <Field label="Maximum price" value="800" />
            <Field
              label="Service date & time"
              value="2026-05-28T10:00"
              type="datetime-local"
            />
          </div>

          <div className="mt-4 flex flex-wrap items-center gap-5">
            <label className="flex items-center gap-2 text-xs text-slate-600">
              <input
                type="checkbox"
                checked={verified}
                onChange={(event) => setVerified(event.target.checked)}
                className="accent-teal-700"
              />
              Verified workers only
            </label>
            <label className="flex items-center gap-2 text-xs text-slate-600">
              <input
                type="checkbox"
                checked={available}
                onChange={(event) => setAvailable(event.target.checked)}
                className="accent-teal-700"
              />
              Available now
            </label>
            <label className="flex items-center gap-2 text-xs text-slate-600">
              <input type="checkbox" className="accent-teal-700" />
              At least 3 years experience
            </label>

            <div className="ml-auto flex gap-2">
              <Button
                onClick={() => {
                  setProfession("All professions");
                  setDistance(10);
                  setRating(4);
                  setReliability(85);
                  setVerified(false);
                  setAvailable(false);
                }}
              >
                Clear All
              </Button>
              <Button primary onClick={() => setFiltersOpen(false)}>
                Apply Filters
              </Button>
            </div>
          </div>
        </div>
      )}

      <div className="grid min-h-[590px] overflow-hidden rounded-2xl border border-slate-100 bg-white xl:grid-cols-[1fr_360px]">
        <div className="relative min-h-[430px] overflow-hidden bg-[#dce8d4]">
          <div className="absolute inset-0 opacity-70 [background-image:linear-gradient(#c5d4bf_2px,transparent_2px),linear-gradient(90deg,#c5d4bf_2px,transparent_2px)] [background-size:80px_80px]" />
          <div className="absolute left-[8%] top-0 h-full w-28 bg-blue-200/60" />
          <div className="absolute left-[35%] top-[42%] h-5 w-5 rounded-full border-4 border-white bg-teal-600 shadow-lg" />

          {filtered.map((worker) => (
            <button
              key={worker.id}
              onClick={() => onOpenWorker(worker)}
              style={{ left: `${worker.mapX}%`, top: `${worker.mapY}%` }}
              className="absolute -translate-x-1/2 -translate-y-1/2 rounded-xl border border-white bg-white px-2.5 py-2 shadow-lg hover:scale-105"
            >
              <div className="flex items-center gap-2">
                <img
                  src={worker.photo}
                  alt=""
                  className="h-7 w-7 rounded-full object-cover"
                />
                <div className="text-left">
                  <div className="text-[10px] font-bold">
                    {worker.profession}
                  </div>
                  <div className="text-[9px] text-slate-500">
                    ★ {worker.rating}
                  </div>
                </div>
              </div>
            </button>
          ))}

          <div className="absolute bottom-4 left-4 rounded-xl bg-white/95 px-3 py-2 text-xs font-bold text-teal-700 shadow">
            {filtered.length} matching workers
          </div>
        </div>

        <div className="overflow-y-auto border-l border-slate-100 p-3">
          <div className="mb-3 px-1 text-sm font-bold">
            Workers near Maarif
          </div>
          <div className="space-y-3">
            {filtered.map((worker) => (
              <WorkerMiniCard
                key={worker.id}
                worker={worker}
                onOpen={() => onOpenWorker(worker)}
              />
            ))}
          </div>
          {!filtered.length && (
            <div className="py-20 text-center text-sm text-slate-400">
              No workers match these filters.
            </div>
          )}
        </div>
      </div>
    </div>
  );
}

function BookingDetail({ booking, onClose, navigate }) {
  const steps = [
    "Requested",
    "Accepted",
    "Arriving",
    "In Progress",
    "Completed",
  ];

  const current =
    booking.status === "completed"
      ? 4
      : booking.status === "in-progress"
        ? 3
        : booking.status === "arriving"
          ? 2
          : booking.status === "accepted"
            ? 1
            : 0;

  return (
    <div className="fixed inset-0 z-50 flex justify-end bg-slate-950/40">
      <div className="h-full w-full max-w-2xl overflow-y-auto bg-white p-6 shadow-2xl">
        <div className="flex items-start justify-between">
          <div>
            <div className="text-xs text-slate-400">
              Booking reference · {booking.id}
            </div>
            <div className="mt-1 text-xl font-bold">{booking.service}</div>
          </div>
          <button
            onClick={onClose}
            className="rounded-xl p-2 text-slate-400 hover:bg-slate-50"
          >
            <X size={19} />
          </button>
        </div>

        {booking.status === "cancelled" ? (
          <div className="mt-5 rounded-xl border border-red-100 bg-red-50 p-4 text-sm text-red-700">
            This booking was cancelled. No payment was collected.
          </div>
        ) : (
          <div className="mt-6 flex">
            {steps.map((step, index) => (
              <div
                key={step}
                className="flex flex-1 flex-col items-center"
              >
                <div
                  className={`flex h-7 w-7 items-center justify-center rounded-full text-[10px] font-bold ${
                    index <= current
                      ? "bg-teal-700 text-white"
                      : "bg-slate-100 text-slate-400"
                  }`}
                >
                  {index < current ? <Check size={13} /> : index + 1}
                </div>
                <div className="mt-2 text-center text-[9px] font-semibold text-slate-500">
                  {step}
                </div>
              </div>
            ))}
          </div>
        )}

        <div className="mt-6 flex items-center gap-3 rounded-2xl bg-slate-50 p-4">
          <img
            src={booking.worker.photo}
            alt=""
            className="h-14 w-14 rounded-xl object-cover"
          />
          <div className="flex-1">
            <div className="font-bold">{booking.worker.name}</div>
            <div className="text-xs font-semibold text-teal-700">
              {booking.worker.profession}
            </div>
            <div className="mt-1 text-[10px] text-slate-400">
              ★ {booking.worker.rating} · {booking.worker.reliability}%
              reliability
            </div>
          </div>
          <Button onClick={() => navigate("messages")}>
            <MessageSquare size={13} /> Message
          </Button>
        </div>

        <div className="mt-5 grid grid-cols-2 gap-3">
          {[
            ["Date & time", `${booking.date} · ${booking.time}`],
            ["Service address", booking.location],
            ["Service value", `${booking.price} DH`],
            [
              "Payment status",
              booking.status === "completed" ? "Paid" : "Not yet collected",
            ],
          ].map(([label, value]) => (
            <div
              key={label}
              className="rounded-xl border border-slate-100 p-3"
            >
              <div className="text-[10px] text-slate-400">{label}</div>
              <div className="mt-1 text-xs font-bold text-slate-700">
                {value}
              </div>
            </div>
          ))}
        </div>

        <div className="mt-5 h-40 rounded-2xl bg-[#dce8d4] p-4">
          <div className="flex h-full items-center justify-center">
            <div className="rounded-xl bg-white p-3 shadow">
              <MapPin size={20} className="text-teal-700" />
            </div>
          </div>
        </div>

        <div className="mt-5 rounded-2xl border border-slate-100 p-4">
          <div className="text-sm font-bold">Price breakdown</div>
          <div className="mt-3 flex justify-between text-xs text-slate-500">
            <span>Service estimate</span>
            <span>{booking.price} DH</span>
          </div>
          <div className="mt-2 flex justify-between text-xs text-slate-500">
            <span>Platform fee</span>
            <span>Included</span>
          </div>
          <div className="mt-3 flex justify-between border-t border-slate-100 pt-3 text-sm font-bold">
            <span>Total</span>
            <span>{booking.price} DH</span>
          </div>
        </div>

        <div className="mt-5 rounded-xl bg-amber-50 p-4 text-xs text-amber-800">
          <b>Cancellation policy:</b> Free cancellation up to 12 hours before
          the scheduled service. Late cancellation conditions may apply.
        </div>

        {booking.status === "completed" && (
          <div className="mt-5 flex items-center justify-between rounded-2xl border border-slate-100 p-4">
            <div>
              <div className="text-sm font-bold">How was your service?</div>
              <p className="text-xs text-slate-400">
                Your feedback helps trusted workers stand out.
              </p>
            </div>
            <Button primary onClick={() => navigate("reviews")}>
              <Star size={13} /> Review Worker
            </Button>
          </div>
        )}
      </div>
    </div>
  );
}

function BookingsPage({ navigate }) {
  const [tab, setTab] = useState("All");
  const [search, setSearch] = useState("");
  const [detail, setDetail] = useState(null);

  const tabs = [
    "All",
    "Requested",
    "Upcoming",
    "In Progress",
    "Completed",
    "Cancelled",
    "Disputed",
  ];

  const visible = demoBookings.filter((booking) => {
    const matchesSearch = `${booking.worker.name} ${booking.worker.profession} ${booking.service}`
      .toLowerCase()
      .includes(search.toLowerCase());

    const matchesTab =
      tab === "All" ||
      (tab === "Requested" && booking.status === "pending") ||
      (tab === "Upcoming" &&
        ["accepted", "arriving"].includes(booking.status)) ||
      (tab === "In Progress" && booking.status === "in-progress") ||
      booking.status === tab.toLowerCase();

    return matchesSearch && matchesTab;
  });

  return (
    <div className="space-y-5">
      <PageHeader
        title="My Bookings"
        subtitle="Manage upcoming services and review your complete booking history."
        action={<DateRangeFilter compact />}
      />

      <div className="flex flex-col gap-3 xl:flex-row xl:items-center">
        <div className="flex gap-1 overflow-x-auto rounded-xl bg-slate-100 p-1">
          {tabs.map((item) => (
            <button
              key={item}
              onClick={() => setTab(item)}
              className={`whitespace-nowrap rounded-lg px-3 py-2 text-xs font-semibold ${
                tab === item
                  ? "bg-white text-teal-700 shadow-sm"
                  : "text-slate-500"
              }`}
            >
              {item}
            </button>
          ))}
        </div>

        <div className="relative ml-auto w-full xl:w-72">
          <Search
            size={14}
            className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400"
          />
          <input
            value={search}
            onChange={(event) => setSearch(event.target.value)}
            placeholder="Worker, profession or service"
            className="w-full rounded-xl border border-slate-200 bg-white py-2.5 pl-9 pr-3 text-xs outline-none focus:border-teal-400"
          />
        </div>
        <Button>
          <Filter size={13} /> More Filters
        </Button>
      </div>

      <div className="overflow-hidden rounded-2xl border border-slate-100 bg-white">
        <div className="hidden grid-cols-[1.6fr_1fr_1.2fr_.7fr_.7fr] bg-slate-50 px-4 py-3 text-[10px] font-semibold uppercase tracking-wide text-slate-400 lg:grid">
          <span>Worker & service</span>
          <span>Schedule</span>
          <span>Location</span>
          <span>Price</span>
          <span>Status</span>
        </div>

        {visible.map((booking) => (
          <div
            key={booking.id}
            className="grid gap-3 border-t border-slate-100 p-4 lg:grid-cols-[1.6fr_1fr_1.2fr_.7fr_.7fr] lg:items-center"
          >
            <div className="flex items-center gap-3">
              <img
                src={booking.worker.photo}
                alt=""
                className="h-11 w-11 rounded-xl object-cover"
              />
              <div>
                <div className="text-xs font-bold">
                  {booking.worker.name}
                </div>
                <div className="mt-0.5 text-[10px] font-semibold text-teal-700">
                  {booking.worker.profession} · {booking.service}
                </div>
                <div className="mt-0.5 text-[9px] text-slate-400">
                  {booking.id}
                </div>
              </div>
            </div>

            <div className="text-xs text-slate-600">
              <b>{booking.date}</b>
              <div className="mt-1 text-slate-400">{booking.time}</div>
            </div>

            <div className="flex items-center gap-1 text-xs text-slate-500">
              <MapPin size={12} /> {booking.location}
            </div>

            <div className="text-xs font-bold">{booking.price} DH</div>

            <div>
              <span
                className={`rounded-full px-2.5 py-1 text-[10px] font-bold capitalize ${statusStyles[booking.status]}`}
              >
                {booking.status}
              </span>
              <button
                onClick={() => setDetail(booking)}
                className="mt-2 block text-[10px] font-bold text-teal-700"
              >
                View Booking
              </button>
            </div>
          </div>
        ))}

        {!visible.length && (
          <div className="py-16 text-center text-sm text-slate-400">
            No bookings match this view.
          </div>
        )}
      </div>

      {detail && (
        <BookingDetail
          booking={detail}
          onClose={() => setDetail(null)}
          navigate={navigate}
        />
      )}
    </div>
  );
}

const spendingData = [
  { month: "Jan", spent: 620, average: 310, bookings: 2 },
  { month: "Feb", spent: 980, average: 327, bookings: 3 },
  { month: "Mar", spent: 1540, average: 385, bookings: 4 },
  { month: "Apr", spent: 1180, average: 393, bookings: 3 },
  { month: "May", spent: 1250, average: 313, bookings: 4 },
];

const professionSpend = [
  { name: "Electrician", value: 2850, color: "#0f766e" },
  { name: "Painter", value: 2100, color: "#3b82f6" },
  { name: "Plumber", value: 1450, color: "#f59e0b" },
  { name: "Carpenter", value: 1250, color: "#8b5cf6" },
  { name: "Mason", value: 800, color: "#94a3b8" },
];

function SpendingPage({ onOpenBooking }) {
  return (
    <div className="space-y-5">
      <PageHeader
        title="Spending & Activity"
        subtitle="Understand your completed service value, collected payments and usage over time."
        action={
          <div className="flex gap-2">
            <DateRangeFilter compact />
            <Button>
              <Download size={13} /> Export
            </Button>
          </div>
        }
      />

      <div className="rounded-xl border border-blue-100 bg-blue-50 px-4 py-2.5 text-xs text-blue-700">
        Showing: May 1 – May 31, 2026 · Demo data. Cancelled and unpaid bookings
        are excluded from completed spending.
      </div>

      <div className="grid grid-cols-2 gap-4 xl:grid-cols-4">
        <Metric
          label="Total Spent"
          value="8,450 DH"
          icon={WalletCards}
          note="Verified collected payments"
        />
        <Metric
          label="Paid Bookings"
          value="23"
          icon={CheckCircle2}
          note="+3 vs previous period"
          tone="blue"
        />
        <Metric
          label="Average Completed Job"
          value="367 DH"
          icon={CircleDollarSign}
          note="-4% vs previous period"
          tone="amber"
        />
        <Metric
          label="Spending This Month"
          value="1,250 DH"
          icon={CalendarDays}
          note="+12% vs last month"
          tone="purple"
        />
      </div>

      <div className="grid gap-5 xl:grid-cols-3">
        <div className="rounded-2xl border border-slate-100 bg-white p-5 xl:col-span-2">
          <div className="text-sm font-bold">Spending Over Time</div>
          <p className="text-[10px] text-slate-400">
            Collected payments in DH
          </p>
          <ResponsiveContainer width="100%" height={240}>
            <AreaChart data={spendingData}>
              <defs>
                <linearGradient
                  id="customerSpend"
                  x1="0"
                  y1="0"
                  x2="0"
                  y2="1"
                >
                  <stop offset="0" stopColor="#0f766e" stopOpacity=".3" />
                  <stop offset="1" stopColor="#0f766e" stopOpacity="0" />
                </linearGradient>
              </defs>
              <CartesianGrid stroke="#f1f5f9" vertical={false} />
              <XAxis
                dataKey="month"
                tick={{ fontSize: 10 }}
                axisLine={false}
                tickLine={false}
              />
              <YAxis
                tick={{ fontSize: 10 }}
                axisLine={false}
                tickLine={false}
              />
              <Tooltip formatter={(value) => [`${value} DH`, "Paid"]} />
              <Area
                dataKey="spent"
                stroke="#0f766e"
                strokeWidth={2.5}
                fill="url(#customerSpend)"
              />
            </AreaChart>
          </ResponsiveContainer>
        </div>

        <div className="rounded-2xl border border-slate-100 bg-white p-5">
          <div className="text-sm font-bold">Spending by Profession</div>
          <ResponsiveContainer width="100%" height={185}>
            <PieChart>
              <Pie
                data={professionSpend}
                dataKey="value"
                innerRadius={48}
                outerRadius={72}
                strokeWidth={0}
              >
                {professionSpend.map((entry) => (
                  <Cell key={entry.name} fill={entry.color} />
                ))}
              </Pie>
              <Tooltip formatter={(value) => `${value} DH`} />
            </PieChart>
          </ResponsiveContainer>

          <div className="space-y-2">
            {professionSpend.map((entry) => (
              <div
                key={entry.name}
                className="flex justify-between text-[10px]"
              >
                <span className="flex items-center gap-2 text-slate-500">
                  <span
                    className="h-2 w-2 rounded-full"
                    style={{ backgroundColor: entry.color }}
                  />
                  {entry.name}
                </span>
                <b>{entry.value} DH</b>
              </div>
            ))}
          </div>
        </div>
      </div>

      <div className="grid gap-5 xl:grid-cols-2">
        <div className="rounded-2xl border border-slate-100 bg-white p-5">
          <div className="text-sm font-bold">Booking Activity</div>
          <ResponsiveContainer width="100%" height={190}>
            <BarChart data={spendingData}>
              <CartesianGrid stroke="#f1f5f9" vertical={false} />
              <XAxis
                dataKey="month"
                tick={{ fontSize: 10 }}
                axisLine={false}
              />
              <YAxis tick={{ fontSize: 10 }} axisLine={false} />
              <Tooltip />
              <Bar
                dataKey="bookings"
                fill="#0f766e"
                radius={[5, 5, 0, 0]}
              />
            </BarChart>
          </ResponsiveContainer>
        </div>

        <div className="rounded-2xl border border-slate-100 bg-white p-5">
          <div className="text-sm font-bold">Average Service Cost</div>
          <ResponsiveContainer width="100%" height={190}>
            <AreaChart data={spendingData}>
              <CartesianGrid stroke="#f1f5f9" vertical={false} />
              <XAxis
                dataKey="month"
                tick={{ fontSize: 10 }}
                axisLine={false}
              />
              <YAxis tick={{ fontSize: 10 }} axisLine={false} />
              <Tooltip formatter={(value) => `${value} DH`} />
              <Area
                dataKey="average"
                stroke="#3b82f6"
                fill="#dbeafe"
                strokeWidth={2}
              />
            </AreaChart>
          </ResponsiveContainer>
        </div>
      </div>

      <div className="overflow-hidden rounded-2xl border border-slate-100 bg-white">
        <div className="flex items-center justify-between p-4">
          <div>
            <div className="text-sm font-bold">
              Transaction & Payment History
            </div>
            <p className="text-[10px] text-slate-400">
              Payment status reflects demo verification state.
            </p>
          </div>
          <Button>
            <Filter size={13} /> Filters
          </Button>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full min-w-[800px] text-left text-xs">
            <thead className="bg-slate-50 text-[10px] uppercase text-slate-400">
              <tr>
                <th className="p-3">Reference</th>
                <th>Worker & service</th>
                <th>Booking date</th>
                <th>Payment date</th>
                <th>Amount</th>
                <th>Method</th>
                <th>Status</th>
                <th />
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {demoBookings.slice(0, 4).map((booking, index) => (
                <tr key={booking.id}>
                  <td className="p-3 font-mono text-[10px]">{booking.id}</td>
                  <td>
                    <b>{booking.worker.name}</b>
                    <div className="text-[10px] text-slate-400">
                      {booking.service}
                    </div>
                  </td>
                  <td>{booking.date}</td>
                  <td>
                    {booking.status === "completed"
                      ? `${index + 9} May 2026`
                      : "—"}
                  </td>
                  <td className="font-bold">{booking.price} DH</td>
                  <td>
                    {booking.status === "completed" ? "Card •••• 4812" : "—"}
                  </td>
                  <td>
                    <span
                      className={`rounded-full px-2 py-1 text-[9px] font-bold ${
                        booking.status === "completed"
                          ? "bg-emerald-50 text-emerald-700"
                          : "bg-amber-50 text-amber-700"
                      }`}
                    >
                      {booking.status === "completed" ? "Paid" : "Pending"}
                    </span>
                  </td>
                  <td>
                    <button
                      onClick={() => onOpenBooking(booking)}
                      className="font-bold text-teal-700"
                    >
                      Open
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}

function FeedbackPage({ navigate }) {
  const [detail, setDetail] = useState(null);

  const entries = [
    {
      worker: workers[0],
      booking: "BK-2391",
      service: "Electrical installation",
      date: "12 May 2026",
      rating: 5,
      text: "Youssef provided clear instructions and was available when I arrived. The job went smoothly.",
    },
    {
      worker: workers[1],
      booking: "BK-2404",
      service: "Bedroom repainting",
      date: "9 May 2026",
      rating: 5,
      text: "Good communication. The customer was responsive and confirmed the service details in advance.",
    },
    {
      worker: workers[2],
      booking: "BK-2372",
      service: "Pipe repair",
      date: "22 Apr 2026",
      rating: 4,
      text: "Easy access to the service location and prompt confirmation after the repair.",
    },
  ];

  return (
    <div className="space-y-5">
      <PageHeader
        title="Worker Feedback"
        subtitle="Feedback workers have shared about their service experience with you."
        action={<DateRangeFilter compact />}
      />

      <div className="rounded-xl bg-slate-900 px-4 py-3 text-xs text-slate-300">
        <b className="text-white">Worker Feedback</b> is feedback you receive.{" "}
        <b className="text-white">My Reviews</b> contains reviews you write
        about workers.
      </div>

      <div className="grid grid-cols-2 gap-4 xl:grid-cols-4">
        <Metric
          label="Average Feedback"
          value="4.8 / 5"
          icon={Star}
          note="Only submitted ratings"
        />
        <Metric
          label="Feedback Received"
          value="18"
          icon={MessageSquare}
          note="Across completed jobs"
          tone="blue"
        />
        <Metric
          label="Jobs Completed"
          value="23"
          icon={CheckCircle2}
          note="82% of all bookings"
          tone="amber"
        />
        <Metric
          label="Booking Completion"
          value="96%"
          icon={ShieldCheck}
          note="No overall customer score"
          tone="purple"
        />
      </div>

      <div className="flex flex-wrap gap-2">
        <div className="relative min-w-64 flex-1">
          <Search
            size={14}
            className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400"
          />
          <input
            placeholder="Search feedback, worker or booking"
            className="w-full rounded-xl border border-slate-200 bg-white py-2.5 pl-9 pr-3 text-xs outline-none"
          />
        </div>
        <Button>
          <Filter size={13} /> Worker, profession, rating, status
        </Button>
      </div>

      <div className="space-y-3">
        {entries.map((entry, index) => (
          <div
            key={entry.booking}
            className="rounded-2xl border border-slate-100 bg-white p-5"
          >
            <div className="flex gap-4">
              <img
                src={entry.worker.photo}
                alt=""
                className="h-12 w-12 rounded-xl object-cover"
              />
              <div className="flex-1">
                <div className="flex flex-wrap items-center gap-2">
                  <b className="text-sm">{entry.worker.name}</b>
                  <span className="text-xs font-semibold text-teal-700">
                    {entry.worker.profession}
                  </span>
                  <span className="text-amber-500">
                    {"★".repeat(entry.rating)}
                  </span>
                </div>
                <p className="mt-2 text-sm leading-relaxed text-slate-600">
                  {entry.text}
                </p>
                <div className="mt-3 flex flex-wrap items-center gap-4 text-[10px] text-slate-400">
                  <span>{entry.booking}</span>
                  <span>{entry.service}</span>
                  <span>Feedback: {entry.date}</span>
                </div>
              </div>
              <Button onClick={() => setDetail(index)}>View Details</Button>
            </div>
          </div>
        ))}
      </div>

      {detail !== null && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/40 p-4">
          <div className="w-full max-w-lg rounded-3xl bg-white p-6 shadow-2xl">
            <div className="flex justify-between">
              <div className="text-lg font-bold">Feedback details</div>
              <button onClick={() => setDetail(null)}>
                <X size={18} />
              </button>
            </div>

            <div className="mt-5 flex items-center gap-3">
              <img
                src={entries[detail].worker.photo}
                className="h-12 w-12 rounded-xl object-cover"
                alt=""
              />
              <div>
                <b>{entries[detail].worker.name}</b>
                <p className="text-xs text-teal-700">
                  {entries[detail].worker.profession}
                </p>
              </div>
            </div>

            <p className="mt-5 rounded-2xl bg-slate-50 p-4 text-sm leading-relaxed text-slate-600">
              {entries[detail].text}
            </p>
            <div className="mt-4 text-xs text-slate-500">
              Related booking: <b>{entries[detail].booking}</b> ·{" "}
              {entries[detail].date}
            </div>
            <div className="mt-5 flex justify-end gap-2">
              <Button onClick={() => navigate("support")}>
                Contact Support
              </Button>
              <Button primary onClick={() => navigate("bookings")}>
                View Booking
              </Button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

function ReviewsPage({ onOpenWorker }) {
  const reviews = [
    {
      worker: workers[0],
      booking: "BK-2391",
      date: "13 May 2026",
      rating: 5,
      text: "Ahmed was punctual, explained the repair clearly, and left the work area clean.",
    },
    {
      worker: workers[1],
      booking: "BK-2404",
      date: "10 May 2026",
      rating: 5,
      text: "Beautiful finish and careful preparation. I would happily book Omar again.",
    },
    {
      worker: workers[4],
      booking: "BK-2318",
      date: "18 Apr 2026",
      rating: 4,
      text: "Solid cabinet work and good communication throughout the installation.",
    },
  ];

  return (
    <div className="space-y-5">
      <PageHeader
        title="My Reviews"
        subtitle="Reviews you have submitted about workers after completed services."
        action={<DateRangeFilter compact />}
      />

      <div className="rounded-xl border border-teal-100 bg-teal-50 px-4 py-3 text-xs text-teal-800">
        My Reviews = feedback you give workers. Worker Feedback = feedback
        workers give you.
      </div>

      <div className="flex gap-2">
        <div className="relative flex-1">
          <Search
            size={14}
            className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400"
          />
          <input
            placeholder="Search your reviews"
            className="w-full rounded-xl border border-slate-200 bg-white py-2.5 pl-9 pr-3 text-xs"
          />
        </div>
        <Button>
          <Filter size={13} /> Profession, rating, worker
        </Button>
      </div>

      <div className="space-y-3">
        {reviews.map((review) => (
          <div
            key={review.booking}
            className="rounded-2xl border border-slate-100 bg-white p-5"
          >
            <div className="flex gap-4">
              <img
                src={review.worker.photo}
                alt=""
                className="h-12 w-12 rounded-xl object-cover"
              />
              <div className="flex-1">
                <div className="flex items-center gap-2">
                  <b className="text-sm">{review.worker.name}</b>
                  <span className="text-xs text-teal-700">
                    {review.worker.profession}
                  </span>
                  <span className="text-xs text-amber-500">
                    {"★".repeat(review.rating)}
                  </span>
                </div>
                <p className="mt-2 text-sm text-slate-600">{review.text}</p>
                <div className="mt-3 text-[10px] text-slate-400">
                  {review.booking} · Submitted {review.date}
                </div>
              </div>
              <div className="flex flex-col gap-2">
                <Button onClick={() => onOpenWorker(review.worker)}>
                  View Profile
                </Button>
                <Button primary>Book Again</Button>
              </div>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}

function FavoritesPage({ onOpenWorker }) {
  const [favoriteIds, setFavoriteIds] = useState(
    workers.slice(0, 6).map((worker) => worker.id),
  );
  const [sort, setSort] = useState("Nearest");

  const favoriteWorkers = workers
    .filter((worker) => favoriteIds.includes(worker.id))
    .sort((a, b) =>
      sort === "Nearest"
        ? a.distance - b.distance
        : sort === "Highest Rated"
          ? b.rating - a.rating
          : sort === "Most Reliable"
            ? b.reliability - a.reliability
            : 0,
    );

  return (
    <div className="space-y-5">
      <PageHeader
        title="Favorite Workers"
        subtitle="Quickly reconnect with professionals you trust."
      />

      <div className="flex flex-wrap gap-2">
        <div className="relative min-w-64 flex-1">
          <Search
            size={14}
            className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400"
          />
          <input
            placeholder="Search favorites"
            className="w-full rounded-xl border border-slate-200 bg-white py-2.5 pl-9 pr-3 text-xs"
          />
        </div>
        <Button>
          <Filter size={13} /> Profession
        </Button>
        <select
          value={sort}
          onChange={(event) => setSort(event.target.value)}
          className="rounded-xl border border-slate-200 bg-white px-3 text-xs font-semibold text-slate-600"
        >
          {[
            "Nearest",
            "Highest Rated",
            "Most Reliable",
            "Lowest Starting Price",
            "Available Now",
          ].map((item) => (
            <option key={item}>{item}</option>
          ))}
        </select>
      </div>

      {favoriteWorkers.length ? (
        <div className="grid gap-4 md:grid-cols-2 xl:grid-cols-3">
          {favoriteWorkers.map((worker) => (
            <WorkerMiniCard
              key={worker.id}
              worker={worker}
              onOpen={() => onOpenWorker(worker)}
              onRemove={() =>
                setFavoriteIds((current) =>
                  current.filter((id) => id !== worker.id),
                )
              }
            />
          ))}
        </div>
      ) : (
        <div className="rounded-2xl border border-dashed border-slate-200 bg-white py-20 text-center">
          <Heart size={32} className="mx-auto text-slate-300" />
          <div className="mt-3 font-bold">No favorite workers yet</div>
          <p className="mt-1 text-xs text-slate-400">
            Save trusted professionals from worker profiles.
          </p>
        </div>
      )}
    </div>
  );
}

function NotificationsPage({ navigate }) {
  const [active, setActive] = useState("All");
  const [read, setRead] = useState([3, 4]);

  const items = [
    [
      "Bookings",
      "Booking accepted",
      "Ahmed accepted your electrical repair booking.",
      "8 min ago",
    ],
    [
      "Messages",
      "New message from Ahmed",
      "I am about 8 minutes away.",
      "16 min ago",
    ],
    [
      "Payments",
      "Payment receipt available",
      "Your 450 DH payment receipt is ready.",
      "2 days ago",
    ],
    [
      "Reviews",
      "Worker feedback received",
      "Omar shared feedback about your recent booking.",
      "3 days ago",
    ],
    [
      "Account",
      "Profile nearly complete",
      "Add a saved service address to reach 100%.",
      "1 week ago",
    ],
  ];

  const visible = items.filter(
    (item) => active === "All" || item[0] === active,
  );

  const open = (category) =>
    navigate(
      category === "Bookings"
        ? "bookings"
        : category === "Messages"
          ? "messages"
          : category === "Payments"
            ? "spending"
            : category === "Reviews"
              ? "feedback"
              : "settings",
    );

  return (
    <div className="space-y-5">
      <PageHeader
        title="Notifications"
        subtitle="Stay informed about bookings, messages, payments and your account."
        action={
          <div className="flex gap-2">
            <Button onClick={() => setRead([0, 1, 2, 3, 4])}>
              Mark All as Read
            </Button>
            <Button onClick={() => navigate("settings")}>
              <Settings size={13} /> Preferences
            </Button>
          </div>
        }
      />

      <div className="flex gap-1 overflow-x-auto rounded-xl bg-slate-100 p-1">
        {["All", "Bookings", "Messages", "Payments", "Reviews", "Account"].map(
          (item) => (
            <button
              key={item}
              onClick={() => setActive(item)}
              className={`rounded-lg px-4 py-2 text-xs font-semibold ${
                active === item
                  ? "bg-white text-teal-700 shadow-sm"
                  : "text-slate-500"
              }`}
            >
              {item}
            </button>
          ),
        )}
      </div>

      <div className="overflow-hidden rounded-2xl border border-slate-100 bg-white">
        {visible.map((item) => {
          const index = items.indexOf(item);
          const isRead = read.includes(index);

          return (
            <button
              key={item[1]}
              onClick={() => {
                setRead((current) => [...current, index]);
                open(item[0]);
              }}
              className={`flex w-full items-center gap-4 border-b border-slate-100 p-4 text-left hover:bg-slate-50 ${
                isRead ? "" : "bg-teal-50/40"
              }`}
            >
              <div
                className={`flex h-10 w-10 items-center justify-center rounded-xl ${
                  isRead
                    ? "bg-slate-100 text-slate-500"
                    : "bg-teal-100 text-teal-700"
                }`}
              >
                <Bell size={17} />
              </div>
              <div className="flex-1">
                <div className="flex items-center gap-2">
                  <b className="text-sm">{item[1]}</b>
                  {!isRead && (
                    <span className="h-2 w-2 rounded-full bg-teal-500" />
                  )}
                </div>
                <p className="mt-1 text-xs text-slate-500">{item[2]}</p>
                <span className="mt-1 block text-[10px] text-slate-400">
                  {item[3]}
                </span>
              </div>
              <ChevronRight size={16} className="text-slate-300" />
            </button>
          );
        })}
      </div>
    </div>
  );
}

function MessagesPage() {
  const [selected, setSelected] = useState(0);
  const [input, setInput] = useState("");
  const [sent, setSent] = useState([]);

  const conversations = workers.slice(0, 4).map((worker, index) => ({
    worker,
    message: [
      "I am about 8 minutes away.",
      "I can prepare a new estimate.",
      "The replacement part is available.",
      "Thank you for confirming.",
    ][index],
    time: ["10:42", "09:18", "Yesterday", "Mon"][index],
  }));

  return (
    <div className="grid h-[calc(100vh-145px)] min-h-[620px] overflow-hidden rounded-2xl border border-slate-100 bg-white lg:grid-cols-[280px_1fr_280px]">
      <div className="border-r border-slate-100">
        <div className="p-4">
          <div className="text-lg font-bold">Messages</div>
          <div className="relative mt-3">
            <Search
              size={13}
              className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400"
            />
            <input
              placeholder="Search conversations"
              className="w-full rounded-xl bg-slate-50 py-2.5 pl-8 pr-3 text-xs"
            />
          </div>
        </div>

        {conversations.map((conversation, index) => (
          <button
            key={conversation.worker.id}
            onClick={() => setSelected(index)}
            className={`flex w-full gap-3 border-t border-slate-50 p-4 text-left ${
              selected === index ? "bg-teal-50" : "hover:bg-slate-50"
            }`}
          >
            <img
              src={conversation.worker.photo}
              alt=""
              className="h-10 w-10 rounded-full object-cover"
            />
            <div className="min-w-0 flex-1">
              <div className="flex justify-between">
                <b className="text-xs">{conversation.worker.name}</b>
                <span className="text-[9px] text-slate-400">
                  {conversation.time}
                </span>
              </div>
              <p className="mt-1 truncate text-[10px] text-slate-500">
                {conversation.message}
              </p>
            </div>
            {index < 2 && (
              <span className="flex h-4 w-4 items-center justify-center rounded-full bg-teal-700 text-[9px] text-white">
                {index + 1}
              </span>
            )}
          </button>
        ))}
      </div>

      <div className="flex min-w-0 flex-col">
        <div className="flex items-center gap-3 border-b border-slate-100 p-4">
          <img
            src={conversations[selected].worker.photo}
            alt=""
            className="h-9 w-9 rounded-full object-cover"
          />
          <div>
            <b className="text-sm">{conversations[selected].worker.name}</b>
            <p className="text-[10px] text-emerald-600">
              {conversations[selected].worker.profession} · Online
            </p>
          </div>
          <button className="ml-auto text-slate-400">
            <Phone size={17} />
          </button>
          <button className="text-slate-400">
            <MoreHorizontal size={17} />
          </button>
        </div>

        <div className="flex-1 space-y-3 overflow-y-auto bg-slate-50/60 p-5">
          <div className="w-fit max-w-[70%] rounded-2xl rounded-bl-md border border-slate-100 bg-white p-3 text-xs text-slate-600">
            Are you available tomorrow morning?
          </div>
          <div className="ml-auto w-fit max-w-[70%] rounded-2xl rounded-br-md bg-teal-700 p-3 text-xs text-white">
            Yes, 10:00 works well for me.
          </div>
          <div className="w-fit max-w-[70%] rounded-2xl rounded-bl-md border border-slate-100 bg-white p-3 text-xs text-slate-600">
            {conversations[selected].message}
          </div>
          {sent.map((message, index) => (
            <div
              key={`${index}-${message}`}
              className="ml-auto w-fit max-w-[70%] rounded-2xl rounded-br-md bg-teal-700 p-3 text-xs text-white"
            >
              {message}
            </div>
          ))}
        </div>

        <div className="flex gap-2 border-t border-slate-100 p-3">
          <button className="text-slate-400">
            <Paperclip size={17} />
          </button>
          <input
            value={input}
            onChange={(event) => setInput(event.target.value)}
            placeholder="Type a message..."
            className="flex-1 rounded-xl bg-slate-50 px-3 py-2.5 text-xs outline-none"
          />
          <Button
            primary
            onClick={() => {
              if (input.trim()) {
                setSent([...sent, input]);
                setInput("");
              }
            }}
          >
            <Send size={14} />
          </Button>
        </div>
      </div>

      <div className="hidden border-l border-slate-100 p-4 lg:block">
        <div className="text-sm font-bold">Related Booking</div>
        <div className="mt-4 rounded-2xl bg-slate-50 p-4">
          <div className="text-xs font-bold">Kitchen electrical repair</div>
          <div className="mt-3 space-y-2 text-[10px] text-slate-500">
            <p>Today · 15:30</p>
            <p>Maarif, Casablanca</p>
            <p className="font-bold text-slate-800">250 DH</p>
          </div>
          <span className="mt-3 inline-block rounded-full bg-amber-50 px-2 py-1 text-[9px] font-bold text-amber-700">
            Arriving
          </span>
        </div>
        <Button className="mt-3 w-full">View Booking</Button>
        <Button className="mt-2 w-full">Worker Profile</Button>
      </div>
    </div>
  );
}

const initialProfile = {
  first: "Youssef",
  last: "El Amrani",
  email: "youssef@example.com",
  phone: "+212 6XX XXX XXX",
  city: "Casablanca",
  neighborhood: "Maarif",
  address: "23 Rue Abdelkrim El Khattabi",
};

function ProfilePage({ startEditing, onEditingHandled, navigate }) {
  const [editing, setEditing] = useState(startEditing);
  const [saved, setSaved] = useState(initialProfile);
  const [draft, setDraft] = useState(initialProfile);
  const [success, setSuccess] = useState(false);
  const [confirmDiscard, setConfirmDiscard] = useState(false);

  useEffect(() => {
    if (startEditing) {
      setEditing(true);
      onEditingHandled();
    }
  }, [startEditing, onEditingHandled]);

  const update = (key, value) =>
    setDraft({ ...draft, [key]: value });

  const errors = {
    first: !draft.first ? "First name is required" : "",
    email: !draft.email.includes("@") ? "Enter a valid email" : "",
  };

  const save = () => {
    if (errors.first || errors.email) return;
    setSaved(draft);
    setEditing(false);
    setSuccess(true);
    window.setTimeout(() => setSuccess(false), 2600);
  };

  return (
    <div className="space-y-5">
      <PageHeader
        title={editing ? "Edit Customer Profile" : "My Profile"}
        subtitle="Your personal account, addresses and customer preferences."
        action={
          <div className="flex gap-2">
            {editing ? (
              <>
                <Button onClick={() => setConfirmDiscard(true)}>Cancel</Button>
                <Button primary onClick={save}>
                  <Check size={13} /> Save Changes
                </Button>
              </>
            ) : (
              <>
                <Button onClick={() => setEditing(true)}>
                  <Edit3 size={13} /> Edit Profile
                </Button>
                <Button onClick={() => navigate("settings")}>
                  <Settings size={13} /> Account Settings
                </Button>
              </>
            )}
          </div>
        }
      />

      {success && (
        <div className="rounded-xl border border-emerald-100 bg-emerald-50 px-4 py-3 text-xs font-semibold text-emerald-700">
          Profile changes saved successfully.
        </div>
      )}

      <div className="flex flex-col gap-5 rounded-2xl bg-slate-900 p-6 text-white sm:flex-row sm:items-center">
        <div className="relative">
          <img
            src={customerPhoto}
            alt=""
            className="h-24 w-24 rounded-full border-4 border-slate-700 object-cover"
          />
          {editing && (
            <button className="absolute bottom-0 right-0 rounded-full bg-teal-600 p-2">
              <Edit3 size={13} />
            </button>
          )}
        </div>

        <div className="flex-1">
          <div className="flex items-center gap-2 text-xl font-bold">
            {saved.first} {saved.last}
            <ShieldCheck size={18} className="text-teal-400" />
          </div>
          <p className="mt-1 text-sm text-slate-400">
            Customer · Maarif, Casablanca
          </p>
          <div className="mt-3 flex flex-wrap gap-4 text-xs text-slate-300">
            <span>Customer ID: MQ-C-10482</span>
            <span>Member since January 2026</span>
            <span className="text-emerald-300">Verified account</span>
          </div>
        </div>

        <div className="w-full sm:w-52">
          <div className="flex justify-between text-xs">
            <span className="text-slate-400">Profile completion</span>
            <b>92%</b>
          </div>
          <div className="mt-2 h-2 rounded-full bg-slate-700">
            <div className="h-full w-[92%] rounded-full bg-teal-400" />
          </div>
          <p className="mt-2 text-[10px] text-slate-400">
            Add a saved service address to complete your profile.
          </p>
        </div>
      </div>

      <div className="grid gap-5 xl:grid-cols-3">
        <div className="space-y-5 xl:col-span-2">
          <div className="rounded-2xl border border-slate-100 bg-white p-5">
            <div className="text-sm font-bold">Personal Information</div>
            <div className="mt-4 grid gap-4 sm:grid-cols-2">
              <Field
                label="First name"
                value={editing ? draft.first : saved.first}
                onChange={
                  editing ? (value) => update("first", value) : undefined
                }
                required
                error={editing ? errors.first : ""}
              />
              <Field
                label="Last name"
                value={editing ? draft.last : saved.last}
                onChange={
                  editing ? (value) => update("last", value) : undefined
                }
                required
              />
              <Field
                label="Email address"
                value={editing ? draft.email : saved.email}
                onChange={
                  editing ? (value) => update("email", value) : undefined
                }
                required
                error={editing ? errors.email : ""}
              />
              <Field
                label="Phone number"
                value={editing ? draft.phone : saved.phone}
                onChange={
                  editing ? (value) => update("phone", value) : undefined
                }
                required
              />
              <Field label="Preferred language" value="English" />
              <Field label="Profile photo" value="Profile image uploaded" />
            </div>
          </div>

          <div className="rounded-2xl border border-slate-100 bg-white p-5">
            <div className="flex items-center justify-between">
              <div>
                <div className="text-sm font-bold">Address & Locations</div>
                <p className="mt-1 text-[10px] text-slate-400">
                  Choose a service address separately for every booking.
                </p>
              </div>
              <Button>
                <Plus size={13} /> Add Address
              </Button>
            </div>

            <div className="mt-4 grid gap-4 sm:grid-cols-2">
              <Field
                label="Default city"
                value={editing ? draft.city : saved.city}
                onChange={
                  editing ? (value) => update("city", value) : undefined
                }
              />
              <Field
                label="Neighborhood"
                value={editing ? draft.neighborhood : saved.neighborhood}
                onChange={
                  editing
                    ? (value) => update("neighborhood", value)
                    : undefined
                }
              />
              <div className="sm:col-span-2">
                <Field
                  label="Street / address"
                  value={editing ? draft.address : saved.address}
                  onChange={
                    editing ? (value) => update("address", value) : undefined
                  }
                />
              </div>
            </div>

            <div className="mt-4 grid gap-3 sm:grid-cols-3">
              {[
                ["Home", "Maarif, Casablanca"],
                ["Work", "Casablanca Finance City"],
                ["Other", "Add another address"],
              ].map(([label, address], index) => (
                <button
                  key={label}
                  className={`rounded-xl border p-3 text-left ${
                    index === 0
                      ? "border-teal-200 bg-teal-50"
                      : "border-slate-100"
                  }`}
                >
                  <div className="flex items-center gap-2 text-xs font-bold">
                    <Home size={13} /> {label}
                  </div>
                  <p className="mt-1 text-[10px] text-slate-500">{address}</p>
                </button>
              ))}
            </div>

            <div className="mt-4 flex h-36 items-center justify-center rounded-xl bg-[#dce8d4]">
              <div className="rounded-xl bg-white p-3 shadow">
                <MapPin size={18} className="text-teal-700" />
              </div>
            </div>
          </div>
        </div>

        <div className="space-y-5">
          <div className="rounded-2xl border border-slate-100 bg-white p-5">
            <div className="text-sm font-bold">Account Summary</div>
            <div className="mt-4 grid grid-cols-2 gap-3">
              {[
                ["Total Bookings", "28"],
                ["Completed", "23"],
                ["Cancelled", "3"],
                ["Total Spending", "8,450 DH"],
                ["Favorites", "6"],
                ["Reviews", "18"],
              ].map(([label, value]) => (
                <div key={label} className="rounded-xl bg-slate-50 p-3">
                  <div className="text-lg font-bold">{value}</div>
                  <div className="text-[9px] text-slate-400">{label}</div>
                </div>
              ))}
            </div>
          </div>

          <div className="rounded-2xl border border-slate-100 bg-white p-5">
            <div className="text-sm font-bold">Customer Preferences</div>
            <div className="mt-3 divide-y divide-slate-100">
              {[
                "Email notifications",
                "Booking reminders",
                "Message notifications",
                "Promotional notifications",
              ].map((item, index) => (
                <label
                  key={item}
                  className="flex items-center justify-between py-3 text-xs text-slate-600"
                >
                  {item}
                  <input
                    type="checkbox"
                    defaultChecked={index < 3}
                    disabled={!editing}
                    className="accent-teal-700"
                  />
                </label>
              ))}
            </div>
            <div className="mt-3">
              <Field
                label="Preferred contact method"
                value="WhatsApp & in-app messages"
              />
            </div>
          </div>
        </div>
      </div>

      {confirmDiscard && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/40 p-4">
          <div className="w-full max-w-sm rounded-3xl bg-white p-6 text-center shadow-xl">
            <AlertCircle size={28} className="mx-auto text-amber-500" />
            <div className="mt-3 text-lg font-bold">
              Discard unsaved changes?
            </div>
            <p className="mt-2 text-xs text-slate-500">
              Your profile will return to the last saved version.
            </p>
            <div className="mt-5 flex justify-center gap-2">
              <Button onClick={() => setConfirmDiscard(false)}>
                Keep Editing
              </Button>
              <Button
                danger
                onClick={() => {
                  setDraft(saved);
                  setEditing(false);
                  setConfirmDiscard(false);
                }}
              >
                Discard
              </Button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

function SettingsPage() {
  const [section, setSection] = useState("Personal Information");
  const [saved, setSaved] = useState(false);
  const [deleteOpen, setDeleteOpen] = useState(false);

  const sections = [
    "Personal Information",
    "Security",
    "Notifications",
    "Privacy",
    "Language & Region",
    "Account Management",
  ];

  const toggleRows = {
    Notifications: [
      "Booking updates",
      "Messages",
      "Booking reminders",
      "Payment notifications",
      "Reviews and feedback",
      "Promotional emails",
    ],
    Privacy: [
      "Profile visibility",
      "Location permissions",
      "Saved addresses",
      "Data and privacy information",
    ],
  };

  return (
    <div className="space-y-5">
      <PageHeader
        title="Settings"
        subtitle="Manage your personal information, security, privacy and preferences."
      />

      {saved && (
        <div className="rounded-xl bg-emerald-50 px-4 py-3 text-xs font-semibold text-emerald-700">
          Settings saved successfully.
        </div>
      )}

      <div className="grid gap-5 lg:grid-cols-[240px_1fr]">
        <div className="h-fit rounded-2xl border border-slate-100 bg-white p-2">
          {sections.map((item) => (
            <button
              key={item}
              onClick={() => setSection(item)}
              className={`flex w-full items-center gap-2 rounded-xl p-3 text-left text-xs font-semibold ${
                section === item
                  ? "bg-teal-50 text-teal-700"
                  : "text-slate-500 hover:bg-slate-50"
              }`}
            >
              {item === "Security" ? (
                <LockKeyhole size={14} />
              ) : item === "Notifications" ? (
                <Bell size={14} />
              ) : item === "Privacy" ? (
                <ShieldCheck size={14} />
              ) : item === "Language & Region" ? (
                <Languages size={14} />
              ) : (
                <User size={14} />
              )}
              {item}
            </button>
          ))}
        </div>

        <div className="rounded-2xl border border-slate-100 bg-white p-6">
          <div className="text-lg font-bold">{section}</div>
          <p className="mt-1 text-xs text-slate-400">
            Configure your {section.toLowerCase()} preferences.
          </p>

          {section === "Personal Information" && (
            <div className="mt-5 grid gap-4 sm:grid-cols-2">
              <Field label="Full name" value="Youssef El Amrani" />
              <Field label="Phone" value="+212 6XX XXX XXX" />
              <Field label="Email" value="youssef@example.com" />
              <Field label="Default location" value="Maarif, Casablanca" />
              <Field label="Preferred language" value="English" />
            </div>
          )}

          {section === "Security" && (
            <div className="mt-5 space-y-5">
              <div className="grid gap-4 sm:grid-cols-2">
                <Field label="Current password" value="" type="password" />
                <div />
                <Field label="New password" value="" type="password" />
                <Field
                  label="Confirm new password"
                  value=""
                  type="password"
                />
              </div>
              <Button primary>Update Password</Button>

              <div className="border-t border-slate-100 pt-5">
                <div className="text-sm font-bold">Active Sessions</div>
                <div className="mt-3 flex items-center justify-between rounded-xl bg-slate-50 p-4">
                  <div>
                    <b className="text-xs">Chrome on macOS · Casablanca</b>
                    <p className="text-[10px] text-emerald-600">
                      Current session
                    </p>
                  </div>
                  <Button>Sign out other sessions</Button>
                </div>
              </div>
            </div>
          )}

          {(section === "Notifications" || section === "Privacy") && (
            <div className="mt-5 divide-y divide-slate-100">
              {toggleRows[section].map((item, index) => (
                <div
                  key={item}
                  className="flex items-center justify-between py-4"
                >
                  <div>
                    <b className="text-xs text-slate-700">{item}</b>
                    <p className="mt-1 text-[10px] text-slate-400">
                      {section === "Privacy" &&
                      item === "Location permissions"
                        ? "Location helps find nearby workers. You still choose an address for each booking."
                        : `Control how MOQAF handles ${item.toLowerCase()}.`}
                    </p>
                  </div>
                  <input
                    type="checkbox"
                    defaultChecked={index < 4}
                    className="accent-teal-700"
                  />
                </div>
              ))}
            </div>
          )}

          {section === "Language & Region" && (
            <div className="mt-5 grid gap-3 sm:grid-cols-3">
              {[
                ["English", "EN"],
                ["Français", "FR"],
                ["العربية", "AR · RTL"],
              ].map(([language, code], index) => (
                <button
                  key={language}
                  className={`rounded-xl border p-4 text-left ${
                    index === 0
                      ? "border-teal-400 bg-teal-50"
                      : "border-slate-200"
                  }`}
                >
                  <b className="text-sm">{language}</b>
                  <p className="mt-1 text-[10px] text-slate-400">{code}</p>
                </button>
              ))}
              <div className="rounded-xl bg-slate-50 p-4 text-xs text-slate-600 sm:col-span-3">
                Region: Morocco · Default currency: Moroccan dirham (DH / MAD)
              </div>
            </div>
          )}

          {section === "Account Management" && (
            <div className="mt-5 space-y-3">
              <div className="flex items-center justify-between rounded-xl border border-slate-100 p-4">
                <div>
                  <b className="text-sm">Request Personal Data Export</b>
                  <p className="mt-1 text-[10px] text-slate-400">
                    Prepare a future-ready request for your MOQAF account data.
                  </p>
                </div>
                <Button>
                  <Download size={13} /> Request
                </Button>
              </div>

              <div className="flex items-center justify-between rounded-xl border border-red-100 bg-red-50/40 p-4">
                <div>
                  <b className="text-sm text-red-700">Delete Account</b>
                  <p className="mt-1 max-w-lg text-[10px] text-red-500">
                    Deletion requires confirmation. Financial records and
                    unresolved dispute data may be retained where legally
                    required.
                  </p>
                </div>
                <Button danger onClick={() => setDeleteOpen(true)}>
                  Delete Account
                </Button>
              </div>
            </div>
          )}

          {section !== "Account Management" && (
            <div className="mt-6">
              <Button
                primary
                onClick={() => {
                  setSaved(true);
                  window.setTimeout(() => setSaved(false), 2400);
                }}
              >
                Save Changes
              </Button>
            </div>
          )}
        </div>
      </div>

      {deleteOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/40 p-4">
          <div className="w-full max-w-md rounded-3xl bg-white p-6 shadow-xl">
            <div className="text-lg font-bold">Confirm account deletion</div>
            <p className="mt-2 text-xs leading-relaxed text-slate-500">
              Your active account will be closed. Historical booking,
              financial, safety and dispute records may be retained as
              required.
            </p>
            <div className="mt-4">
              <Field label='Type "DELETE" to continue' value="" />
            </div>
            <div className="mt-5 flex justify-end gap-2">
              <Button onClick={() => setDeleteOpen(false)}>Cancel</Button>
              <Button danger disabled>
                Delete Account
              </Button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

function SupportPage() {
  const [faq, setFaq] = useState(0);
  const [sent, setSent] = useState(false);

  const faqs = [
    [
      "How do I reschedule a booking?",
      "Open My Bookings, select an eligible upcoming booking, then choose Reschedule.",
    ],
    [
      "When is payment collected?",
      "Payment status is shown in booking details. MOQAF only marks payments as collected after verification.",
    ],
    [
      "How do I report a service problem?",
      "Open the related booking and choose Report a Problem, or submit a support request below.",
    ],
    [
      "Can I change the service address?",
      "Yes, when the booking status and worker availability allow it. Your default address does not apply automatically.",
    ],
  ];

  const supportCards = [
    [
      CalendarDays,
      "Booking Help",
      "Rescheduling, cancellations and service status",
    ],
    [
      CreditCard,
      "Payment Help",
      "Receipts, payment status and refunds",
    ],
    [User, "Account Help", "Profile, security and saved addresses"],
    [
      AlertCircle,
      "Report a Problem",
      "Service quality, safety or a dispute",
    ],
  ];

  return (
    <div className="space-y-5">
      <PageHeader
        title="Help & Support"
        subtitle="Find answers, report a problem or track an existing support request."
      />

      <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        {supportCards.map(([Icon, title, text]) => (
          <button
            key={title}
            className="rounded-2xl border border-slate-100 bg-white p-4 text-left hover:border-teal-200"
          >
            <Icon size={18} className="text-teal-700" />
            <div className="mt-3 text-sm font-bold">{title}</div>
            <p className="mt-1 text-[10px] text-slate-400">{text}</p>
          </button>
        ))}
      </div>

      <div className="grid gap-5 xl:grid-cols-2">
        <div className="rounded-2xl border border-slate-100 bg-white p-5">
          <div className="text-sm font-bold">Frequently Asked Questions</div>
          <div className="mt-3 divide-y divide-slate-100">
            {faqs.map(([question, answer], index) => (
              <button
                key={question}
                onClick={() => setFaq(faq === index ? -1 : index)}
                className="w-full py-4 text-left"
              >
                <div className="flex justify-between text-xs font-bold">
                  {question}
                  <ChevronDown size={14} />
                </div>
                {faq === index && (
                  <p className="mt-2 text-xs leading-relaxed text-slate-500">
                    {answer}
                  </p>
                )}
              </button>
            ))}
          </div>
        </div>

        <div className="rounded-2xl border border-slate-100 bg-white p-5">
          <div className="flex items-center gap-2 text-sm font-bold">
            <LifeBuoy size={17} className="text-teal-700" /> Contact Support
          </div>

          {sent ? (
            <div className="mt-8 rounded-2xl bg-emerald-50 p-6 text-center">
              <CheckCircle2 size={28} className="mx-auto text-emerald-600" />
              <div className="mt-3 font-bold text-emerald-800">
                Request submitted
              </div>
              <p className="mt-1 text-xs text-emerald-600">
                Ticket MQ-S-1084 is now open.
              </p>
            </div>
          ) : (
            <div className="mt-4 space-y-3">
              <label className="block text-xs font-semibold text-slate-600">
                Related booking
                <select className="mt-1.5 w-full rounded-xl border border-slate-200 bg-slate-50 p-2.5 font-normal">
                  <option>No related booking</option>
                  {bookings.map((booking) => (
                    <option key={booking.id}>
                      {booking.id} · {booking.service}
                    </option>
                  ))}
                </select>
              </label>

              <Field label="Subject" value="" />

              <label className="block text-xs font-semibold text-slate-600">
                How can we help?
                <textarea
                  className="mt-1.5 h-28 w-full rounded-xl border border-slate-200 bg-slate-50 p-3 text-sm font-normal"
                  placeholder="Describe the issue and include any helpful details."
                />
              </label>

              <Button
                primary
                onClick={() => setSent(true)}
                className="w-full"
              >
                Submit Support Request
              </Button>
            </div>
          )}
        </div>
      </div>

      <div className="rounded-2xl border border-slate-100 bg-white p-5">
        <div className="text-sm font-bold">Support Request Status</div>
        <div className="mt-3 grid grid-cols-[1fr_1fr_1fr_auto] items-center rounded-xl bg-slate-50 p-4 text-xs">
          <span className="font-mono">MQ-S-1062</span>
          <span>Refund clarification</span>
          <span>Updated 21 May 2026</span>
          <span className="rounded-full bg-amber-50 px-2 py-1 text-[9px] font-bold text-amber-700">
            In review
          </span>
        </div>
      </div>
    </div>
  );
}

export default function CustomerSections({
  page,
  navigate,
  onOpenWorker,
  editProfileRequested,
  onEditingHandled,
}) {
  const [bookingDetail, setBookingDetail] = useState(null);

  const content = {
    dashboard: (
      <DashboardPage
        navigate={navigate}
        onOpenWorker={onOpenWorker}
        onOpenBooking={setBookingDetail}
      />
    ),
    // map: <MapPage onOpenWorker={onOpenWorker} />,
    bookings: <BookingsPage navigate={navigate} />,
    messages: <MessagesPage />,
    favorites: <FavoritesPage onOpenWorker={onOpenWorker} />,
    reviews: <ReviewsPage onOpenWorker={onOpenWorker} />,
    spending: <SpendingPage onOpenBooking={setBookingDetail} />,
    feedback: <FeedbackPage navigate={navigate} />,
    notifications: <NotificationsPage navigate={navigate} />,
    profile: (
      <ProfilePage
        startEditing={editProfileRequested}
        onEditingHandled={onEditingHandled}
        navigate={navigate}
      />
    ),
    settings: <SettingsPage />,
    support: <SupportPage />,
  };

  return (
    <>
      {content[page]}
      {bookingDetail && (
        <BookingDetail
          booking={bookingDetail}
          onClose={() => setBookingDetail(null)}
          navigate={navigate}
        />
      )}
    </>
  );
}