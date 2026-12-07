import { useEffect, useMemo, useState } from 'react';
import { ChevronDown, ListFilter, Rows3, Search } from 'lucide-react';
import { getApiErrorMessage } from '../../services/apiError';

const STATUS_OPTIONS = [
  { value: 'NEW-REQUEST', label: 'Pending' },
  { value: 'IN-PROGRESS', label: 'In progress' },
  { value: 'COMPLETED', label: 'Completed' },
  { value: 'CANCELLED', label: 'Cancelled' }
];

const STAT_LABELS = {
  new_request: 'Pending',
  in_progress: 'In progress',
  completed: 'Completed',
  cancelled: 'Cancelled'
};

const STATUS_STYLES = {
  'NEW-REQUEST': 'bg-amber-50 text-amber-700',
  'IN-PROGRESS': 'bg-sky-50 text-sky-700',
  COMPLETED: 'bg-emerald-50 text-emerald-700',
  CANCELLED: 'bg-rose-50 text-rose-700'
};

const StatCard = ({ label, value, loading }) => (
  <div className="w-full min-w-0 rounded-2xl border border-slate-100/80 bg-white p-4 shadow-[0_2px_8px_-3px_rgba(0,0,0,0.05)] transition-shadow hover:shadow-md">
    <p className="mb-2 text-xs font-medium text-slate-400">{label}</p>
    <p className="text-3xl font-bold tracking-tight text-slate-900">
      {loading ? '—' : Number(value ?? 0).toLocaleString()}
    </p>
  </div>
);

const formatDate = (value) => {
  if (!value) return '—';
  const date = new Date(value);
  if (Number.isNaN(date.getTime())) return '—';

  return date.toLocaleString(undefined, {
    day: 'numeric',
    month: 'short',
    year: 'numeric',
    hour: '2-digit',
    minute: '2-digit'
  });
};

const AdminBookings = () => {
  const [searchQuery, setSearchQuery] = useState('');
  const [stats, setStats] = useState(null);
  const [statsLoading, setStatsLoading] = useState(true);
  const [statsError, setStatsError] = useState(null);
  const [bookings, setBookings] = useState([]);
  const [bookingsLoading, setBookingsLoading] = useState(true);
  const [bookingsError, setBookingsError] = useState(null);
  const [status, setStatus] = useState('NEW-REQUEST');
  const [page, setPage] = useState(0);
  const [size, setSize] = useState(10);
  const [totalElements, setTotalElements] = useState(0);
  const [totalPages, setTotalPages] = useState(0);

  useEffect(() => {
    let cancelled = false;

    const loadStats = async () => {
      setStatsLoading(true);
      setStatsError(null);

      try {
        const response = await fetch('/api/admin/bookings/stats', {
          credentials: 'include'
        });
        if (!response.ok) throw new Error(await getApiErrorMessage(response, 'Could not load booking statistics.'));

        const data = await response.json();
        if (!cancelled) setStats(data);
      } catch (error) {
        if (!cancelled) setStatsError(error.message);
      } finally {
        if (!cancelled) setStatsLoading(false);
      }
    };

    loadStats();
    return () => { cancelled = true; };
  }, []);

  useEffect(() => {
    let cancelled = false;

    const loadBookings = async () => {
      setBookingsLoading(true);
      setBookingsError(null);

      const params = new URLSearchParams({
        status,
        page: String(page),
        size: String(size)
      });

      try {
        const response = await fetch(
          `/api/admin/bookings?${params.toString()}`,
          { credentials: 'include' }
        );
        if (!response.ok) throw new Error(await getApiErrorMessage(response, 'Could not load bookings.'));

        const data = await response.json();
        if (cancelled) return;

        setBookings(data.content ?? []);
        setTotalElements(data.totalElements ?? 0);
        setTotalPages(data.totalPages ?? 0);
      } catch (error) {
        if (!cancelled) setBookingsError(error.message);
      } finally {
        if (!cancelled) setBookingsLoading(false);
      }
    };

    loadBookings();
    return () => { cancelled = true; };
  }, [status, page, size]);

  const normalizedSearch = searchQuery.trim().toLowerCase();
  const filteredBookings = useMemo(() => bookings.filter((booking) => {
    const searchableValues = [
      booking.id,
      booking.customerId,
      booking.customerName,
      booking.companyId,
      booking.companyName,
      booking.workerId,
      booking.workerName,
      booking.service
    ];

    return searchableValues.some((value) =>
      String(value ?? '').toLowerCase().includes(normalizedSearch)
    );
  }), [bookings, normalizedSearch]);

  return (
    <div className="min-h-screen space-y-4 bg-slate-50/50 p-4 sm:space-y-6 sm:p-8">
      <div className="grid w-full grid-cols-2 items-stretch gap-3 lg:grid-cols-4 lg:gap-4">
        {statsLoading ? (
          ['Pending', 'In progress', 'Completed', 'Cancelled'].map((label) => (
            <StatCard key={label} label={label} value={0} loading />
          ))
        ) : statsError ? (
          <p role="alert" className="rounded-lg border border-amber-200 bg-amber-50 px-3 py-2 text-xs text-amber-700">
            Could not load booking statistics: {statsError}
          </p>
        ) : (
          Object.entries(STAT_LABELS).map(([key, label]) => (
            <StatCard key={key} label={label} value={stats?.[key]} />
          ))
        )}
      </div>

      <div className="flex flex-col gap-4 rounded-2xl border border-slate-100 bg-white p-4 shadow-xs sm:flex-row sm:items-center sm:justify-between">
        <div className="flex min-w-0 flex-1 flex-col gap-3 sm:flex-row sm:items-center">
          <label className="relative block min-w-0 flex-1 sm:max-w-sm">
            <Search size={16} className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" />
            <input
              type="search"
              placeholder="Search booking, customer, company, worker, or service..."
              aria-label="Search bookings on this page"
              value={searchQuery}
              onChange={(event) => setSearchQuery(event.target.value)}
              className="w-full rounded-xl border border-slate-200 bg-slate-50 py-2.5 pl-9 pr-3 text-xs text-slate-700 outline-none focus:border-teal-500 focus:bg-white focus:ring-2 focus:ring-teal-500/10"
            />
          </label>

          <div className="flex items-center gap-3 rounded-xl border border-slate-100 bg-slate-50 px-3 py-2">
            <div className="flex h-8 w-8 shrink-0 items-center justify-center rounded-lg bg-teal-50 text-teal-600">
              <ListFilter size={16} />
            </div>
            <div>
              <p className="mb-0.5 text-[9px] font-bold uppercase tracking-wider text-slate-400">Status</p>
              <div className="relative">
                <select
                  value={status}
                  onChange={(event) => {
                    setStatus(event.target.value);
                    setPage(0);
                  }}
                  className="min-w-36 appearance-none bg-transparent pr-6 text-xs font-semibold text-slate-700 outline-none"
                >
                  {STATUS_OPTIONS.map((option) => (
                    <option key={option.value} value={option.value}>{option.label}</option>
                  ))}
                </select>
                <ChevronDown size={13} className="pointer-events-none absolute right-0 top-1/2 -translate-y-1/2 text-slate-400" />
              </div>
            </div>
          </div>
        </div>

        <div className="flex items-center gap-4 sm:border-l sm:border-slate-100 sm:pl-4">
          <div className="text-right">
            <p className="text-[10px] font-bold uppercase tracking-wider text-slate-400">Results</p>
            <p className="mt-1 text-sm font-semibold text-slate-700">
              {normalizedSearch
                ? `${filteredBookings.length} on this page`
                : `${totalElements.toLocaleString()} bookings`}
            </p>
          </div>
          <label className="flex items-center gap-2 rounded-xl border border-slate-100 bg-slate-50 px-3 py-2">
            <Rows3 size={15} className="text-slate-400" />
            <span className="text-[9px] font-bold uppercase tracking-wider text-slate-400">Rows</span>
            <select
              value={size}
              onChange={(event) => {
                setSize(Number(event.target.value));
                setPage(0);
              }}
              aria-label="Rows per page"
              className="bg-transparent text-xs font-semibold text-slate-700 outline-none"
            >
              {[10, 20, 50, 100].map((count) => (
                <option key={count} value={count}>{count}</option>
              ))}
            </select>
          </label>
        </div>
      </div>

      <div className="overflow-hidden rounded-2xl border border-slate-100 bg-white shadow-xs">
        {bookingsLoading ? (
          <p className="p-8 text-center text-xs text-slate-400">Loading bookings...</p>
        ) : bookingsError ? (
          <p role="alert" className="p-8 text-center text-xs text-red-600">
            Could not load bookings: {bookingsError}
          </p>
        ) : (
          <div className="overflow-x-auto">
            <table className="min-w-[900px] w-full border-collapse text-left">
              <thead className="border-b border-slate-100 bg-slate-50 text-[10px] font-bold uppercase tracking-wider text-slate-400">
                <tr>
                  <th className="p-4 pl-6">Booking ID</th>
                  <th className="p-4">Booked By</th>
                  <th className="p-4">Worker</th>
                  <th className="p-4">Service</th>
                  <th className="p-4">Scheduled</th>
                  <th className="p-4">Amount</th>
                  <th className="p-4 pr-6 text-center">Status</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {filteredBookings.length > 0 ? filteredBookings.map((booking) => (
                  <tr key={booking.id} className="text-xs text-slate-600 transition-colors hover:bg-slate-50/40">
                    <td className="p-4 pl-6 font-bold text-teal-700">#{booking.id}</td>
                    <td className="p-4">
                      {booking.companyId != null
                        ? (booking.companyName || `Company #${booking.companyId}`)
                        : (booking.customerName || (booking.customerId != null ? `Customer #${booking.customerId}` : '—'))}
                    </td>
                    <td className="p-4">
                      {booking.workerName || (booking.workerId != null ? `Worker #${booking.workerId}` : '—')}
                    </td>
                    <td className="p-4 font-medium text-slate-700">{booking.service || '—'}</td>
                    <td className="p-4 text-slate-500">{formatDate(booking.scheduledAt)}</td>
                    <td className="p-4 tabular-nums text-slate-600">
                      {booking.price == null
                        ? '—'
                        : `${Number(booking.price).toLocaleString()} ${booking.currency || 'MAD'}`}
                    </td>
                    <td className="p-4 pr-6 text-center">
                      <span className={`inline-block min-w-24 rounded-md px-2.5 py-1 text-[10px] font-bold ${STATUS_STYLES[booking.status] ?? 'bg-slate-100 text-slate-600'}`}>
                        {STATUS_OPTIONS.find((option) => option.value === booking.status)?.label ?? booking.status}
                      </span>
                    </td>
                  </tr>
                )) : (
                  <tr>
                    <td colSpan={7} className="p-8 text-center text-xs text-slate-400">
                      {normalizedSearch
                        ? 'No bookings on this page match your search.'
                        : 'No bookings found for this status.'}
                    </td>
                  </tr>
                )}
              </tbody>
            </table>
          </div>
        )}
      </div>

      <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <p className="text-xs text-slate-500">
          Page {page + 1} of {totalPages || 1}
        </p>
        <div className="flex justify-between gap-2 sm:justify-start">
          <button
            type="button"
            disabled={page === 0 || bookingsLoading}
            onClick={() => setPage((currentPage) => currentPage - 1)}
            className="rounded-lg border border-slate-200 bg-white px-4 py-2 text-xs disabled:cursor-not-allowed disabled:opacity-40"
          >
            Previous
          </button>
          <button
            type="button"
            disabled={page + 1 >= totalPages || bookingsLoading}
            onClick={() => setPage((currentPage) => currentPage + 1)}
            className="rounded-lg border border-slate-200 bg-white px-4 py-2 text-xs disabled:cursor-not-allowed disabled:opacity-40"
          >
            Next
          </button>
        </div>
      </div>
    </div>
  );
};

export default AdminBookings;
