import { useEffect, useMemo, useState } from 'react';
import { Building, Rows3, Search } from 'lucide-react';

const StatCard = ({ label, value, loading, change }) => (
  <div className="w-full rounded-2xl border border-slate-100/80 bg-white p-6 shadow-[0_2px_8px_-3px_rgba(0,0,0,0.05)] transition-shadow hover:shadow-md">
    <p className="mb-2 text-xs font-medium text-slate-400">{label}</p>
    <p className="text-3xl font-bold tracking-tight text-slate-900">
      {loading ? '—' : Number(value ?? 0).toLocaleString()}
    </p>
    {change !== undefined && change !== null && (
      <span className={`mt-1.5 block w-fit rounded px-1.5 py-0.5 text-[11px] font-semibold ${
        change >= 0
          ? 'bg-emerald-50/50 text-emerald-600'
          : 'bg-red-50/50 text-red-600'
      }`}>
        {change > 0 ? '+' : ''}{change}% this month
      </span>
    )}
  </div>
);

const readError = async (response) => {
  const contentType = response.headers.get('content-type') ?? '';
  if (contentType.includes('application/json')) {
    const body = await response.json();
    return body.message ?? body.detail ?? `Request failed (${response.status})`;
  }
  return (await response.text()) || `Request failed (${response.status})`;
};

const formatDate = (value) => {
  if (!value) return '—';
  const date = new Date(value);
  if (Number.isNaN(date.getTime())) return '—';

  return date.toLocaleDateString(undefined, {
    day: 'numeric',
    month: 'short',
    year: 'numeric'
  });
};

const AdminCompanies = () => {
  const [companies, setCompanies] = useState([]);
  const [searchQuery, setSearchQuery] = useState('');
  const [page, setPage] = useState(0);
  const [size, setSize] = useState(10);
  const [totalElements, setTotalElements] = useState(0);
  const [totalPages, setTotalPages] = useState(0);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [stats, setStats] = useState({
    totalCompanies: 0,
    activeCompanies: 0,
    newThisMonth: 0,
    suspendedCompanies: 0,
    monthlyGrowthPercentage: 0
  });
  const [statsLoading, setStatsLoading] = useState(true);
  const [statsError, setStatsError] = useState(null);

  useEffect(() => {
    let cancelled = false;

    const loadCompanies = async () => {
      setLoading(true);
      setError(null);

      const params = new URLSearchParams({
        page: String(page),
        size: String(size)
      });

      try {
        const response = await fetch(
          `/api/admin/companies?${params.toString()}`,
          { credentials: 'include' }
        );
        if (!response.ok) throw new Error(await readError(response));

        const data = await response.json();
        if (cancelled) return;

        setCompanies(data.content ?? []);
        setTotalElements(data.totalElements ?? 0);
        setTotalPages(data.totalPages ?? 0);
      } catch (loadError) {
        if (!cancelled) setError(loadError.message);
      } finally {
        if (!cancelled) setLoading(false);
      }
    };

    loadCompanies();
    return () => { cancelled = true; };
  }, [page, size]);

  useEffect(() => {
    let cancelled = false;

    const loadStats = async () => {
      setStatsLoading(true);
      setStatsError(null);

      try {
        const response = await fetch('/api/admin/companies/stats', {
          credentials: 'include'
        });
        if (!response.ok) throw new Error(await readError(response));

        const data = await response.json();
        if (!cancelled) setStats(data);
      } catch (loadError) {
        if (!cancelled) setStatsError(loadError.message);
      } finally {
        if (!cancelled) setStatsLoading(false);
      }
    };

    loadStats();
    return () => { cancelled = true; };
  }, []);

  const normalizedSearch = searchQuery.trim().toLowerCase();
  const filteredCompanies = useMemo(() => companies.filter((company) => {
    const searchableValues = [
      company.name,
      company.type,
      company.location,
      company.phone,
      company.size
    ];

    return searchableValues.some((value) =>
      String(value ?? '').toLowerCase().includes(normalizedSearch)
    );
  }), [companies, normalizedSearch]);

  return (
    <div className="min-h-screen space-y-4 bg-slate-50/50 p-4 sm:space-y-6 sm:p-8">
      <div className="grid grid-cols-2 gap-3 lg:grid-cols-4 lg:gap-4">
        <StatCard label="Total Companies" value={stats.totalCompanies} loading={statsLoading || Boolean(statsError)} />
        <StatCard label="Active" value={stats.activeCompanies} loading={statsLoading || Boolean(statsError)} />
        <StatCard
          label="New This Month"
          value={stats.newThisMonth}
          loading={statsLoading || Boolean(statsError)}
          change={statsLoading || statsError ? null : stats.monthlyGrowthPercentage}
        />
        <StatCard label="Suspended" value={stats.suspendedCompanies} loading={statsLoading || Boolean(statsError)} />
      </div>

      {statsError && <p className="text-xs text-red-500">{statsError}</p>}

      <div className="flex flex-col gap-4 rounded-2xl border border-slate-100 bg-white p-4 shadow-xs sm:flex-row sm:items-center sm:justify-between">
        <label className="relative block min-w-0 flex-1 sm:max-w-sm">
          <Search size={16} className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" />
          <input
            type="search"
            placeholder="Search this page by company, type, or location..."
            aria-label="Search companies on this page"
            value={searchQuery}
            onChange={(event) => setSearchQuery(event.target.value)}
            className="w-full rounded-xl border border-slate-200 bg-slate-50 py-2.5 pl-9 pr-3 text-xs text-slate-700 outline-none transition focus:border-teal-500 focus:bg-white focus:ring-2 focus:ring-teal-500/10"
          />
        </label>

        <div className="flex items-center justify-between gap-5 sm:border-l sm:border-slate-100 sm:pl-5">
          <div className="text-right">
            <p className="text-[10px] font-bold uppercase tracking-wider text-slate-400">Results</p>
            <p className="mt-1 text-sm font-semibold text-slate-700">
              {normalizedSearch
                ? `${filteredCompanies.length} on this page`
                : `${totalElements.toLocaleString()} companies`}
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
        {loading ? (
          <p className="p-8 text-center text-xs text-slate-400">Loading companies...</p>
        ) : error ? (
          <p role="alert" className="p-8 text-center text-xs text-red-600">
            Could not load companies: {error}
          </p>
        ) : (
          <div className="overflow-x-auto">
            <table className="min-w-[950px] w-full border-collapse text-left">
              <thead className="border-b border-slate-100 bg-slate-50 text-[10px] font-bold uppercase tracking-wider text-slate-400">
                <tr>
                  <th className="p-4 pl-6">Company</th>
                  <th className="p-4">Type</th>
                  <th className="p-4">Location</th>
                  <th className="p-4">Phone</th>
                  <th className="p-4">Company size</th>
                  <th className="p-4 pr-6">Created</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {filteredCompanies.length > 0 ? filteredCompanies.map((company) => (
                  <tr key={company.id} className="text-xs text-slate-600 transition-colors hover:bg-slate-50/40">
                    <td className="p-4 pl-6">
                      <div className="flex items-center gap-3">
                        <div className="text-violet-600">
                          <Building size={20} />
                        </div>
                        <div>
                          <p className="font-bold text-slate-800">{company.name || 'Unnamed company'}</p>
                          <p className="mt-0.5 text-[10px] text-slate-400">ID #{company.id}</p>
                        </div>
                      </div>
                    </td>
                    <td className="p-4 font-medium text-slate-700">{company.type || '—'}</td>
                    <td className="p-4 text-slate-500">{company.location || '—'}</td>
                    <td className="p-4 text-slate-500">{company.phone || '—'}</td>
                    <td className="p-4 text-slate-600">{company.size || '—'}</td>
                    <td className="p-4 pr-6 text-slate-500">{formatDate(company.createdAt)}</td>
                  </tr>
                )) : (
                  <tr>
                    <td colSpan={6} className="p-8 text-center text-xs text-slate-400">
                      {normalizedSearch
                        ? 'No companies on this page match your search.'
                        : 'No companies found.'}
                    </td>
                  </tr>
                )}
              </tbody>
            </table>
          </div>
        )}
      </div>

      <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <p className="text-xs text-slate-500">Page {page + 1} of {totalPages || 1}</p>
        <div className="flex justify-between gap-2 sm:justify-start">
          <button
            type="button"
            disabled={page === 0 || loading}
            onClick={() => setPage((currentPage) => currentPage - 1)}
            className="rounded-lg border border-slate-200 bg-white px-4 py-2 text-xs disabled:cursor-not-allowed disabled:opacity-40"
          >
            Previous
          </button>
          <button
            type="button"
            disabled={page + 1 >= totalPages || loading}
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

export default AdminCompanies;
