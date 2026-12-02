import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import {Users, Wrench, ShoppingBag, Building, Calendar, CheckCircle, XCircle, TrendingUp, Eye} from "lucide-react";
import {XAxis, YAxis, Tooltip, ResponsiveContainer, CartesianGrid, Area, AreaChart, BarChart, Bar} from "recharts";
import { getApiErrorMessage } from '../../services/apiError';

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

const StatCard = ({ stat }) => {
  const Icon = stat.icon;
  return (
    <div className="rounded-2xl border border-slate-100 bg-white p-3 shadow-sm transition-shadow hover:shadow-md sm:p-4">
      <div className="mb-3 flex items-start justify-between sm:mb-4">
        <div className={`flex h-10 w-10 items-center justify-center rounded-xl sm:h-11 sm:w-11 ${stat.color}`}>
          <Icon size={20} />
        </div>
      </div>
      <p className="mb-0.5 text-xl font-bold text-slate-900 sm:text-2xl">{stat.value}</p>
      <p className="text-xs text-slate-400 sm:text-sm">{stat.label}</p>
    </div>
  );
};

const mapPendingVerification = (worker) => ({
  id: worker.id,
  name:
    `${worker.firstName ?? ''} ${worker.lastName ?? ''}`.trim() ||
    `Worker #${worker.id}`,
  photo:
    worker.avatar ||
    `https://api.dicebear.com/7.x/avataaars/svg?seed=${worker.id}`,
  profession: worker.profession ?? 'Worker',
  location: worker.location ?? 'Location not provided',
});

const PendingVerificationCard = ({
  workers,
  total,
  loading,
  error,
  onReview,
}) => (
  <div className="rounded-2xl border border-slate-100 bg-white p-4 sm:p-5">
    <div className="mb-4 flex items-center justify-between gap-3">
      <h3 className="font-bold text-slate-900">
        Pending Verification
      </h3>

      <span className="bg-amber-100 text-amber-700 text-xs font-bold px-2 py-1 rounded-full">
        {total} pending
      </span>
    </div>

    {loading ? (
      <p className="py-8 text-center text-sm text-slate-400">
        Loading pending workers...
      </p>
    ) : error ? (
      <p className="py-8 text-center text-sm text-red-600">
        Error: {error}
      </p>
    ) : workers.length === 0 ? (
      <p className="py-8 text-center text-sm text-slate-400">
        No pending verifications.
      </p>
    ) : (
      <div className="space-y-3">
        {workers.map((worker) => (
          <div
            key={worker.id}
            className="flex items-center gap-3 rounded-xl bg-slate-50 p-3 transition-colors hover:bg-amber-50"
          >
            <img
              src={worker.photo}
              alt={worker.name}
              className="h-10 w-10 shrink-0 rounded-xl object-cover"
            />

            <div className="min-w-0 flex-1">
              <div className="truncate text-sm font-semibold text-slate-800">
                {worker.name}
              </div>

              <div className="text-xs font-medium text-teal-700">
                {worker.profession}
              </div>

              <div className="truncate text-xs text-slate-400">
                {worker.location}
              </div>
            </div>

            <button
              type="button"
              onClick={onReview}
              aria-label={`Review ${worker.name}`}
              className="inline-flex shrink-0 items-center gap-1.5 rounded-lg bg-slate-100 p-2 text-xs font-semibold text-slate-600 transition-colors hover:bg-slate-200 sm:px-3"
            >
              <Eye size={14} />
              <span className="hidden sm:inline">Review</span>
            </button>
          </div>
        ))}
      </div>
    )}
  </div>
);

// ─── Main Component ────────────────────────────────────────────────────────────
const AdminOverview = () => {

  const [userStats, setUserStats] = useState([]);
  const [loadingStats, setLoadingStats] = useState(true);
  const [statsError, setStatsError] = useState(null);

  const [growthData, setGrowthData] = useState([]);
  const [loadingGrowth, setLoadingGrowth] = useState(true);
  const [growthError, setGrowthError] = useState(null);

  const [pendingWorkers, setPendingWorkers] = useState([]);
  const [loadingPending, setLoadingPending] = useState(true);
  const [pendingError, setPendingError] = useState(null);
  const [pendingTotal, setPendingTotal] = useState(0);

  const [bookingKpis, setBookingKpis] = useState(null);
  const [bookingKpisError, setBookingKpisError] = useState(null);
  const [revenueData, setRevenueData] = useState([]);
  const [revenueCurrency, setRevenueCurrency] = useState('MAD');
  const [revenueLoading, setRevenueLoading] = useState(true);
  const [revenueError, setRevenueError] = useState(null);

  const navigate = useNavigate();

  useEffect(() => {
    const loadStats = async () => {
    try
    {
      const res = await fetch('/api/admin/users/stats', {
          credentials: 'include',
        });
      if (!res.ok)
      {
        throw new Error(await getApiErrorMessage(res, 'Could not load user statistics.'));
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


  useEffect(() => {
    const loadPendingWorkers = async () => {
      setLoadingPending(true);
      setPendingError(null);

      try {
        const response = await fetch(
          '/api/admin/verifications?page=0&size=3',
          {
            credentials: 'include',
          }
        );

        if (!response.ok) {
          throw new Error(await getApiErrorMessage(response, 'Could not load pending workers.'));
        }

        const data = await response.json();

        setPendingWorkers(
          data.content.map(mapPendingVerification)
        );
        setPendingTotal(data.totalElements);
      } catch (error) {
        setPendingError(error.message);
      } finally {
        setLoadingPending(false);
      }
    };

    loadPendingWorkers();
  }, []);

  useEffect(() => {
    const loadGrowth = async () => {
      setLoadingGrowth(true);
      setGrowthError(null);
    
      try {
        const response = await fetch(
          '/api/admin/users/growth?months=6',
          {
            credentials: 'include',
          }
        );
      
        if (!response.ok) {
          throw new Error(await getApiErrorMessage(response, 'Could not load platform growth.'));
        }
      
        const data = await response.json();
      
        const mappedGrowth = data.map((point) => ({
          month: new Date(
            `${point.month}-01T00:00:00`
          ).toLocaleDateString('en', {
            month: 'short',
          }),
          users: point.totalUsers,
          workers: point.totalWorkers,
        }));
      
        setGrowthData(mappedGrowth);
      } catch (error) {
        setGrowthError(error.message);
      } finally {
        setLoadingGrowth(false);
      }
    };
  
    loadGrowth();
  }, []);

  useEffect(() => {
    const loadBookingKpis = async () => {
      try {
        const response = await fetch('/api/admin/bookings/kpis', {
          credentials: 'include',
        });
        if (!response.ok) {
          throw new Error(await getApiErrorMessage(response, 'Could not load booking KPIs.'));
        }
        setBookingKpis(await response.json());
      } catch (error) {
        setBookingKpisError(error.message);
      }
    };

    loadBookingKpis();
  }, []);

  useEffect(() => {
    const loadMonthlyRevenue = async () => {
      const year = new Date().getFullYear();
      try {
        const response = await fetch(`/api/admin/bookings/monthly-revenue?year=${year}`, {
          credentials: 'include',
        });
        if (!response.ok) {
          throw new Error(await getApiErrorMessage(response, 'Could not load monthly revenue.'));
        }
        const result = await response.json();
        setRevenueCurrency(result.currency || 'MAD');
        setRevenueData((result.data ?? []).map((point) => {
          const [pointYear, pointMonth] = point.month.split('-').map(Number);
          return {
            month: new Date(pointYear, pointMonth - 1, 1).toLocaleDateString('en', { month: 'short' }),
            revenue: Number(point.revenue) || 0,
          };
        }));
      } catch (error) {
        setRevenueError(error.message);
      } finally {
        setRevenueLoading(false);
      }
    };

    loadMonthlyRevenue();
  }, []);

  const bookingStats = [
    { label: 'Total Bookings', value: bookingKpis ? Number(bookingKpis.totalBookings ?? 0).toLocaleString() : '—', icon: Calendar, color: 'bg-cyan-100 text-cyan-600' },
    { label: 'Completed Jobs', value: bookingKpis ? Number(bookingKpis.completedBookings ?? 0).toLocaleString() : '—', icon: CheckCircle, color: 'bg-teal-100 text-teal-600' },
    { label: 'Cancellation Rate', value: bookingKpis ? `${bookingKpis.cancellationRate ?? 0}%` : '—', icon: XCircle, color: 'bg-red-100 text-red-500' },
    { label: 'Booking Revenue', value: bookingKpis ? `${Number(bookingKpis.platformRevenue ?? 0).toLocaleString()} ${bookingKpis.currency || 'MAD'}` : '—', icon: TrendingUp, color: 'bg-indigo-100 text-indigo-600' },
  ];
  return (
    <div className="space-y-4 p-4 sm:space-y-6 sm:p-6">

      {/* ── Stat Cards ── */}
      {loadingStats ? (
        <p className="text-sm text-slate-400">Loading platform statistics...</p>
      ) : statsError ? (
        <p role="alert" className="text-sm text-red-600">Could not load platform statistics: {statsError}</p>
      ) : (
        <div className="grid grid-cols-2 gap-3 lg:grid-cols-4 lg:gap-4">
          {userStats.map((stat) => (
            <StatCard key={stat.label} stat={stat} />
          ))}
        </div>
      )}
      <div className="grid grid-cols-2 gap-3 lg:grid-cols-4 lg:gap-4">
        {bookingStats.map((stat) => (
          <StatCard key={stat.label} stat={stat} />
        ))}
      </div>
      {bookingKpisError && (
        <p role="alert" className="text-xs text-red-600">
          Booking KPIs unavailable: {bookingKpisError}
        </p>
      )}

      {/* ── 2-col row: Growth Chart + Revenue Chart ── */}
      <div className="grid grid-cols-1 gap-4 lg:grid-cols-2">
        {/* Platform Growth */}
        <div className="min-w-0 rounded-2xl border border-slate-100 bg-white p-4 shadow-sm sm:p-5">
          <div className="mb-4 flex flex-col items-start gap-3 sm:flex-row sm:items-center sm:justify-between">
            <div>
              <h3 className="text-base font-semibold text-slate-800">Platform Growth</h3>
              <p className="text-xs text-slate-400 mt-0.5">Users and workers over time</p>
            </div>
            <div className="flex flex-wrap items-center gap-3 text-xs sm:gap-4">
              <span className="flex items-center gap-1.5">
                <span className="w-3 h-0.5 bg-blue-500 rounded inline-block" />
                <span className="text-slate-500">Users</span>
              </span>
              <span className="flex items-center gap-1.5">
                <span className="w-3 h-0.5 bg-orange-400 rounded inline-block" />
                <span className="text-slate-500">Workers</span>
              </span>
            </div>
          </div>
            {loadingGrowth ? (
              <div className="flex h-[200px] items-center justify-center">
                <p className="text-sm text-slate-400">
                  Loading platform growth...
                </p>
              </div>
            ) : growthError ? (
              <div className="flex h-[200px] items-center justify-center">
                <p className="text-sm text-red-600">
                  Error: {growthError}
                </p>
              </div>
            ) : growthData.length === 0 ? (
              <div className="flex h-[200px] items-center justify-center">
                <p className="text-sm text-slate-400">
                  No growth data available.
                </p>
              </div>
            ) : (
              <ResponsiveContainer width="100%" height={200}>
                <AreaChart data={growthData} margin={{ left: -16, right: 4 }}>
                  <defs>
                    <linearGradient
                      id="colorUsers"
                      x1="0"
                      y1="0"
                      x2="0"
                      y2="1"
                    >
                      <stop
                        offset="5%"
                        stopColor="#3b82f6"
                        stopOpacity={0.25}
                      />
                      <stop
                        offset="95%"
                        stopColor="#3b82f6"
                        stopOpacity={0}
                      />
                    </linearGradient>
            
                    <linearGradient
                      id="colorWorkers"
                      x1="0"
                      y1="0"
                      x2="0"
                      y2="1"
                    >
                      <stop
                        offset="5%"
                        stopColor="#f97316"
                        stopOpacity={0.25}
                      />
                      <stop
                        offset="95%"
                        stopColor="#f97316"
                        stopOpacity={0}
                      />
                    </linearGradient>
                  </defs>
            
                  <CartesianGrid
                    strokeDasharray="3 3"
                    vertical={false}
                    stroke="#e2e8f0"
                  />
            
                  <XAxis
                    dataKey="month"
                    tick={{ fontSize: 11 }}
                    tickLine={false}
                    axisLine={false}
                  />
            
                  <YAxis
                    width={36}
                    tick={{ fontSize: 11 }}
                    tickLine={false}
                    axisLine={false}
                  />
            
                  <Tooltip
                    contentStyle={{
                      background: '#fff',
                      border: '1px solid #e2e8f0',
                      borderRadius: 10,
                      fontSize: 12,
                    }}
                  />
            
                  <Area
                    type="monotone"
                    dataKey="users"
                    stroke="#3b82f6"
                    strokeWidth={2}
                    fill="url(#colorUsers)"
                    dot={false}
                  />
            
                  <Area
                    type="monotone"
                    dataKey="workers"
                    stroke="#f97316"
                    strokeWidth={2}
                    fill="url(#colorWorkers)"
                    dot={false}
                  />
                </AreaChart>
              </ResponsiveContainer>
            )}
        </div>

        {/* Monthly Revenue */}
        <div className="min-w-0 rounded-2xl border border-slate-100 bg-white p-4 shadow-sm sm:p-5">
          <div className="mb-4 flex flex-col items-start gap-3 sm:flex-row sm:items-center sm:justify-between">
            <div>
              <h3 className="text-base font-semibold text-slate-800">Monthly Revenue</h3>
              <p className="text-xs text-slate-400 mt-0.5">Completed booking revenue ({revenueCurrency})</p>
            </div>
            <span className="shrink-0 rounded-lg bg-teal-50 px-3 py-1.5 text-sm font-bold text-teal-700">
              {new Date().getFullYear()}
            </span>
          </div>
          {revenueLoading ? (
            <div className="flex h-[200px] items-center justify-center text-sm text-slate-400">Loading monthly revenue...</div>
          ) : revenueError ? (
            <div role="alert" className="flex h-[200px] items-center justify-center text-center text-sm text-red-600">{revenueError}</div>
          ) : revenueData.length === 0 ? (
            <div className="flex h-[200px] items-center justify-center text-sm text-slate-400">No monthly revenue data available.</div>
          ) : (
          <ResponsiveContainer width="100%" height={200}>
            <BarChart data={revenueData} barCategoryGap="35%" margin={{ left: -16, right: 4 }}>
              <defs>
                <linearGradient id="colorRevenue" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="0%"   stopColor="#00786F" stopOpacity={1} />
                  <stop offset="100%" stopColor="#00786F" stopOpacity={0.6} />
                </linearGradient>
              </defs>
              <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#e2e8f0" />
              <XAxis dataKey="month"  tick={{ fontSize: 11 }} tickLine={false} axisLine={false} />
              <YAxis width={45} tick={{ fontSize: 11 }} tickLine={false} axisLine={false} tickFormatter={(value) => new Intl.NumberFormat('en', { notation: 'compact', maximumFractionDigits: 1 }).format(value)} />
              <Tooltip
                contentStyle={{ background: "#fff", border: "1px solid #e2e8f0", borderRadius: 10, fontSize: 12 }}
                formatter={(value) => [`${Number(value).toLocaleString()} ${revenueCurrency}`, "Revenue"]}
              />
              <Bar dataKey="revenue" fill="url(#colorRevenue)" radius={[6, 6, 0, 0]} />
            </BarChart>
          </ResponsiveContainer>
          )}
        </div>
      </div>

      <PendingVerificationCard
        workers={pendingWorkers}
        total={pendingTotal}
        loading={loadingPending}
        error={pendingError}
        onReview={() => navigate('/admin/verification')}
      />
    </div>
  );
};

export default AdminOverview;
