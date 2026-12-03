import { useEffect, useMemo, useState } from "react";
import { FolderKanban, Users, CircleCheck, Wallet, TrendingUp, Star, AlertCircle, ArrowUpDown } from "lucide-react";
import {
  ResponsiveContainer, AreaChart, Area, BarChart, Bar, XAxis, YAxis,
  CartesianGrid, Tooltip, RadarChart, Radar, PolarGrid, PolarAngleAxis,
  PolarRadiusAxis, Cell,
} from "recharts";
import { getCompanyAnalytics } from "../services/companyService";

const periods = ["7 Days", "30 Days", "3 Months", "1 Year", "Custom"];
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
  const completion = Math.min(100, Math.max(0, toNumber(project.completion)));
  const target = Math.min(100, Math.max(0, toNumber(project.target)));
  const onTarget = completion >= target;
  return <div className="space-y-2">
    <div className="flex items-center justify-between gap-3 text-xs"><span className="truncate font-semibold text-slate-700">{project.name || "Unnamed project"}</span>
      <span className="shrink-0 text-slate-400">Budget: {money(project.budget)} <b className={`ml-2 ${onTarget ? "text-emerald-600" : "text-amber-600"}`}>{completion.toFixed(0)}%</b></span></div>
    <div className="relative pt-0.5"><div className="h-2.5 overflow-hidden rounded-full bg-slate-100"><div className={`h-full rounded-full ${onTarget ? "bg-emerald-500" : "bg-teal-600"}`} style={{ width: `${completion}%` }} /></div>
      <span className="absolute -top-0.5 h-3.5 w-0.5 bg-slate-500" style={{ left: `${target}%` }} title={`Target ${target}%`} /></div>
    <div className="flex justify-between text-[10px] text-slate-400"><span>0%</span><span>Target: {target}%</span><span>100%</span></div>
  </div>;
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
  const [analytics, setAnalytics] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [refreshKey, setRefreshKey] = useState(0);

  // Existing endpoint and response fields are intentionally unchanged.
  useEffect(() => {
    let cancelled = false;
    const fetchAnalytics = async () => {
      setLoading(true); setError("");
      try {
        const data = await getCompanyAnalytics();
        if (!cancelled) setAnalytics(data && typeof data === "object" ? data : {});
      } catch (err) {
        if (!cancelled) setError(err?.message || "Failed to load analytics data.");
      } finally { if (!cancelled) setLoading(false); }
    };
    fetchAnalytics();
    return () => { cancelled = true; };
  }, [refreshKey]);

  const availableProfessions = useMemo(() => [...new Set((Array.isArray(analytics?.topWorkers) ? analytics.topWorkers : []).map(w => w.profession).filter(Boolean))], [analytics?.topWorkers]);
  const availableProjects = useMemo(() => [...new Set((Array.isArray(analytics?.topWorkers) ? analytics.topWorkers : []).map(w => w.project).filter(Boolean))], [analytics?.topWorkers]);
  const filteredTopWorkers = useMemo(() => {
    const result = (Array.isArray(analytics?.topWorkers) ? analytics.topWorkers : []).filter(worker =>
      (professionFilter === "All Professions" || worker.profession === professionFilter) &&
      (projectFilter === "All Projects" || worker.project === projectFilter));
    result.sort((a, b) => {
      const diff = toNumber(b?.[sortBy]) - toNumber(a?.[sortBy]);
      return sortDirection === "desc" ? diff : -diff;
    });
    return result;
  }, [analytics?.topWorkers, professionFilter, projectFilter, sortBy, sortDirection]);

  const monthlySpending = Array.isArray(analytics?.monthlySpending) ? analytics.monthlySpending : [];
  const jobsByPeriod = Array.isArray(analytics?.jobsByPeriod) ? analytics.jobsByPeriod : [];
  const projectPerformance = Array.isArray(analytics?.projectPerformance) ? analytics.projectPerformance : [];
  const professionDistribution = Array.isArray(analytics?.professionDistribution) ? analytics.professionDistribution : [];
  const performanceMetrics = Array.isArray(analytics?.performanceMetrics) ? analytics.performanceMetrics : [];
  const totalWorkers = professionDistribution.reduce((sum, item) => sum + toNumber(item?.count), 0);
  const dateRangeLabel = selectedPeriod === "Custom" && startDate && endDate ? `${startDate} – ${endDate}` : selectedPeriod;

  if (loading) return <div className="w-full min-w-0 space-y-5 pb-20">
    <div><h1 className="text-xl sm:text-2xl font-bold text-slate-900">Analytics</h1><p className="mt-1 text-sm text-slate-500">Overview of your performance metrics.</p></div>
    <div className="grid grid-cols-2 gap-3 sm:grid-cols-3 xl:grid-cols-6">{Array.from({ length: 6 }, (_, i) => <div key={i} className="h-28 animate-pulse rounded-xl border border-slate-200 bg-white" />)}</div>
    <div className="grid grid-cols-1 gap-4 xl:grid-cols-2"><LoadingSkeleton /><LoadingSkeleton /></div><LoadingSkeleton />
  </div>;

  if (error) return <div className="w-full pb-20"><div className="mb-5"><h1 className="text-xl sm:text-2xl font-bold text-slate-900">Analytics</h1><p className="mt-1 text-sm text-slate-500">Overview of your performance metrics.</p></div><ErrorState message={error} onRetry={() => setRefreshKey(k => k + 1)} /></div>;

  return <div className="w-full min-w-0 space-y-5 pb-20">
    <header className="mb-6 flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3">
      <div>
        <h1 className="text-xl font-bold text-slate-900">Analytics</h1>
        <p className="mt-1 text-sm text-slate-500">Overview of your performance metrics.</p>
      </div>
      <div className="flex flex-wrap items-center gap-1 rounded-xl bg-slate-100 p-1">{periods.map(period => <button key={period} type="button" onClick={() => setSelectedPeriod(period)} aria-pressed={selectedPeriod === period} className={`rounded-lg px-3 py-2 text-xs font-medium transition ${selectedPeriod === period ? "bg-white text-slate-900 shadow-sm" : "text-slate-500 hover:text-slate-900"}`}>{period}</button>)}</div>
    </header>

    {selectedPeriod === "Custom" && <section className="flex flex-wrap items-end gap-3 rounded-xl border border-slate-200 bg-white p-4">
      <label className="flex flex-col gap-1 text-xs font-medium text-slate-600">Start date<input type="date" value={startDate} max={endDate || undefined} onChange={e => setStartDate(e.target.value)} className="rounded-lg border border-slate-200 px-3 py-2 text-sm" /></label>
      <label className="flex flex-col gap-1 text-xs font-medium text-slate-600">End date<input type="date" value={endDate} min={startDate || undefined} onChange={e => setEndDate(e.target.value)} className="rounded-lg border border-slate-200 px-3 py-2 text-sm" /></label>
      <p className="pb-2 text-xs text-slate-400">Date selection is visual only until supported by the analytics API.</p>
    </section>}

    <div className="grid grid-cols-2 gap-3 sm:grid-cols-3 xl:grid-cols-6">
      <MetricCard title="Active Projects" value={analytics?.activeProjects ?? 0} icon={FolderKanban} color="bg-blue-50 text-blue-600" />
      <MetricCard title="Active Workers" value={analytics?.activeWorkers ?? 0} icon={Users} color="bg-teal-50 text-teal-600" />
      <MetricCard title="Completed Jobs" value={analytics?.completedJobs ?? 0} icon={CircleCheck} color="bg-emerald-50 text-emerald-600" />
      <MetricCard title="Total Spending" value={money(analytics?.totalSpending)} icon={Wallet} color="bg-amber-50 text-amber-600" />
      <MetricCard title="Completion Rate" value={`${toNumber(analytics?.completionRate).toFixed(0)}%`} icon={TrendingUp} color="bg-purple-50 text-purple-600" />
      <MetricCard title="Avg Worker Rating" value={`${toNumber(analytics?.avgWorkerRating).toFixed(1)} ★`} icon={Star} color="bg-indigo-50 text-indigo-600" note="Across all workers" />
    </div>

    <div className="grid grid-cols-1 gap-4 xl:grid-cols-2">
      <SectionCard title="Spending Over Time" subtitle={`MAD · ${dateRangeLabel}`}>
        {monthlySpending.length ? <div className="h-56 w-full"><ResponsiveContainer width="100%" height="100%">
          <AreaChart data={monthlySpending} margin={{ top: 8, right: 10, left: 0, bottom: 0 }}>
            <defs><linearGradient id="analyticsSpendingFill" x1="0" y1="0" x2="0" y2="1"><stop offset="0%" stopColor="#6366f1" stopOpacity={0.2} /><stop offset="95%" stopColor="#6366f1" stopOpacity={0} /></linearGradient></defs>
            <CartesianGrid stroke="#eef2f7" strokeDasharray="3 3" vertical={false} />
            <XAxis dataKey="month" tick={{ fontSize: 10, fill: "#94a3b8" }} axisLine={false} tickLine={false} />
            <YAxis width={42} tick={{ fontSize: 10, fill: "#94a3b8" }} axisLine={false} tickLine={false} tickFormatter={v => `${v / 1000}k`} />
            <Tooltip formatter={v => [`${toNumber(v).toLocaleString("en-US")} MAD`, "Spending"]} contentStyle={{ border: "1px solid #e2e8f0", borderRadius: 8 }} />
            <Area type="monotone" dataKey="amount" stroke="#6366f1" strokeWidth={2} fill="url(#analyticsSpendingFill)" />
          </AreaChart>
        </ResponsiveContainer></div> : <p className="py-20 text-center text-sm text-slate-400">No spending data available</p>}
      </SectionCard>

      <SectionCard title="Jobs Completed vs Pending" subtitle={dateRangeLabel}>
        {jobsByPeriod.length ? <div className="h-56 w-full"><ResponsiveContainer width="100%" height="100%">
          <BarChart data={jobsByPeriod} margin={{ top: 8, right: 10, left: 0, bottom: 0 }}>
            <CartesianGrid stroke="#eef2f7" strokeDasharray="3 3" vertical={false} />
            <XAxis dataKey="label" tick={{ fontSize: 10, fill: "#94a3b8" }} axisLine={false} tickLine={false} />
            <YAxis width={34} tick={{ fontSize: 10, fill: "#94a3b8" }} axisLine={false} tickLine={false} />
            <Tooltip contentStyle={{ border: "1px solid #e2e8f0", borderRadius: 8 }} />
            <Bar dataKey="completed" fill="#0f766e" radius={[4, 4, 0, 0]} name="Completed" /><Bar dataKey="pending" fill="#fda4af" radius={[4, 4, 0, 0]} name="Pending" />
          </BarChart>
        </ResponsiveContainer></div> : <p className="py-20 text-center text-sm text-slate-400">No job data available</p>}
      </SectionCard>
    </div>

    <div className="grid grid-cols-1 gap-4 xl:grid-cols-3">
      <SectionCard title="Project Progress" subtitle="Completion against target" className="xl:col-span-2">
        {projectPerformance.length ? <div className="space-y-6">{projectPerformance.map((project, i) => <ProjectProgress key={project.id ?? project.name ?? i} project={project} />)}</div> : <p className="py-12 text-center text-sm text-slate-400">No project data available</p>}
      </SectionCard>
      <SectionCard title="Worker Performance" subtitle="Average across all workers">
        {performanceMetrics.length ? <>
          <div className="h-44 w-full"><ResponsiveContainer width="100%" height="100%"><RadarChart data={performanceMetrics} cx="50%" cy="50%" outerRadius="78%">
            <PolarGrid gridType="polygon" stroke="#e8eef2" /><PolarAngleAxis dataKey="metric" tick={{ fontSize: 9, fill: "#94a3b8" }} /><PolarRadiusAxis domain={[0, 100]} tick={false} axisLine={false} />
            <Radar dataKey="value" stroke="#0f766e" fill="#0f766e" fillOpacity={0.16} strokeWidth={2} /><Tooltip contentStyle={{ border: "1px solid #e2e8f0", borderRadius: 8 }} />
          </RadarChart></ResponsiveContainer></div>
          <div className="mt-2 space-y-3">{performanceMetrics.map((metric, i) => <div key={metric.metric || i} className="flex items-center gap-3 text-xs">
            <span className="w-20 shrink-0 text-slate-500">{metric.metric}</span><div className="h-1.5 flex-1 overflow-hidden rounded-full bg-slate-100"><div className="h-full rounded-full bg-teal-500" style={{ width: `${Math.min(100, Math.max(0, toNumber(metric.value)))}%` }} /></div><span className="w-8 text-right font-semibold text-slate-700">{toNumber(metric.value)}%</span>
          </div>)}</div>
        </> : <p className="py-16 text-center text-sm text-slate-400">No performance metrics available</p>}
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

    <SectionCard title="Worker Performance Table" subtitle="Worker statistics and project assignment">
      <div className="mb-4 flex flex-wrap items-center justify-end gap-2">
        <select value={professionFilter} onChange={e => setProfessionFilter(e.target.value)} className="rounded-lg border border-slate-200 bg-white px-3 py-2 text-xs text-slate-600 outline-none focus:border-teal-500"><option value="All Professions">All Professions</option>{availableProfessions.map(p => <option key={p} value={p}>{p}</option>)}</select>
        <select value={projectFilter} onChange={e => setProjectFilter(e.target.value)} className="rounded-lg border border-slate-200 bg-white px-3 py-2 text-xs text-slate-600 outline-none focus:border-teal-500"><option value="All Projects">All Projects</option>{availableProjects.map(p => <option key={p} value={p}>{p}</option>)}</select>
        <select value={sortBy} onChange={e => setSortBy(e.target.value)} className="rounded-lg border border-slate-200 bg-white px-3 py-2 text-xs text-slate-600 outline-none focus:border-teal-500"><option value="jobs">Jobs</option><option value="completion">Completion</option><option value="rating">Rating</option><option value="reliability">Reliability</option><option value="paid">Total Paid</option></select>
        <button type="button" onClick={() => setSortDirection(d => d === "desc" ? "asc" : "desc")} className="rounded-lg border border-slate-200 bg-white p-2 text-slate-500 hover:bg-slate-50" title={sortDirection === "desc" ? "Highest first" : "Lowest first"} aria-label="Toggle sort direction"><ArrowUpDown size={15} /></button>
      </div>
      <div className="overflow-x-auto"><table className="w-full min-w-[850px] text-left text-xs">
        <thead><tr className="border-y border-slate-100 text-[10px] font-semibold uppercase tracking-wide text-slate-400"><th className="px-3 py-3">Worker</th><th className="px-3 py-3">Jobs</th><th className="px-3 py-3">Completion</th><th className="px-3 py-3">Rating</th><th className="px-3 py-3">Reliability</th><th className="px-3 py-3 text-right">Total Paid</th><th className="px-3 py-3">Project</th></tr></thead>
        <tbody className="divide-y divide-slate-100">
          {filteredTopWorkers.length ? filteredTopWorkers.map((worker, i) => <tr key={worker.id ?? `${worker.name}-${i}`} className="hover:bg-slate-50/80">
            <td className="px-3 py-4"><div className="font-semibold text-slate-800">{worker.name || "Unknown worker"}</div><div className="mt-0.5 text-[10px] text-teal-700">{worker.profession || "Worker"}</div></td>
            <td className="px-3 py-4 font-semibold text-slate-700">{toNumber(worker.jobs)}</td>
            <td className="px-3 py-4"><div className="flex min-w-28 items-center gap-2"><div className="h-1.5 w-20 overflow-hidden rounded-full bg-slate-100"><div className="h-full rounded-full bg-emerald-500" style={{ width: `${Math.min(100, Math.max(0, toNumber(worker.completion)))}%` }} /></div><span className="font-semibold text-emerald-600">{toNumber(worker.completion).toFixed(0)}%</span></div></td>
            <td className="px-3 py-4"><span className="inline-flex items-center gap-1 font-semibold text-amber-500"><Star size={12} fill="currentColor" />{toNumber(worker.rating).toFixed(1)}</span></td>
            <td className="px-3 py-4"><span className={`font-semibold ${toNumber(worker.reliability) >= 90 ? "text-emerald-600" : toNumber(worker.reliability) >= 70 ? "text-amber-600" : "text-rose-600"}`}>{toNumber(worker.reliability)}%</span></td>
            <td className="px-3 py-4 text-right font-semibold text-slate-700">{money(worker.paid)}</td><td className="px-3 py-4 text-slate-500">{worker.project || "N/A"}</td>
          </tr>) : <tr><td colSpan={7} className="px-3 py-12 text-center text-slate-400">No workers match these filters.</td></tr>}
        </tbody>
      </table></div>
    </SectionCard>
  </div>;
}