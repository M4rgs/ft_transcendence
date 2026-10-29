
import { useMemo, useState } from "react";
import {
  FolderKanban,
  Users,
  CircleCheck,
  Wallet,
  TrendingUp,
  Star,
  CalendarDays,
  ArrowUpRight,
  ArrowDownRight,
} from "lucide-react";
import {
  ResponsiveContainer,
  AreaChart,
  Area,
  BarChart,
  Bar,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  RadarChart,
  Radar,
  PolarGrid,
  PolarAngleAxis,
} from "recharts";

const periods = ["7 Days", "30 Days", "3 Months", "1 Year", "Custom"];

const periodData = {
  "7 Days": {
    spending: [
      { label: "Mon", value: 4200 },
      { label: "Tue", value: 5800 },
      { label: "Wed", value: 5100 },
      { label: "Thu", value: 7200 },
      { label: "Fri", value: 6800 },
      { label: "Sat", value: 8500 },
      { label: "Sun", value: 9100 },
    ],
    jobs: [
      { label: "Mon", completed: 8, pending: 3 },
      { label: "Tue", completed: 12, pending: 2 },
      { label: "Wed", completed: 10, pending: 4 },
      { label: "Thu", completed: 15, pending: 2 },
      { label: "Fri", completed: 13, pending: 3 },
      { label: "Sat", completed: 17, pending: 2 },
      { label: "Sun", completed: 19, pending: 3 },
    ],
  },
  "30 Days": {
    spending: [
      { label: "W1 May", value: 18000 },
      { label: "W2 May", value: 22000 },
      { label: "W3 May", value: 19500 },
      { label: "W4 May", value: 26500 },
      { label: "W5 May", value: 31000 },
    ],
    jobs: [
      { label: "Jan", completed: 28, pending: 3 },
      { label: "Feb", completed: 34, pending: 2 },
      { label: "Mar", completed: 41, pending: 4 },
      { label: "Apr", completed: 38, pending: 2 },
      { label: "May", completed: 48, pending: 3 },
    ],
  },
  "3 Months": {
    spending: [
      { label: "Mar", value: 68000 },
      { label: "Apr", value: 74000 },
      { label: "May", value: 92000 },
    ],
    jobs: [
      { label: "Mar", completed: 41, pending: 4 },
      { label: "Apr", completed: 38, pending: 2 },
      { label: "May", completed: 48, pending: 3 },
    ],
  },
  "1 Year": {
    spending: [
      { label: "Jan", value: 52000 },
      { label: "Feb", value: 61000 },
      { label: "Mar", value: 68000 },
      { label: "Apr", value: 74000 },
      { label: "May", value: 92000 },
    ],
    jobs: [
      { label: "Jan", completed: 28, pending: 3 },
      { label: "Feb", completed: 34, pending: 2 },
      { label: "Mar", completed: 41, pending: 4 },
      { label: "Apr", completed: 38, pending: 2 },
      { label: "May", completed: 48, pending: 3 },
    ],
  },
};

const initialProjects = [
  {
    name: "Residential Bldg",
    budget: 120000,
    completion: 75,
    target: 80,
  },
  {
    name: "Office Renovation",
    budget: 75000,
    completion: 45,
    target: 50,
  },
  {
    name: "Villa Electrical",
    budget: 28000,
    completion: 100,
    target: 100,
  },
  {
    name: "Warehouse",
    budget: 250000,
    completion: 5,
    target: 10,
  },
];

const professions = [
  { name: "Masons", count: 15, color: "#78716c" },
  { name: "Electricians", count: 12, color: "#f59e0b" },
  { name: "Plumbers", count: 8, color: "#3b82f6" },
  { name: "Painters", count: 7, color: "#8b5cf6" },
  { name: "Carpenters", count: 6, color: "#92400e" },
];

const workers = [
  {
    id: 1,
    name: "Ahmed El Armani",
    profession: "Electrician",
    jobs: 26,
    completion: 97,
    rating: 4.9,
    reliability: 97,
    paid: 12500,
    project: "Residential Bldg",
  },
  {
    id: 2,
    name: "Hassan Mouhib",
    profession: "Carpenter",
    jobs: 18,
    completion: 100,
    rating: 4.9,
    reliability: 98,
    paid: 9200,
    project: "Office Renovation",
  },
  {
    id: 3,
    name: "Omar Benchrif",
    profession: "Painter",
    jobs: 14,
    completion: 93,
    rating: 4.8,
    reliability: 94,
    paid: 6800,
    project: "Villa Electrical",
  },
  {
    id: 4,
    name: "Khalid Tazi",
    profession: "Mason",
    jobs: 11,
    completion: 89,
    rating: 4.6,
    reliability: 89,
    paid: 8100,
    project: "Residential Bldg",
  },
  {
    id: 5,
    name: "Rachid Alaoui",
    profession: "AC Tech",
    jobs: 9,
    completion: 91,
    rating: 4.7,
    reliability: 93,
    paid: 4200,
    project: "Warehouse",
  },
  {
    id: 6,
    name: "Youssef Rahimi",
    profession: "Plumber",
    jobs: 7,
    completion: 85,
    rating: 4.7,
    reliability: 91,
    paid: 3150,
    project: "Office Renovation",
  },
];

const performance = [
  { metric: "Completion", value: 94 },
  { metric: "Rating", value: 88 },
  { metric: "Reliability", value: 92 },
  { metric: "Punctuality", value: 85 },
  { metric: "Communication", value: 78 },
];

const money = (amount) =>
  `${Number(amount).toLocaleString("en-US")} DH`;

function SectionCard({ title, subtitle, children, className = "" }) {
  return (
    <section
      className={`min-w-0 rounded-xl border border-slate-200/80 bg-white p-4 sm:p-5 ${className}`}
    >
      <div className="mb-4 flex flex-wrap items-start justify-between gap-2">
        <div>
          <h2 className="text-sm font-bold text-slate-900">{title}</h2>
          {subtitle && (
            <p className="mt-1 text-xs text-slate-400">{subtitle}</p>
          )}
        </div>
      </div>
      {children}
    </section>
  );
}

function MetricCard({ title, value, change, icon: Icon, color, note }) {
  const positive = change.startsWith("+");

  return (
    <article className="min-w-0 rounded-xl border border-slate-200/80 bg-white p-3 sm:p-4">
      <div className="flex items-start justify-between gap-1">
        <span className={`rounded-lg p-2 ${color}`}>
          <Icon size={17} />
        </span>
        <span
          className={`flex items-center gap-0.5 text-[10px] font-semibold ${
            positive ? "text-emerald-600" : "text-red-600"
          }`}
        >
          {positive ? (
            <ArrowUpRight size={12} />
          ) : (
            <ArrowDownRight size={12} />
          )}
          {change}
        </span>
      </div>
      <p className="mt-3 truncate text-lg font-bold text-slate-900 sm:text-xl">
        {value}
      </p>
      <p className="mt-0.5 text-[11px] text-slate-400">{title}</p>
      {note && <p className="mt-1 text-[9px] text-slate-400">{note}</p>}
    </article>
  );
}

function ProgressBar({ value, color = "bg-teal-500" }) {
  const safeValue = Math.min(100, Math.max(0, value));

  return (
    <div
      className="h-2 overflow-hidden rounded-full bg-slate-100"
      role="progressbar"
      aria-valuenow={safeValue}
      aria-valuemin={0}
      aria-valuemax={100}
    >
      <div
        className={`h-full rounded-full ${color}`}
        style={{ width: `${safeValue}%` }}
      />
    </div>
  );
}

function WorkforceRing({ name, count, percentage, color }) {
  return (
    <div className="flex min-w-0 flex-col items-center text-center">
      <div
        className="flex h-14 w-14 items-center justify-center rounded-full"
        style={{
          background: `conic-gradient(${color} ${percentage}%, #f1f5f9 ${percentage}% 100%)`,
        }}
      >
        <div className="flex h-11 w-11 items-center justify-center rounded-full bg-white text-sm font-bold text-slate-800">
          {count}
        </div>
      </div>
      <p className="mt-3 text-xs font-semibold text-slate-800">{name}</p>
      <p className="mt-1 text-[10px] text-slate-400">
        {percentage}% of workforce
      </p>
      <span
        className="mt-2 h-2 w-2 rounded-full"
        style={{ backgroundColor: color }}
      />
    </div>
  );
}

export default function AnalyticsPage() {
  const [selectedPeriod, setSelectedPeriod] = useState("30 Days");
  const [startDate, setStartDate] = useState("");
  const [endDate, setEndDate] = useState("");
  const [professionFilter, setProfessionFilter] = useState("All Professions");
  const [projectFilter, setProjectFilter] = useState("All Projects");
  const [sortBy, setSortBy] = useState("jobs");
  const [sortDirection, setSortDirection] = useState("desc");

  const chartData = periodData[selectedPeriod] ?? periodData["30 Days"];

  const totalWorkers = professions.reduce(
    (total, profession) => total + profession.count,
    0
  );

  const filteredWorkers = useMemo(() => {
    const result = workers.filter((worker) => {
      const matchesProfession =
        professionFilter === "All Professions" ||
        worker.profession === professionFilter;

      const matchesProject =
        projectFilter === "All Projects" ||
        worker.project === projectFilter;

      return matchesProfession && matchesProject;
    });

    result.sort((a, b) => {
      const comparison = b[sortBy] - a[sortBy];
      return sortDirection === "desc" ? comparison : -comparison;
    });

    return result;
  }, [professionFilter, projectFilter, sortBy, sortDirection]);

  function handleSort(field) {
    if (sortBy === field) {
      setSortDirection((previous) =>
        previous === "desc" ? "asc" : "desc"
      );
    } else {
      setSortBy(field);
      setSortDirection("desc");
    }
  }

  function handlePeriodChange(period) {
    setSelectedPeriod(period);
  }

  const dateRangeLabel =
    selectedPeriod === "Custom" && startDate && endDate
      ? `${startDate} – ${endDate}`
      : selectedPeriod;

  return (
    <div className="mx-auto max-w-[1500px] space-y-5">
      {/* Page header */}
      <header className="flex flex-col justify-between gap-4 lg:flex-row lg:items-center">
        <div>
          <h1 className="text-2xl font-bold text-slate-900">Analytics</h1>
          <p className="mt-1 text-sm text-slate-500">
            Overview of your performance metrics.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-1 rounded-xl bg-slate-100 p-1">
          {periods.map((period) => (
            <button
              key={period}
              type="button"
              onClick={() => handlePeriodChange(period)}
              aria-pressed={selectedPeriod === period}
              className={`rounded-lg px-3 py-2 text-xs font-medium transition ${
                selectedPeriod === period
                  ? "bg-white text-slate-900 shadow-sm"
                  : "text-slate-500 hover:text-slate-900"
              }`}
            >
              {period}
            </button>
          ))}
        </div>
      </header>

      {selectedPeriod === "Custom" && (
        <section className="flex flex-wrap items-end gap-3 rounded-xl border border-slate-200 bg-white p-4">
          <label className="flex flex-col gap-1 text-xs font-medium text-slate-600">
            Start date
            <input
              type="date"
              value={startDate}
              max={endDate || undefined}
              onChange={(event) => setStartDate(event.target.value)}
              className="rounded-lg border border-slate-200 px-3 py-2 text-sm"
            />
          </label>
          <label className="flex flex-col gap-1 text-xs font-medium text-slate-600">
            End date
            <input
              type="date"
              value={endDate}
              min={startDate || undefined}
              onChange={(event) => setEndDate(event.target.value)}
              className="rounded-lg border border-slate-200 px-3 py-2 text-sm"
            />
          </label>
          <p className="pb-2 text-xs text-slate-400">
            Choose a date range for your report.
          </p>
        </section>
      )}

      {/* KPI cards */}
      <div className="grid grid-cols-2 gap-3 sm:grid-cols-3 xl:grid-cols-6">
        <MetricCard
          title="Active Projects"
          value="12"
          change="+2"
          icon={FolderKanban}
          color="bg-blue-50 text-blue-600"
        />
        <MetricCard
          title="Active Workers"
          value="48"
          change="+5"
          icon={Users}
          color="bg-teal-50 text-teal-600"
        />
        <MetricCard
          title="Completed Jobs"
          value="326"
          change="+34"
          icon={CircleCheck}
          color="bg-emerald-50 text-emerald-600"
        />
        <MetricCard
          title="Total Spending"
          value="245.8k DH"
          change="+18%"
          icon={Wallet}
          color="bg-amber-50 text-amber-600"
        />
        <MetricCard
          title="Completion Rate"
          value="94%"
          change="+2%"
          icon={TrendingUp}
          color="bg-purple-50 text-purple-600"
        />
        <MetricCard
          title="Avg Worker Rating"
          value="4.7 ★"
          change="+0.2"
          icon={Star}
          color="bg-indigo-50 text-indigo-600"
          note="Across all workers"
        />
      </div>

      {/* Spending and jobs charts */}
      <div className="grid grid-cols-1 gap-4 xl:grid-cols-2">
        <SectionCard title="Spending Over Time" subtitle={`DH · ${dateRangeLabel}`}>
          <div className="h-52 w-full">
            <ResponsiveContainer width="100%" height="100%">
              <AreaChart
                data={chartData.spending}
                margin={{ top: 5, right: 8, left: 0, bottom: 0 }}
              >
                <defs>
                  <linearGradient id="spendingFill" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="0%" stopColor="#6366f1" stopOpacity={0.18} />
                    <stop offset="95%" stopColor="#6366f1" stopOpacity={0} />
                  </linearGradient>
                </defs>
                <CartesianGrid
                  stroke="#eef2f7"
                  strokeDasharray="3 3"
                  vertical={false}
                />
                <XAxis
                  dataKey="label"
                  tick={{ fontSize: 10, fill: "#94a3b8" }}
                  axisLine={false}
                  tickLine={false}
                />
                <YAxis
                  width={42}
                  tick={{ fontSize: 10, fill: "#94a3b8" }}
                  axisLine={false}
                  tickLine={false}
                  tickFormatter={(value) => `${value / 1000}k`}
                />
                <Tooltip
                  formatter={(value) => [money(value), "Spending"]}
                  contentStyle={{
                    borderRadius: 10,
                    border: "1px solid #e2e8f0",
                    fontSize: 12,
                  }}
                />
                <Area
                  type="monotone"
                  dataKey="value"
                  stroke="#6366f1"
                  strokeWidth={2}
                  fill="url(#spendingFill)"
                  activeDot={{ r: 4 }}
                />
              </AreaChart>
            </ResponsiveContainer>
          </div>
        </SectionCard>

        <SectionCard title="Jobs Completed Over Time" subtitle={dateRangeLabel}>
          <div className="h-52 w-full">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart
                data={chartData.jobs}
                margin={{ top: 5, right: 4, left: 0, bottom: 0 }}
                barGap={3}
              >
                <CartesianGrid
                  stroke="#eef2f7"
                  strokeDasharray="3 3"
                  vertical={false}
                />
                <XAxis
                  dataKey="label"
                  tick={{ fontSize: 10, fill: "#94a3b8" }}
                  axisLine={false}
                  tickLine={false}
                />
                <YAxis
                  width={30}
                  tick={{ fontSize: 10, fill: "#94a3b8" }}
                  axisLine={false}
                  tickLine={false}
                />
                <Tooltip
                  contentStyle={{
                    borderRadius: 10,
                    border: "1px solid #e2e8f0",
                    fontSize: 12,
                  }}
                />
                <Bar
                  dataKey="completed"
                  name="Completed"
                  fill="#0f766e"
                  radius={[3, 3, 0, 0]}
                />
                <Bar
                  dataKey="pending"
                  name="Pending"
                  fill="#fda4af"
                  radius={[3, 3, 0, 0]}
                />
              </BarChart>
            </ResponsiveContainer>
          </div>
          <div className="mt-2 flex justify-center gap-4 text-[11px] text-slate-500">
            <span className="flex items-center gap-1.5">
              <span className="h-2 w-2 rounded-sm bg-teal-700" />
              Completed
            </span>
            <span className="flex items-center gap-1.5">
              <span className="h-2 w-2 rounded-sm bg-rose-300" />
              Pending
            </span>
          </div>
        </SectionCard>
      </div>

      {/* Project progress and worker performance */}
      <div className="grid grid-cols-1 gap-4 xl:grid-cols-[1.7fr_1fr]">
        <SectionCard title="Project Progress">
          <div className="space-y-5">
            {initialProjects.map((project) => {
              const color =
                project.completion >= project.target
                  ? "bg-emerald-500"
                  : project.completion >= project.target * 0.7
                    ? "bg-teal-600"
                    : "bg-amber-500";

              return (
                <div key={project.name}>
                  <div className="mb-2 flex flex-wrap items-center justify-between gap-2 text-xs">
                    <span className="font-semibold text-slate-800">
                      {project.name}
                    </span>
                    <span className="text-slate-400">
                      Budget: {money(project.budget)}
                      <strong className="ml-3 text-slate-900">
                        {project.completion}%
                      </strong>
                    </span>
                  </div>

                  <ProgressBar value={project.completion} color={color} />

                  <div className="mt-1 flex justify-between text-[9px] text-slate-400">
                    <span>0%</span>
                    <span>Target: {project.target}%</span>
                    <span>100%</span>
                  </div>
                </div>
              );
            })}
          </div>
        </SectionCard>

        <SectionCard
          title="Worker Performance"
          subtitle="Average scores across all workers"
        >
          <div className="h-44 w-full">
            <ResponsiveContainer width="100%" height="100%">
              <RadarChart
                data={performance}
                outerRadius="70%"
                margin={{ top: 5, right: 12, bottom: 5, left: 12 }}
              >
                <PolarGrid stroke="#e2e8f0" />
                <PolarAngleAxis
                  dataKey="metric"
                  tick={{ fontSize: 9, fill: "#94a3b8" }}
                />
                <Radar
                  dataKey="value"
                  stroke="#0f766e"
                  fill="#0d9488"
                  fillOpacity={0.16}
                  strokeWidth={2}
                />
                <Tooltip />
              </RadarChart>
            </ResponsiveContainer>
          </div>

          <div className="mt-2 space-y-3">
            {performance.map((item) => (
              <div
                key={item.metric}
                className="grid grid-cols-[78px_1fr_34px] items-center gap-2"
              >
                <span className="text-[11px] text-slate-500">
                  {item.metric}
                </span>
                <ProgressBar value={item.value} color="bg-teal-500" />
                <span className="text-right text-[11px] font-semibold text-slate-800">
                  {item.value}%
                </span>
              </div>
            ))}
          </div>
        </SectionCard>
      </div>

      {/* Workforce overview */}
      <SectionCard title="Workforce Overview">
        <div className="grid grid-cols-2 gap-6 py-2 sm:grid-cols-3 lg:grid-cols-5">
          {professions.map((profession) => (
            <WorkforceRing
              key={profession.name}
              name={profession.name}
              count={profession.count}
              percentage={Math.round(
                (profession.count / totalWorkers) * 100
              )}
              color={profession.color}
            />
          ))}
        </div>
        <p className="mt-3 text-center text-xs text-slate-400">
          {totalWorkers} workers across {professions.length} professions
        </p>
      </SectionCard>

      {/* Worker performance table */}
      <SectionCard title="Worker Performance Table">
        <div className="mb-4 flex flex-col gap-2 sm:flex-row sm:items-center sm:justify-between">
          <p className="text-xs text-slate-400">
            {filteredWorkers.length} workers
          </p>
          <div className="flex flex-wrap gap-2">
            <select
              aria-label="Filter by profession"
              value={professionFilter}
              onChange={(event) => setProfessionFilter(event.target.value)}
              className="rounded-lg border border-slate-200 bg-white px-3 py-2 text-xs text-slate-600 outline-none focus:border-teal-500"
            >
              <option>All Professions</option>
              <option>Electrician</option>
              <option>Carpenter</option>
              <option>Painter</option>
              <option>Mason</option>
              <option>Plumber</option>
              <option>AC Tech</option>
            </select>

            <select
              aria-label="Filter by project"
              value={projectFilter}
              onChange={(event) => setProjectFilter(event.target.value)}
              className="max-w-full rounded-lg border border-slate-200 bg-white px-3 py-2 text-xs text-slate-600 outline-none focus:border-teal-500"
            >
              <option>All Projects</option>
              {initialProjects.map((project) => (
                <option key={project.name}>{project.name}</option>
              ))}
            </select>
          </div>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full min-w-[760px] border-collapse text-left">
            <thead>
              <tr className="border-y border-slate-100 bg-slate-50/70 text-[10px] text-slate-400">
                <th className="px-3 py-3 font-medium">Worker</th>
                {[
                  ["jobs", "Jobs"],
                  ["completion", "Completion"],
                  ["rating", "Rating"],
                  ["reliability", "Reliability"],
                  ["paid", "Total Paid"],
                ].map(([field, label]) => (
                  <th key={field} className="px-3 py-3 font-medium">
                    <button
                      type="button"
                      onClick={() => handleSort(field)}
                      className="inline-flex items-center gap-1 hover:text-slate-800"
                    >
                      {label}
                      <span>
                        {sortBy === field
                          ? sortDirection === "desc"
                            ? "↓"
                            : "↑"
                          : "↕"}
                      </span>
                    </button>
                  </th>
                ))}
              </tr>
            </thead>

            <tbody>
              {filteredWorkers.map((worker, index) => (
                <tr
                  key={worker.id}
                  className="border-b border-slate-100 text-xs last:border-0 hover:bg-slate-50/70"
                >
                  <td className="px-3 py-4">
                    <div className="flex items-center gap-3">
                      <span className="text-[10px] text-slate-300">
                        {index + 1}
                      </span>
                      <div>
                        <p className="font-semibold text-slate-800">
                          {worker.name}
                        </p>
                        <p className="mt-1 text-[10px] text-teal-700">
                          {worker.profession}
                        </p>
                      </div>
                    </div>
                  </td>
                  <td className="px-3 py-4 font-semibold text-slate-800">
                    {worker.jobs}
                  </td>
                  <td className="px-3 py-4">
                    <div className="flex items-center gap-2">
                      <div className="h-1.5 w-14 overflow-hidden rounded-full bg-slate-100">
                        <div
                          className="h-full rounded-full bg-emerald-500"
                          style={{ width: `${worker.completion}%` }}
                        />
                      </div>
                      <span className="font-semibold text-emerald-600">
                        {worker.completion}%
                      </span>
                    </div>
                  </td>
                  <td className="px-3 py-4 font-semibold text-slate-800">
                    <span className="text-amber-500">★</span> {worker.rating}
                  </td>
                  <td className="px-3 py-4 font-semibold text-teal-700">
                    {worker.reliability}%
                  </td>
                  <td className="px-3 py-4 font-semibold text-slate-800">
                    {money(worker.paid)}
                  </td>
                </tr>
              ))}

              {filteredWorkers.length === 0 && (
                <tr>
                  <td
                    colSpan={6}
                    className="px-3 py-10 text-center text-sm text-slate-400"
                  >
                    No workers match these filters.
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      </SectionCard>

      <p className="flex items-center justify-center gap-2 pb-2 text-center text-[10px] text-slate-400">
        <CalendarDays size={12} />
        Analytics preview · Demonstration data, not live company records
      </p>
    </div>
  );
}
