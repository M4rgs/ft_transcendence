import React, { useState, useEffect } from 'react';
import {Users, Wrench, ShoppingBag, Building, Calendar, CheckCircle, XCircle, TrendingUp, TrendingDown, ArrowUpRight, ArrowDownRight, Check, X as XIcon, Eye, ChevronRight} from "lucide-react";
import {XAxis, YAxis, Tooltip, ResponsiveContainer, CartesianGrid, Area, AreaChart, BarChart, Bar} from "recharts";

const mapOverviewStats = (data) => [
  {
    label: 'Total Users',
    value: data.totalUsers,
    icon: Users,
    color: 'bg-blue-100 text-blue-600',
  },
  {
    label: 'Active Workers',
    value: data.activeWorkers,
    icon: Wrench,
    color: 'bg-orange-100 text-orange-600',
  },
  {
    label: 'Active Customers',
    value: data.activeCustomers,
    icon: ShoppingBag,
    color: 'bg-emerald-100 text-emerald-600',
  },
  {
    label: 'Companies',
    value: data.activeCompanies,
    icon: Building,
    color: 'bg-violet-100 text-violet-600',
  },
];

const bookingStats = [
  { label: "Total Bookings", value: "24,650", change: "+31%", trend: "up", icon: Calendar, color: "bg-cyan-100 text-cyan-600" },
  { label: "Completed Jobs", value: "19,240", change: "+28%", trend: "up", icon: CheckCircle, color: "bg-teal-100 text-teal-600" },
  { label: "Cancellation Rate", value: "6.2%", change: "-0.8%", trend: "down", icon: XCircle, color: "bg-red-100 text-red-500" },
  { label: "Platform Revenue", value: "284k DH", change: "+35%", trend: "up", icon: TrendingUp, color: "bg-indigo-100 text-indigo-600" },
];

const StatCard = ({ stat }) => {
  const Icon = stat.icon;
  return (
    <div className="bg-white rounded-2xl p-4 shadow-sm border border-slate-100 hover:shadow-md transition-shadow">
      <div className="flex items-start justify-between mb-4">
        <div className={`w-11 h-11 rounded-xl flex items-center justify-center ${stat.color}`}>
          <Icon size={20} />
        </div>
      </div>
      <p className="text-2xl font-bold text-slate-900 mb-0.5">{stat.value}</p>
      <p className="text-sm text-slate-400">{stat.label}</p>
    </div>
  );
};

// ─── Mock Data ────────────────────────────────────────────────────────────────
const growthData = [
  { month: "May", users: 8200, bookings: 15200, workers: 2100 },
  { month: "Jun", users: 9400, bookings: 18100, workers: 2600 },
  { month: "Jul", users: 10200, bookings: 20100, workers: 2900 },
  { month: "Aug", users: 11400, bookings: 22500, workers: 3200 },
  { month: "Sep", users: 12840, bookings: 24650, workers: 3412 },
];

const revenueData = [
  { month: "May", revenue: 182 },
  { month: "Jun", revenue: 215 },
  { month: "Jul", revenue: 248 },
  { month: "Aug", revenue: 271 },
  { month: "Sep", revenue: 284 },
];

const pendingVerification = [
  { id: 1, name: "Ahmed Benali",    photo: "https://api.dicebear.com/7.x/avataaars/svg?seed=ahmed",   profession: "Plumber",      submitted: "2 hours ago" },
  { id: 2, name: "Fatima Zahra",    photo: "https://api.dicebear.com/7.x/avataaars/svg?seed=fatima",   profession: "Electrician",  submitted: "5 hours ago" },
  { id: 3, name: "Youssef Alaoui", photo: "https://api.dicebear.com/7.x/avataaars/svg?seed=youssef", profession: "Carpenter",    submitted: "1 day ago" },
];

const recentDisputes = [
  { id: "#DSP-001", customer: "Sara Amrani",  worker: "Karim Tazi",   reason: "Worker no-show",    status: "open",          priority: "high",   date: "1 day ago" },
  { id: "#DSP-002", customer: "Nadia Idrissi", worker: "Omar Sqalli",  reason: "Poor work quality", status: "investigating", priority: "medium", date: "2 days ago" },
];


// ─── Pending Verification Card ────────────────────────────────────────────────
const PendingVerificationCard = () => (
  <div className="bg-white rounded-2xl border border-slate-100 p-5">
    <div className="flex items-center justify-between mb-4">
      <h3 className="font-bold text-slate-900">Pending Verification</h3>
      <span className="bg-amber-100 text-amber-700 text-xs font-bold px-2 py-1 rounded-full">
        {pendingVerification.length} pending
      </span>
    </div>
    <div className="space-y-3">
      {pendingVerification.map((v) => (
        <div
          key={v.id}
          className="flex items-center gap-3 p-3 rounded-xl bg-slate-50 hover:bg-amber-50 transition-colors"
        >
          <img src={v.photo} alt={v.name} className="w-10 h-10 rounded-xl object-cover" />
          <div className="flex-1">
            <div className="font-semibold text-slate-800 text-sm">{v.name}</div>
            <div className="text-xs text-teal-700 font-medium">{v.profession}</div>
            <div className="text-xs text-slate-400">Submitted {v.submitted}</div>
          </div>
          <div className="flex gap-2 shrink-0">
            <button className="w-8 h-8 rounded-lg bg-green-100 text-green-700 flex items-center justify-center hover:bg-green-200 transition-colors">
              <Check size={14} />
            </button>
            <button className="w-8 h-8 rounded-lg bg-red-50 text-red-500 flex items-center justify-center hover:bg-red-100 transition-colors">
              <XIcon size={14} />
            </button>
            <button className="w-8 h-8 rounded-lg bg-slate-100 text-slate-500 flex items-center justify-center hover:bg-slate-200 transition-colors">
              <Eye size={14} />
            </button>
          </div>
        </div>
      ))}
    </div>
  </div>
);

// ─── Recent Disputes Card ─────────────────────────────────────────────────────
const RecentDisputesCard = () => (
  <div className="bg-white rounded-2xl border border-slate-100 p-5">
    <div className="flex items-center justify-between mb-4">
      <h3 className="font-bold text-slate-900">Recent Disputes</h3>
      <span className="bg-red-100 text-red-700 text-xs font-bold px-2 py-1 rounded-full">
        {recentDisputes.filter((d) => d.status === "open").length} open
      </span>
    </div>
    <div className="space-y-3">
      {recentDisputes.map((d) => {
        const statusColor =
          d.status === "resolved"      ? "bg-green-50 text-green-700"
          : d.status === "investigating" ? "bg-amber-50 text-amber-700"
          : "bg-red-50 text-red-700";
        const priorityColor =
          d.priority === "high"   ? "bg-red-500"
          : d.priority === "medium" ? "bg-amber-400"
          : "bg-slate-300";
        return (
          <div
            key={d.id}
            className="flex items-start gap-3 p-3 rounded-xl bg-slate-50 hover:bg-red-50/30 transition-colors cursor-pointer"
          >
            <div className={`w-2.5 h-2.5 rounded-full mt-1.5 shrink-0 ${priorityColor}`} />
            <div className="flex-1">
              <div className="flex items-center gap-2">
                <span className="font-mono text-xs text-slate-400">{d.id}</span>
                <span className={`text-xs font-semibold px-2 py-0.5 rounded-full ${statusColor}`}>
                  {d.status}
                </span>
              </div>
              <div className="font-semibold text-slate-800 text-sm mt-1">{d.reason}</div>
              <div className="text-xs text-slate-400 mt-0.5">
                Worker: {d.worker} · Customer: {d.customer} · {d.date}
              </div>
            </div>
            <ChevronRight size={14} className="text-slate-400 mt-1" />
          </div>
        );
      })}
    </div>
  </div>
);

// ─── Main Component ────────────────────────────────────────────────────────────
const AdminOverview = () => {

  const [userStats, setUserStats] = useState([]);
  const [loadingStats, setLoadingStats] = useState(true);
  const [statsError, setStatsError] = useState(null);

  useEffect(() => {
    const loadStats = async () => {
    try
    {
      const res = await fetch('/api/admin/users/stats', {
          credentials: 'include',
        });
      if (!res.ok)
      {
        throw new Error(`HTTP ${res.status}`);
      }
      const data = await res.json();
      setUserStats(mapOverviewStats(data));
    }
    catch (e) 
    {
      setStatsError(e.message);
    } 
    finally 
    {
      setLoadingStats(false);
    }
    };
    loadStats();
  }, []);
  if (loadingStats) {
    return <div className="p-8">Loading overview...</div>;
  }
  
  if (statsError) {
    return <div className="p-8 text-red-600">Error: {statsError}</div>;
  }
  return (
    <div className="p-6 space-y-6">

      {/* Page Header */}
      <div>
        <h1 className="text-2xl font-bold text-slate-900">Platform Overview</h1>
        <p className="text-sm text-slate-400 mt-0.5">MOQAF Admin Control Center · September 2026</p>
      </div>

      {/* ── Stat Cards ── */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        {userStats.map((stat) => (
          <StatCard key={stat.label} stat={stat} />
        ))}
      </div>
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        {bookingStats.map((stat) => (
          <StatCard key={stat.label} stat={stat} />
        ))}
      </div>

      {/* ── 2-col row: Growth Chart + Revenue Chart ── */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
        {/* Platform Growth */}
        <div className="bg-white rounded-2xl p-5 shadow-sm border border-slate-100">
          <div className="flex items-center justify-between mb-4">
            <div>
              <h3 className="text-base font-semibold text-slate-800">Platform Growth</h3>
              <p className="text-xs text-slate-400 mt-0.5">Users, Bookings & Workers over time</p>
            </div>
            <div className="flex items-center gap-4 text-xs">
              <span className="flex items-center gap-1.5">
                <span className="w-3 h-0.5 bg-blue-500 rounded inline-block" />
                <span className="text-slate-500">Users</span>
              </span>
              <span className="flex items-center gap-1.5">
                <span className="w-3 h-0.5 bg-teal-500 rounded inline-block" />
                <span className="text-slate-500">Bookings</span>
              </span>
              <span className="flex items-center gap-1.5">
                <span className="w-3 h-0.5 bg-orange-400 rounded inline-block" />
                <span className="text-slate-500">Workers</span>
              </span>
            </div>
          </div>
          <ResponsiveContainer width="100%" height={200}>
            <AreaChart data={growthData}>
              <defs>
                <linearGradient id="colorUsers" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="5%" stopColor="#3b82f6" stopOpacity={0.25} />
                  <stop offset="95%" stopColor="#3b82f6" stopOpacity={0} />
                </linearGradient>
                <linearGradient id="colorBookings" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="5%" stopColor="#14b8a6" stopOpacity={0.25} />
                  <stop offset="95%" stopColor="#14b8a6" stopOpacity={0} />
                </linearGradient>
                <linearGradient id="colorWorkers" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="5%" stopColor="#f97316" stopOpacity={0.25} />
                  <stop offset="95%" stopColor="#f97316" stopOpacity={0} />
                </linearGradient>
              </defs>
              <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#e2e8f0" />
              <XAxis dataKey="month" tick={{ fontSize: 11 }} tickLine={false} axisLine={false} />
              <YAxis tick={{ fontSize: 11 }} tickLine={false} axisLine={false} />
              <Tooltip
                contentStyle={{ background: "#fff", border: "1px solid #e2e8f0", borderRadius: 10, fontSize: 12 }}
              />
              <Area type="monotone" dataKey="users"    stroke="#3b82f6" strokeWidth={2} fill="url(#colorUsers)"    dot={false} />
              <Area type="monotone" dataKey="bookings" stroke="#14b8a6" strokeWidth={2} fill="url(#colorBookings)" dot={false} />
              <Area type="monotone" dataKey="workers"  stroke="#f97316" strokeWidth={2} fill="url(#colorWorkers)"  dot={false} />
            </AreaChart>
          </ResponsiveContainer>
        </div>

        {/* Monthly Revenue */}
        <div className="bg-white rounded-2xl p-5 shadow-sm border border-slate-100">
          <div className="flex items-center justify-between mb-4">
            <div>
              <h3 className="text-base font-semibold text-slate-800">Monthly Revenue</h3>
              <p className="text-xs text-slate-400 mt-0.5">Platform commission in thousands (DH)</p>
            </div>
            <span className="text-sm font-bold text-teal-700 bg-teal-50 px-3 py-1.5 rounded-lg">
              +35% YoY
            </span>
          </div>
          <ResponsiveContainer width="100%" height={200}>
            <BarChart data={revenueData} barCategoryGap="35%">
              <defs>
                <linearGradient id="colorRevenue" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="0%"   stopColor="#00786F" stopOpacity={1} />
                  <stop offset="100%" stopColor="#00786F" stopOpacity={0.6} />
                </linearGradient>
              </defs>
              <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#e2e8f0" />
              <XAxis dataKey="month"  tick={{ fontSize: 11 }} tickLine={false} axisLine={false} />
              <YAxis tick={{ fontSize: 11 }} tickLine={false} axisLine={false} tickFormatter={(v) => `${v}k`} />
              <Tooltip
                contentStyle={{ background: "#fff", border: "1px solid #e2e8f0", borderRadius: 10, fontSize: 12 }}
                formatter={(value) => [`${value}k DH`, "Revenue"]}
              />
              <Bar dataKey="revenue" fill="url(#colorRevenue)" radius={[6, 6, 0, 0]} />
            </BarChart>
          </ResponsiveContainer>
        </div>
      </div>

      {/* ── 2-col row: Pending Verification + Recent Disputes ── */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
        <PendingVerificationCard />
        <RecentDisputesCard />
      </div>
    </div>
  );
};

export default AdminOverview;
