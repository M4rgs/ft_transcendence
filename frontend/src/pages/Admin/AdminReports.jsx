import React, { useState } from 'react';
import {
  Download,
  FileText,
  Search,
  SlidersHorizontal,
  TrendingUp,
} from 'lucide-react';
import {
  Area,
  AreaChart,
  Bar,
  BarChart,
  CartesianGrid,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from 'recharts';

const reportTabs = [
  'User Growth',
  'Worker Growth',
  'Bookings',
  'Revenue',
  'Worker Performance',
  'Disputes',
  'Reviews',
  'Verification',
];

const ReportTabNav = ({ active, setActive }) => (
  <div className="flex flex-wrap items-center gap-2">
    {reportTabs.map((t) => {
      const isActive = active === t;
      return (
        <button
          key={t}
          type="button"
          onClick={() => setActive(t)}
          className={`px-4 py-2 text-xs font-semibold rounded-xl border transition-all ${
            isActive
              ? 'bg-emerald-600 text-white border-emerald-600 shadow-sm'
              : 'bg-white text-slate-600 border-slate-200 hover:border-slate-300'
          }`}
        >
          {t}
        </button>
      );
    })}
  </div>
);

const growthData = [
  { month: 'Jan', users: 320, bookings: 280 },
  { month: 'Feb', users: 540, bookings: 460 },
  { month: 'Mar', users: 720, bookings: 640 },
  { month: 'Apr', users: 950, bookings: 820 },
  { month: 'May', users: 1180, bookings: 1020 },
];

const professions = [
  { name: 'Electrician', value: 142 },
  { name: 'Plumber', value: 118 },
  { name: 'Painter', value: 96 },
  { name: 'Carpenter', value: 74 },
];

const kpis = [
  { label: 'Completion Rate', value: '91.8%', delta: '+2.4%', positive: true },
  { label: 'Cancellation Rate', value: '6.2%', delta: null },
  { label: 'Avg. booking', value: '386 DH', delta: null },
  { label: 'Dispute rate', value: '0.7%', delta: null },
];

const AdminReports = () => {
  const [activeTab, setActiveTab] = useState('User Growth');

  return (
    <div className="p-8 space-y-6 bg-slate-50/50 min-h-screen">
      {/* Header */}
      <div className="flex items-start justify-between gap-4 flex-wrap">
        <div>
          <h1 className="text-2xl font-bold text-slate-900 tracking-tight">
            Platform Reports
          </h1>
          <p className="text-sm text-slate-400 mt-0.5">
            Analyze growth, marketplace quality and operational performance.
          </p>
        </div>
        <div className="flex items-center gap-2">
          <button
            type="button"
            className="inline-flex items-center gap-2 px-4 py-2 text-xs font-semibold text-slate-700 bg-white border border-slate-200 rounded-xl hover:bg-slate-50 transition-colors"
          >
            <FileText className="w-3.5 h-3.5" />
            Export PDF
          </button>
          <button
            type="button"
            className="inline-flex items-center gap-2 px-4 py-2 text-xs font-semibold text-white bg-emerald-600 hover:bg-emerald-700 rounded-xl transition-colors shadow-sm"
          >
            <Download className="w-3.5 h-3.5" />
            Export CSV
          </button>
        </div>
      </div>

      {/* Filter bar */}
      <div className="bg-white border border-slate-100 rounded-2xl p-3 flex items-center gap-2 flex-wrap">
        <div className="relative flex-1 min-w-[220px]">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-400" />
          <input
            type="text"
            placeholder="Search report..."
            className="w-full pl-10 pr-4 py-2 text-sm border border-slate-100 bg-slate-50/50 rounded-xl focus:outline-none focus:ring-2 focus:ring-emerald-500/20 focus:border-emerald-400"
          />
        </div>
        {['Date range', 'City', 'Profession', 'Role'].map((f) => (
          <button
            key={f}
            type="button"
            className="px-4 py-2 text-xs font-semibold text-slate-600 bg-white border border-slate-100 rounded-xl hover:bg-slate-50 transition-colors"
          >
            {f}
            <span className="ml-2 text-slate-400">▾</span>
          </button>
        ))}
        <button
          type="button"
          className="p-2 text-slate-500 bg-white border border-slate-100 rounded-xl hover:bg-slate-50 transition-colors"
        >
          <SlidersHorizontal className="w-4 h-4" />
        </button>
      </div>

      {/* Report tab nav */}
      <ReportTabNav active={activeTab} setActive={setActiveTab} />

      {/* Charts row */}
      <div className="grid grid-cols-12 gap-6">
        <div className="col-span-8 bg-white border border-slate-100 rounded-2xl p-6">
          <h2 className="text-sm font-bold text-slate-900 mb-4">
            New Users & Bookings
          </h2>
          <div className="h-72">
            <ResponsiveContainer width="100%" height="100%">
              <AreaChart data={growthData}>
                <defs>
                  <linearGradient id="usersFill" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="0%" stopColor="#10b981" stopOpacity={0.35} />
                    <stop offset="100%" stopColor="#10b981" stopOpacity={0} />
                  </linearGradient>
                  <linearGradient id="bookingsFill" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="0%" stopColor="#60a5fa" stopOpacity={0.35} />
                    <stop offset="100%" stopColor="#60a5fa" stopOpacity={0} />
                  </linearGradient>
                </defs>
                <CartesianGrid stroke="#f1f5f9" vertical={false} />
                <XAxis
                  dataKey="month"
                  stroke="#94a3b8"
                  fontSize={11}
                  tickLine={false}
                  axisLine={false}
                />
                <YAxis
                  stroke="#94a3b8"
                  fontSize={11}
                  tickLine={false}
                  axisLine={false}
                />
                <Tooltip
                  contentStyle={{
                    background: '#fff',
                    border: '1px solid #e2e8f0',
                    borderRadius: 12,
                    fontSize: 12,
                  }}
                />
                <Area
                  type="monotone"
                  dataKey="users"
                  stroke="#10b981"
                  strokeWidth={2}
                  fill="url(#usersFill)"
                />
                <Area
                  type="monotone"
                  dataKey="bookings"
                  stroke="#60a5fa"
                  strokeWidth={2}
                  fill="url(#bookingsFill)"
                />
              </AreaChart>
            </ResponsiveContainer>
          </div>
        </div>

        <div className="col-span-4 bg-white border border-slate-100 rounded-2xl p-6">
          <h2 className="text-sm font-bold text-slate-900 mb-4">
            Workers by profession
          </h2>
          <div className="h-72">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart
                data={professions}
                layout="vertical"
                margin={{ left: 10, right: 20 }}
              >
                <CartesianGrid stroke="#f1f5f9" horizontal={false} />
                <XAxis
                  type="number"
                  stroke="#94a3b8"
                  fontSize={11}
                  tickLine={false}
                  axisLine={false}
                />
                <YAxis
                  type="category"
                  dataKey="name"
                  stroke="#94a3b8"
                  fontSize={11}
                  tickLine={false}
                  axisLine={false}
                  width={80}
                />
                <Tooltip
                  contentStyle={{
                    background: '#fff',
                    border: '1px solid #e2e8f0',
                    borderRadius: 12,
                    fontSize: 12,
                  }}
                />
                <Bar
                  dataKey="value"
                  fill="#00786F"
                  radius={[0, 6, 6, 0]}
                  barSize={18}
                />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>
      </div>

      {/* KPIs row */}
      <div className="grid grid-cols-4 gap-4">
        {kpis.map((k) => (
          <div
            key={k.label}
            className="bg-white border border-slate-100 rounded-2xl p-5"
          >
            <p className="text-xs text-slate-400 mb-1">{k.label}</p>
            <p className="text-2xl font-bold text-slate-900">{k.value}</p>
            {k.delta && (
              <p className="text-xs font-semibold text-emerald-600 mt-1 inline-flex items-center gap-1">
                <TrendingUp className="w-3 h-3" />
                {k.delta}
              </p>
            )}
          </div>
        ))}
      </div>
    </div>
  );
};

export default AdminReports;
