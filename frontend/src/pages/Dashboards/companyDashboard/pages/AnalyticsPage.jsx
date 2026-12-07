import CompanyPageHeader from "../componentsDashboard/CompanyPageHeader";
import { useEffect, useMemo, useState } from "react";
import { FolderKanban, Users, CircleCheck, Wallet, TrendingUp, Star, AlertCircle, ArrowUpDown } from "lucide-react";
import {
  ResponsiveContainer, AreaChart, Area, BarChart, Bar, XAxis, YAxis,
  CartesianGrid, Tooltip, Legend,
} from "recharts";
import { getCompanyAnalytics } from "../services/companyService";
import { budgetSpentPercentage } from "../projectBudget";
import BudgetBalance from "../componentsDashboard/BudgetBalance";

const periodDays = { "7 Days": 7, "30 Days": 30, "3 Months": 90, "1 Year": 365 };
const periods = [...Object.keys(periodDays), "Custom"];
const dayMs = 86_400_000;
const todayInMorocco = () => new Intl.DateTimeFormat("sv-SE", { timeZone: "Africa/Casablanca" }).format(new Date());
const percentage = (value) => value == null ? "—" : `${Number(value).toFixed(0)}%`;
const professionColors = ["#64748b", "#f59e0b", "#3b82f6", "#8b5cf6", "#ec4899", "#06b6d4", "#84cc16", "#14b8a6"];
const toNumber = (value) => { const n = Number(value); return Number.isFinite(n) ? n : 0; };
const money = (value) => `${toNumber(value).toLocaleString("en-US")} MAD`;

function SectionCard({ title, subtitle, children, className = "" }) {
  return <section className={`min-w-0 rounded-xl border border-slate-200 bg-white ${className}`}>
    <div className="px-5 pt-5"><h2 className="text-sm font-bold text-slate-900">{title}</h2>{subtitle && <p className="mt-1 text-xs text-slate-400">{subtitle}</p>}</div>
    <div className="p-5 pt-4">{children}</div>
  </section>;
}

function MetricCard({ title, value, icon: Icon, color, note }) {
  return <article className="min-w-0 rounded-xl border border-slate-200 bg-white p-4">
    <span className={`inline-flex rounded-lg p-2 ${color}`}><Icon size={17} /></span>
    <p className="mt-3 truncate text-xl font-bold text-slate-900">{value}</p>
    <p className="mt-1 text-xs text-slate-400">{title}</p>{note && <p className="mt-1 text-[10px] text-slate-400">{note}</p>}
  </article>;
}

function LoadingSkeleton() {
  return <div className="animate-pulse rounded-xl border border-slate-200 bg-white p-5"><div className="mb-4 h-4 w-1/3 rounded bg-slate-200" /><div className="h-48 rounded bg-slate-100" /></div>;
}

function ErrorState({ message, onRetry }) {
  return <div className="flex flex-col items-center justify-center rounded-xl border border-slate-200 bg-white px-4 py-14 text-center">
    <AlertCircle className="mb-3 text-red-400" size={38} /><p className="mb-4 text-sm text-slate-600">{message}</p>
    <button onClick={onRetry} className="rounded-lg bg-violet-600 px-4 py-2 text-sm font-medium text-white hover:bg-violet-700">Try Again</button>
  </div>;
}

function ProjectProgress({ project }) {
  const spendingPercentage = budgetSpentPercentage(project);
  return (
    <div className="space-y-2">
      <div className="flex flex-wrap items-center justify-between gap-2 text-xs">
        <span className="font-semibold text-slate-700">{project.name}</span>
        <span className="text-slate-500">Budget {money(project.budget)} <b className="ml-2 text-violet-700">{spendingPercentage == null ? "No budget set" : `${spendingPercentage}% spent`}</b></span>
      </div>
      <div className="h-2.5 overflow-hidden rounded-full bg-slate-100">
        <div className={`h-full rounded-full ${project.remainingBudget < 0 ? "bg-red-600" : "bg-violet-600"}`} style={{ width: `${Math.min(spendingPercentage ?? 0, 100)}%` }} />
      </div>
      <BudgetBalance value={project.remainingBudget} />
    </div>
  );
}

function WorkforceRing({ name, count, percentage, color }) {
  const pct = Math.min(100, Math.max(0, toNumber(percentage)));
  return <div className="flex min-w-0 flex-col items-center text-center">
    <div className="flex h-16 w-16 items-center justify-center rounded-full" style={{ background: `conic-gradient(${color} ${pct}%, #f1f5f9 ${pct}% 100%)` }}>
      <div className="flex h-12 w-12 items-center justify-center rounded-full bg-white text-sm font-bold text-slate-800">{count}</div>
    </div>
    <p className="mt-3 max-w-full truncate text-xs font-semibold text-slate-700">{name}</p><p className="mt-1 text-[10px] text-slate-400">{pct}% of workforce</p>
    <span className="mt-2 h-2 w-2 rounded-full" style={{ backgroundColor: color }} />
  </div>;
}

export default function AnalyticsPage() {
  const [selectedPeriod, setSelectedPeriod] = useState("30 Days");
  const [startDate, setStartDate] = useState("");
  const [endDate, setEndDate] = useState("");
  const [professionFilter, setProfessionFilter] = useState("All Professions");
  const [projectFilter, setProjectFilter] = useState("All Projects");
  const [sortBy, setSortBy] = useState("jobs");
  const [sortDirection, setSortDirection] = useState("desc");
  const [result, setResult] = useState(null);
  const [refreshKey, setRefreshKey] = useState(0);
  const [today] = useState(todayInMorocco);
  const custom = selectedPeriod === "Custom";
  const from = custom ? startDate : new Date(Date.parse(today) - (periodDays[selectedPeriod] - 1) * dayMs).toISOString().slice(0, 10);
  const to = custom ? endDate : today;
  const dateSpan = (Date.parse(to) - Date.parse(from)) / dayMs;
  const validRange = !!from && !!to && dateSpan >= 0 && dateSpan < 366;
  const requestKey = `${from}:${to}:${refreshKey}`;
  const currentResult = result?.key === requestKey ? result : null;
  const analytics = currentResult?.data;

  useEffect(() => {
    if (!validRange) return;
    let active = true;
    getCompanyAnalytics(from, to)
      .then((data) => { if (active) setResult({ key: requestKey, data }); })
      .catch((error) => { if (active) setResult({ key: requestKey, error: error.message || "Failed to load analytics data." }); });
    return () => { active = false; };
  }, [from, to, requestKey, validRange]);

  const availableProfessions = [...new Set((analytics?.topWorkers ?? []).map((worker) => worker.profession))];
  const availableProjects = [...new Set((analytics?.topWorkers ?? []).flatMap((worker) => worker.projects ?? []))].sort();
  const filteredTopWorkers = useMemo(() => {
    const workers = (analytics?.topWorkers ?? []).filter((worker) =>
      (professionFilter === "All Professions" || worker.profession === professionFilter) &&
      (projectFilter === "All Projects" || worker.projects?.includes(projectFilter)));
    workers.sort((a, b) => {
      const first = a[sortBy];
      const second = b[sortBy];
      if (first == null) return second == null ? 0 : 1;
      if (second == null) return -1;
      return sortDirection === "desc" ? second - first : first - second;
    });
    return workers;
  }, [analytics?.topWorkers, professionFilter, projectFilter, sortBy, sortDirection]);

  const monthlySpending = analytics?.spendingByPeriod ?? [];
  const jobsByPeriod = analytics?.jobsByPeriod ?? [];
  const projectPerformance = analytics?.projectPerformance ?? [];
  const professionDistribution = analytics?.professionDistribution ?? [];
  const performanceMetrics = analytics?.performanceMetrics ?? [];
  const totalWorkers = professionDistribution.reduce((sum, item) => sum + item.count, 0);
  const dateRangeLabel = custom ? `${from} – ${to}` : selectedPeriod;

  return <div className="w-full min-w-0 space-y-5 pb-20">
    <CompanyPageHeader title="Analytics" subtitle="Overview of your performance metrics." icon={TrendingUp}>
      <div className="flex flex-wrap items-center gap-1 rounded-xl bg-slate-100 p-1">{periods.map(period => <button key={period} type="button" onClick={() => {
        if (period !== selectedPeriod) setRefreshKey((value) => value + 1);
        setSelectedPeriod(period);
        setProfessionFilter("All Professions");
        setProjectFilter("All Projects");
      }} aria-pressed={selectedPeriod === period} className={`rounded-lg px-3 py-2 text-xs font-medium transition ${selectedPeriod === period ? "bg-white text-slate-900 shadow-sm" : "text-slate-500 hover:text-slate-900"}`}>{period}</button>)}</div>
    </CompanyPageHeader>

    {selectedPeriod === "Custom" && <section className="flex flex-wrap items-end gap-3 rounded-xl border border-slate-200 bg-white p-4">
      <label className="flex flex-col gap-1 text-xs font-medium text-slate-600">Start date<input type="date" value={startDate} max={endDate || undefined} onChange={e => { setStartDate(e.target.value); setRefreshKey((value) => value + 1); }} className="rounded-lg border border-slate-200 px-3 py-2 text-sm" /></label>
      <label className="flex flex-col gap-1 text-xs font-medium text-slate-600">End date<input type="date" value={endDate} min={startDate || undefined} onChange={e => { setEndDate(e.target.value); setRefreshKey((value) => value + 1); }} className="rounded-lg border border-slate-200 px-3 py-2 text-sm" /></label>
      {!validRange && <p className="pb-2 text-xs text-slate-500">Choose a start and end date within a 366-day range.</p>}
    </section>}

    {validRange && !currentResult && (
      <div role="status" aria-label="Loading analytics" className="grid grid-cols-1 gap-4 xl:grid-cols-2"><LoadingSkeleton /><LoadingSkeleton /></div>
    )}
    {currentResult?.error && <ErrorState message={currentResult.error} onRetry={() => setRefreshKey((value) => value + 1)} />}

    {analytics && <>
    <div className="grid grid-cols-2 gap-3 sm:grid-cols-3 xl:grid-cols-5">
      <MetricCard title="Active Projects" value={analytics?.activeProjects ?? 0} icon={FolderKanban} color="bg-blue-50 text-blue-600" note="Current total" />
      <MetricCard title="Booked Workers" value={analytics?.activeWorkers ?? 0} icon={Users} color="bg-teal-50 text-teal-600" />
      <MetricCard title="Completed Jobs" value={analytics?.completedJobs ?? 0} icon={CircleCheck} color="bg-emerald-50 text-emerald-600" />
      <MetricCard title="Total Spending" value={money(analytics?.totalSpending)} icon={Wallet} color="bg-amber-50 text-amber-600" />
      <MetricCard title="Completion Rate" value={percentage(analytics.completionRate ?? 0)} icon={TrendingUp} color="bg-purple-50 text-purple-600" note={analytics.completionRate == null ? "No bookings in this period" : "Completed share of bookings"} />
    </div>

    <div className="grid grid-cols-1 gap-4 xl:grid-cols-2">
      <SectionCard title="Spending Over Time" subtitle={`MAD · ${dateRangeLabel}`}>
        {monthlySpending.length ? <div className="h-56 w-full"><ResponsiveContainer width="100%" height="100%">
          <AreaChart data={monthlySpending} margin={{ top: 8, right: 10, left: 0, bottom: 0 }}>
            <defs><linearGradient id="analyticsSpendingFill" x1="0" y1="0" x2="0" y2="1"><stop offset="0%" stopColor="#6366f1" stopOpacity={0.2} /><stop offset="95%" stopColor="#6366f1" stopOpacity={0} /></linearGradient></defs>
            <CartesianGrid stroke="#eef2f7" strokeDasharray="3 3" vertical={false} />
            <XAxis dataKey="label" tick={{ fontSize: 10, fill: "#94a3b8" }} axisLine={false} tickLine={false} />
            <YAxis width={42} tick={{ fontSize: 10, fill: "#94a3b8" }} axisLine={false} tickLine={false} tickFormatter={v => `${v / 1000}k`} />
            <Tooltip formatter={v => [`${toNumber(v).toLocaleString("en-US")} MAD`, "Spending"]} contentStyle={{ border: "1px solid #e2e8f0", borderRadius: 8 }} />
            <Area type="monotone" dataKey="amount" stroke="#6366f1" strokeWidth={2} fill="url(#analyticsSpendingFill)" />
          </AreaChart>
        </ResponsiveContainer></div> : <p className="py-20 text-center text-sm text-slate-400">No spending data available</p>}
      </SectionCard>

      <SectionCard title="Booking Status" subtitle={`By completion or scheduled date · ${dateRangeLabel}`}>
        {jobsByPeriod.length ? <div className="h-56 w-full"><ResponsiveContainer width="100%" height="100%">
          <BarChart data={jobsByPeriod} margin={{ top: 8, right: 10, left: 0, bottom: 0 }}>
            <CartesianGrid stroke="#eef2f7" strokeDasharray="3 3" vertical={false} />
            <XAxis dataKey="label" tick={{ fontSize: 10, fill: "#94a3b8" }} axisLine={false} tickLine={false} />
            <YAxis width={34} tick={{ fontSize: 10, fill: "#94a3b8" }} axisLine={false} tickLine={false} />
            <Tooltip contentStyle={{ border: "1px solid #e2e8f0", borderRadius: 8 }} />
            <Legend />
            <Bar dataKey="completed" stackId="bookings" fill="#0f766e" name="Completed" />
            <Bar dataKey="pending" stackId="bookings" fill="#b45309" name="Pending" />
            <Bar dataKey="inProgress" stackId="bookings" fill="#6d28d9" name="In progress" />
            <Bar dataKey="cancelled" stackId="bookings" fill="#be123c" name="Cancelled" />
            {jobsByPeriod.some((period) => period.other > 0) && <Bar dataKey="other" stackId="bookings" fill="#64748b" name="Other" />}
          </BarChart>
        </ResponsiveContainer></div> : <p className="py-20 text-center text-sm text-slate-400">No job data available</p>}
      </SectionCard>
    </div>

    <div className="grid grid-cols-1 gap-4 xl:grid-cols-3">
      <SectionCard title="Project Progress" subtitle="Budget spent per project" className="xl:col-span-2">
        {projectPerformance.length ? <div className="space-y-6">{projectPerformance.map((project, i) => <ProjectProgress key={project.id ?? project.name ?? i} project={project} />)}</div> : <p className="py-12 text-center text-sm text-slate-400">No project data available</p>}
      </SectionCard>
      <SectionCard title="Worker Performance" subtitle="From booking outcomes and worker ratings">
        {performanceMetrics.length ? (
          <div className="space-y-4">
            {performanceMetrics.map((metric) => (
              <div key={metric.metric} className="space-y-1.5">
                <div className="flex justify-between gap-2 text-sm">
                  <span className="text-slate-600">{metric.metric}</span>
                  <span className="font-semibold text-slate-900">{percentage(metric.value)}</span>
                </div>
                <div className="h-2 overflow-hidden rounded-full bg-slate-100">
                  <div className="h-full rounded-full bg-violet-600" style={{ width: `${metric.value}%` }} />
                </div>
              </div>
            ))}
          </div>
        ) : <p className="py-12 text-center text-sm text-slate-500">No performance data yet.</p>}
      </SectionCard>
    </div>

    <SectionCard title="Workforce Overview" subtitle={`${totalWorkers} total workers`}>
      {professionDistribution.length ? <div className="grid grid-cols-2 gap-6 sm:grid-cols-3 lg:grid-cols-5">
        {professionDistribution.map((profession, i) => {
          const count = toNumber(profession.count);
          const pct = totalWorkers ? Math.round(count / totalWorkers * 100) : 0;
          const color = profession.color || professionColors[i % professionColors.length];
          return <WorkforceRing key={profession.name || i} name={profession.name || "Other"} count={count} percentage={pct} color={color} />;
        })}
      </div> : <p className="py-10 text-center text-sm text-slate-400">No workforce data available</p>}
    </SectionCard>

    <SectionCard title="Worker Performance Table" subtitle="Workers with bookings in this date range">
      <div className="mb-4 flex flex-wrap items-center justify-end gap-2">
        <select value={professionFilter} onChange={e => setProfessionFilter(e.target.value)} className="rounded-lg border border-slate-200 bg-white px-3 py-2 text-xs text-slate-600 outline-none focus:border-teal-500"><option value="All Professions">All Professions</option>{availableProfessions.map(p => <option key={p} value={p}>{p}</option>)}</select>
        <select value={projectFilter} onChange={e => setProjectFilter(e.target.value)} className="rounded-lg border border-slate-200 bg-white px-3 py-2 text-xs text-slate-600 outline-none focus:border-teal-500"><option value="All Projects">All Projects</option>{availableProjects.map(p => <option key={p} value={p}>{p}</option>)}</select>
        <select value={sortBy} onChange={e => setSortBy(e.target.value)} className="rounded-lg border border-slate-200 bg-white px-3 py-2 text-xs text-slate-600 outline-none focus:border-teal-500"><option value="jobs">Jobs</option><option value="completion">Completion</option><option value="rating">Rating</option><option value="bookedAmount">Booked amount</option></select>
        <button type="button" onClick={() => setSortDirection(d => d === "desc" ? "asc" : "desc")} className="rounded-lg border border-slate-200 bg-white p-2 text-slate-500 hover:bg-slate-50" title={sortDirection === "desc" ? "Highest first" : "Lowest first"} aria-label="Toggle sort direction"><ArrowUpDown size={15} /></button>
      </div>
      <div className="overflow-x-auto"><table className="w-full min-w-[850px] text-left text-xs">
        <thead><tr className="border-y border-slate-100 text-[10px] font-semibold uppercase tracking-wide text-slate-400"><th className="px-3 py-3">Worker</th><th className="px-3 py-3">Jobs</th><th className="px-3 py-3">Completion</th><th className="px-3 py-3">Rating</th><th className="px-3 py-3 text-right">Booked amount</th><th className="px-3 py-3">Projects</th></tr></thead>
        <tbody className="divide-y divide-slate-100">
          {filteredTopWorkers.length ? filteredTopWorkers.map((worker, i) => <tr key={worker.id ?? `${worker.name}-${i}`} className="hover:bg-slate-50/80">
            <td className="px-3 py-4"><div className="font-semibold text-slate-800">{worker.name || "Unknown worker"}</div><div className="mt-0.5 text-[10px] text-teal-700">{worker.profession || "Worker"}</div></td>
            <td className="px-3 py-4 font-semibold text-slate-700">{toNumber(worker.jobs)}</td>
            <td className="px-3 py-4 font-semibold text-slate-700">{percentage(worker.completion)}</td>
            <td className="px-3 py-4">
              {worker.rating == null ? "—" : <span className="inline-flex items-center gap-1 font-semibold text-amber-700"><Star size={12} fill="currentColor" />{worker.rating.toFixed(1)}</span>}
            </td>
            <td className="px-3 py-4 text-right font-semibold text-slate-700">{money(worker.bookedAmount)}</td>
            <td className="px-3 py-4 text-slate-500">{worker.projects?.join(", ") || "—"}</td>
          </tr>) : <tr><td colSpan={6} className="px-3 py-12 text-center text-slate-400">{analytics.topWorkers.length ? "No workers match these filters." : "No workers booked in this date range."}</td></tr>}
        </tbody>
      </table></div>
    </SectionCard>
    </>}
  </div>;
}
