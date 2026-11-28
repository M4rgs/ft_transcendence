import { useEffect, useState } from 'react';
import {
  CheckCircle2,
  ChevronDown,
  Eye,
  ListFilter,
  Search,
  Rows3,
  ShieldX,
  X
} from 'lucide-react';

const mapWorker = (worker) => ({
  id: worker.id,
  name:
    `${worker.firstName ?? ''} ${worker.lastName ?? ''}`.trim()
    || `Worker #${worker.id}`,
  phone: worker.phone ?? '—',
  avatar:
    worker.avatar
    || `https://api.dicebear.com/7.x/avataaars/svg?seed=${worker.id}`,
  profession: worker.profession ?? 'Not provided',
  location: worker.location ?? 'Not provided',
  rating: worker.rating ?? 0,
  completedJobs: worker.completedJobs ?? 0,
  verification: worker.verified ?? 'PENDING',
  available: worker.available ?? false,
  experience: worker.experience ?? 0,
  primarySkills: worker.primarySkills ?? 'Not provided',
  createdAt: worker.createdAt
});

// ─── 2. STAT CARD COMPONENT ───
const StatCard = ({ label, value }) => {
  return (
    <div className="flex-1 min-w-fit bg-white rounded-2xl p-4 border border-slate-100/80 shadow-[0_2px_8px_-3px_rgba(0,0,0,0.05)] hover:shadow-md transition-shadow">      
      <p className="text-xs font-medium text-slate-400 mb-2 whitespace-nowrap">{label}</p>
      <p className="text-3xl font-bold text-slate-900 tracking-tight">{value}</p>
    </div>
  );
};


// ─── 4. MAIN ADMIN LAYOUT COMPONENT ───
const AdminWorkers = () => {

  const [workers, setWorkers] = useState([]);
  const [searchQuery, setSearchQuery] = useState('');
  const [status, setStatus] = useState('');
  const [page, setPage] = useState(0);
  const [size, setSize] = useState(10);
  const [totalElements, setTotalElements] = useState(0);
  const [totalPages, setTotalPages] = useState(0);

  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [stats, setStats] = useState({
    totalWorkers: 0,
    verifiedWorkers: 0,
    pendingWorkers: 0,
    rejectedWorkers: 0
  });
  const [statsLoading, setStatsLoading] = useState(true);
  const [statsError, setStatsError] = useState(null);
  const [selectedWorker, setSelectedWorker] = useState(null);
  const [rejectionReason, setRejectionReason] = useState('');
  const [verificationLoading, setVerificationLoading] = useState(false);
  const [verificationError, setVerificationError] = useState(null);
  const [refreshKey, setRefreshKey] = useState(0);

  useEffect(() => {
    const loadWorkers = async () => {
      setLoading(true);
      setError(null);

      const params = new URLSearchParams({
        page: String(page),
        size: String(size)
      });

      if (status) {
        params.set('status', status);
      }

      try {
        const response = await fetch(
          `/api/admin/workers?${params.toString()}`,
          {
            credentials: 'include'
          }
        );

        if (!response.ok) {
          throw new Error(
            `Failed to load workers (${response.status})`
          );
        }

        const data = await response.json();

        setWorkers(data.content.map(mapWorker));
        setTotalElements(data.totalElements);
        setTotalPages(data.totalPages);
      } catch (error) {
        setError(error.message);
      } finally {
        setLoading(false);
      }
    };

    loadWorkers();
  }, [page, size, status, refreshKey]);

  useEffect(() => {
    const loadStats = async () => {
      setStatsLoading(true);
      setStatsError(null);

      try {
        const response = await fetch(
          '/api/admin/verifications/stats',
          {
            credentials: 'include'
          }
        );

        if (!response.ok) {
          throw new Error(
            `Failed to load statistics (${response.status})`
          );
        }

        const data = await response.json();
        setStats(data);
      } catch (error) {
        setStatsError(error.message);
      } finally {
        setStatsLoading(false);
      }
    };

    loadStats();
  }, [refreshKey]);

  const statValue = (value) =>
    statsLoading || statsError ? '—' : value;

  const closeProfile = () => {
    if (verificationLoading) {
      return;
    }

    setSelectedWorker(null);
    setRejectionReason('');
    setVerificationError(null);
  };

  const readActionError = async (response) => {
    const contentType = response.headers.get('content-type') ?? '';

    if (contentType.includes('application/json')) {
      const body = await response.json();
      return body.message ?? `Request failed (${response.status})`;
    }

    const text = await response.text();
    return text || `Request failed (${response.status})`;
  };

  const handleVerify = async () => {
    if (!selectedWorker) {
      return;
    }

    setVerificationLoading(true);
    setVerificationError(null);

    try {
      const response = await fetch(
        `/api/admin/verifications/${selectedWorker.id}/approve`,
        {
          method: 'PATCH',
          credentials: 'include'
        }
      );

      if (!response.ok) {
        throw new Error(await readActionError(response));
      }

      setSelectedWorker(null);
      setRejectionReason('');
      setRefreshKey((current) => current + 1);
    } catch (error) {
      setVerificationError(error.message);
    } finally {
      setVerificationLoading(false);
    }
  };

  const handleReject = async () => {
    if (!selectedWorker) {
      return;
    }

    const reason = rejectionReason.trim();

    if (!reason) {
      setVerificationError('A reason is required');
      return;
    }

    setVerificationLoading(true);
    setVerificationError(null);

    try {
      const response = await fetch(
        `/api/admin/verifications/${selectedWorker.id}/reject`,
        {
          method: 'PATCH',
          headers: { 'Content-Type': 'application/json' },
          credentials: 'include',
          body: JSON.stringify({ reason })
        }
      );

      if (!response.ok) {
        throw new Error(await readActionError(response));
      }

      setSelectedWorker(null);
      setRejectionReason('');
      setRefreshKey((current) => current + 1);
    } catch (error) {
      setVerificationError(error.message);
    } finally {
      setVerificationLoading(false);
    }
  };

  const normalizedSearch = searchQuery.trim().toLowerCase();
  const filteredWorkers = workers.filter((worker) =>
    [worker.name, worker.phone, worker.profession, worker.location]
      .some((value) => value.toLowerCase().includes(normalizedSearch))
  );

  return (
    <div className="min-h-screen space-y-4 bg-slate-50/50 p-4 sm:space-y-6 sm:p-8">

      {/* ── Stat Cards Layout ── */}
      <div className="grid grid-cols-2 gap-3 lg:grid-cols-4 lg:gap-4">
        <StatCard
          label="Total Workers"
          value={statValue(stats.totalWorkers)}
        />
        <StatCard
          label="Verified Workers"
          value={statValue(stats.verifiedWorkers)}
        />
        <StatCard
          label="Pending Workers"
          value={statValue(stats.pendingWorkers)}
        />
        <StatCard
          label="Rejected Workers"
          value={statValue(stats.rejectedWorkers)}
        />
      </div>

      {statsError && (
        <p
          role="alert"
          className="text-xs text-amber-700 bg-amber-50 border border-amber-200 rounded-lg px-3 py-2"
        >
          Worker statistics are temporarily unavailable.
        </p>
      )}

      {/* Worker table controls */}
      <div className="flex flex-col gap-4 rounded-2xl border border-slate-100 bg-white p-4 shadow-xs sm:flex-row sm:items-center sm:justify-between">
        <div className="flex min-w-0 flex-1 flex-col gap-3 sm:flex-row sm:items-center">
          <label className="relative block min-w-0 flex-1 sm:max-w-sm">
            <Search
              size={16}
              className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 text-slate-400"
            />
            <input
              type="search"
              value={searchQuery}
              onChange={(event) => setSearchQuery(event.target.value)}
              placeholder="Search this page by name, phone, profession..."
              aria-label="Search workers on this page"
              className="w-full rounded-xl border border-slate-200 bg-slate-50 py-2.5 pl-9 pr-3 text-xs text-slate-700 outline-none transition focus:border-teal-500 focus:bg-white focus:ring-2 focus:ring-teal-500/10"
            />
          </label>

          <div className="flex items-center gap-3 rounded-xl border border-slate-100 bg-slate-50 px-3 py-2">
            <div className="flex h-8 w-8 shrink-0 items-center justify-center rounded-lg bg-teal-50 text-teal-600">
              <ListFilter size={16} />
            </div>

            <div>
              <p className="mb-0.5 text-[9px] font-bold uppercase tracking-wider text-slate-400">
                Verification
              </p>
              <div className="relative">
                <select
                  value={status}
                  onChange={(event) => {
                    setStatus(event.target.value);
                    setPage(0);
                  }}
                  className="min-w-32 appearance-none bg-transparent pr-6 text-xs font-semibold text-slate-700 outline-none"
                >
                  <option value="">All statuses</option>
                  <option value="PENDING">Pending</option>
                  <option value="VERIFIED">Verified</option>
                  <option value="REJECTED">Rejected</option>
                </select>
                <ChevronDown
                  size={13}
                  className="pointer-events-none absolute right-0 top-1/2 -translate-y-1/2 text-slate-400"
                />
              </div>
            </div>
          </div>
        </div>

        <div className="flex w-full items-center justify-between gap-5 sm:w-auto sm:border-l sm:border-slate-100 sm:pl-5">
          <div className="text-right">
            <p className="text-[10px] font-bold uppercase tracking-wider text-slate-400">
              Results
            </p>

            <p className="text-sm font-semibold text-slate-700 mt-1">
              {normalizedSearch
                ? `${filteredWorkers.length} of ${workers.length} on this page`
                : `${totalElements} ${totalElements === 1 ? 'worker' : 'workers'}`}
            </p>
          </div>

          <div className="flex items-center gap-2 px-3 py-2 bg-slate-50 rounded-xl border border-slate-100">
            <Rows3 size={15} className="text-slate-400" />

            <div>
              <p className="text-[9px] font-bold uppercase tracking-wider text-slate-400">
                Rows
              </p>

              <div className="relative">
                <select
                  value={size}
                  onChange={(event) => {
                    setSize(Number(event.target.value));
                    setPage(0);
                  }}
                  className="appearance-none bg-transparent pr-5 text-xs font-semibold text-slate-700 outline-none cursor-pointer"
                >
                  <option value={5}>5</option>
                  <option value={10}>10</option>
                  <option value={20}>20</option>
                </select>

                <ChevronDown
                  size={13}
                  className="absolute right-0 top-1/2 -translate-y-1/2 text-slate-400 pointer-events-none"
                />
              </div>
            </div>
          </div>
        </div>
      </div>

{/* Workers Table */}
<div className="bg-white border border-slate-100 rounded-2xl overflow-hidden shadow-xs">
  {loading ? (
    <p className="p-8 text-center text-xs text-slate-400">
      Loading workers...
    </p>
  ) : error ? (
    <p className="p-8 text-center text-xs text-red-600">
      {error}
    </p>
  ) : (
    <div className="overflow-x-auto">
      <table className="min-w-[1180px] w-full border-collapse text-left">
        <thead className="bg-slate-50 text-[10px] uppercase font-bold tracking-wider text-slate-400 border-b border-slate-100">
          <tr>
            <th className="p-4 pl-6">Worker</th>
            <th className="p-4">Profession</th>
            <th className="p-4">Location</th>
            <th className="p-4">Rating</th>
            <th className="p-4">Jobs</th>
            <th className="p-4">Experience</th>
            <th className="p-4">Verification</th>
            <th className="p-4">Availability</th>
            <th className="p-4 pr-6">Joined</th>
            <th className="w-40 p-4 pr-6 text-center">Review</th>
          </tr>
        </thead>

        <tbody className="divide-y divide-slate-100">
          {filteredWorkers.length > 0 ? (
            filteredWorkers.map((worker) => (
              <tr
                key={worker.id}
                className="text-xs text-slate-600 hover:bg-slate-50/40 transition-colors"
              >
                <td className="p-4 pl-6">
                  <div className="flex items-center gap-3">
                    <img
                      src={worker.avatar}
                      alt={worker.name}
                      className="w-9 h-9 rounded-xl object-cover bg-slate-100"
                    />

                    <div>
                      <p className="font-bold text-slate-800">
                        {worker.name}
                      </p>

                      <p className="text-[10px] text-slate-400 mt-0.5">
                        {worker.phone}
                      </p>
                    </div>
                  </div>
                </td>

                <td className="p-4 font-medium text-slate-600">
                  {worker.profession}
                </td>

                <td className="p-4 text-slate-500">
                  {worker.location}
                </td>

                <td className="p-4 font-semibold text-amber-500">
                  <span className="mr-1">★</span>
                  {worker.rating.toFixed(1)}
                </td>

                <td className="p-4 tabular-nums">
                  {worker.completedJobs}
                </td>

                <td className="p-4">
                  {worker.experience}{' '}
                  {worker.experience === 1 ? 'year' : 'years'}
                </td>

                <td className="p-4">
                  <span
                    className={`px-2.5 py-1 text-[10px] font-bold rounded-md ${
                      worker.verification === 'VERIFIED'
                        ? 'bg-emerald-50 text-emerald-600'
                        : worker.verification === 'REJECTED'
                          ? 'bg-rose-50 text-rose-600'
                          : 'bg-amber-50 text-amber-600'
                    }`}
                  >
                    {worker.verification}
                  </span>
                </td>

                <td className="p-4">
                  <span
                    className={`px-2.5 py-1 text-[10px] font-bold rounded-md ${
                      worker.verification !== 'VERIFIED'
                        ? 'bg-slate-100 text-slate-400'
                        : worker.available
                        ? 'bg-emerald-50 text-emerald-600'
                        : 'bg-slate-100 text-slate-500'
                    }`}
                  >
                    {worker.verification !== 'VERIFIED'
                      ? 'Not applicable'
                      : worker.available
                        ? 'Available'
                        : 'Unavailable'}
                  </span>
                </td>

                <td className="p-4 pr-6 text-slate-500">
                  {worker.createdAt
                    ? new Date(worker.createdAt).toLocaleDateString()
                    : '—'}
                </td>

                <td className="w-40 p-4 pr-6">
                  <div className="flex justify-center">
                    <button
                      type="button"
                      onClick={() => {
                        setSelectedWorker(worker);
                        setRejectionReason('');
                        setVerificationError(null);
                      }}
                      className="inline-flex items-center justify-center gap-1.5 min-w-32 px-3 py-2 text-xs font-semibold text-teal-700 bg-teal-50 hover:bg-teal-100 rounded-lg transition-colors"
                    >
                      <Eye size={14} />
                      Review profile
                    </button>
                  </div>
                </td>
              </tr>
            ))
          ) : (
            <tr>
              <td
                colSpan={10}
                className="p-8 text-center text-xs text-slate-400"
              >
                {normalizedSearch
                  ? 'No workers on this page match your search.'
                  : 'No workers found.'}
              </td>
            </tr>
          )}
        </tbody>
      </table>
    </div>
  )}
</div>

{/* Pagination */}
<div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
  <p className="text-xs text-slate-500">
    Page {page + 1} of {totalPages || 1}
  </p>

  <div className="flex justify-between gap-2 sm:justify-start">
    <button
      type="button"
      disabled={page === 0 || loading}
      onClick={() => setPage((current) => current - 1)}
      className="px-4 py-2 text-xs bg-white border border-slate-200 rounded-lg disabled:opacity-40 disabled:cursor-not-allowed"
    >
      Previous
    </button>

    <button
      type="button"
      disabled={page + 1 >= totalPages || loading}
      onClick={() => setPage((current) => current + 1)}
      className="px-4 py-2 text-xs bg-white border border-slate-200 rounded-lg disabled:opacity-40 disabled:cursor-not-allowed"
    >
      Next
    </button>
  </div>
</div>

{selectedWorker && (
  <div className="fixed inset-0 z-50 flex items-end sm:items-center justify-center bg-slate-950/40 p-0 sm:p-6 backdrop-blur-[2px]">
    <div
      role="dialog"
      aria-modal="true"
      aria-labelledby="worker-profile-title"
      className="w-full max-w-2xl max-h-[90vh] overflow-y-auto bg-white rounded-t-3xl sm:rounded-3xl shadow-2xl"
    >
      <div className="flex items-start justify-between p-6 border-b border-slate-100">
        <div className="flex items-center gap-4">
          <img
            src={selectedWorker.avatar}
            alt={selectedWorker.name}
            className="w-14 h-14 rounded-2xl object-cover bg-slate-100"
          />

          <div>
            <p className="text-xs font-semibold text-teal-600">
              Worker profile
            </p>
            <h2
              id="worker-profile-title"
              className="text-xl font-bold text-slate-900 mt-0.5"
            >
              {selectedWorker.name}
            </h2>
            <p className="text-xs text-slate-400 mt-1">
              {selectedWorker.profession} • {selectedWorker.location}
            </p>
          </div>
        </div>

        <button
          type="button"
          onClick={closeProfile}
          disabled={verificationLoading}
          aria-label="Close worker profile"
          className="p-2 text-slate-400 hover:text-slate-700 hover:bg-slate-100 rounded-xl transition-colors disabled:opacity-50"
        >
          <X size={18} />
        </button>
      </div>

      <div className="space-y-6 p-4 sm:p-6">
        <div className="grid grid-cols-2 sm:grid-cols-3 gap-3">
          {[
            ['Phone', selectedWorker.phone],
            ['Primary skills', selectedWorker.primarySkills],
            ['Experience', `${selectedWorker.experience} ${selectedWorker.experience === 1 ? 'year' : 'years'}`],
            ['Rating', `${selectedWorker.rating.toFixed(1)} / 5`],
            ['Completed jobs', selectedWorker.completedJobs],
            [
              'Joined',
              selectedWorker.createdAt
                ? new Date(selectedWorker.createdAt).toLocaleDateString()
                : '—'
            ]
          ].map(([label, value]) => (
            <div
              key={label}
              className="p-3.5 bg-slate-50 rounded-xl border border-slate-100"
            >
              <p className="text-[10px] font-bold uppercase tracking-wider text-slate-400">
                {label}
              </p>
              <p className="text-sm font-semibold text-slate-700 mt-1.5">
                {value}
              </p>
            </div>
          ))}
        </div>

        <div className="flex flex-wrap items-center gap-3 p-4 bg-slate-50 rounded-2xl border border-slate-100">
          <div>
            <p className="text-[10px] font-bold uppercase tracking-wider text-slate-400">
              Verification
            </p>
            <p className="text-sm font-bold text-slate-800 mt-1">
              {selectedWorker.verification}
            </p>
          </div>

          <div className="w-px h-9 bg-slate-200 mx-2" />

          <div>
            <p className="text-[10px] font-bold uppercase tracking-wider text-slate-400">
              Availability
            </p>
            <p className="text-sm font-bold text-slate-800 mt-1">
              {selectedWorker.verification !== 'VERIFIED'
                ? 'Not applicable'
                : selectedWorker.available
                  ? 'Available'
                  : 'Unavailable'}
            </p>
          </div>
        </div>

        {selectedWorker.verification !== 'REJECTED' && (
          <div className="space-y-2">
            <label
              htmlFor="verification-reason"
              className="text-xs font-bold text-slate-700"
            >
              {selectedWorker.verification === 'VERIFIED'
                ? 'Reason for revoking verification'
                : 'Reason for rejection'}
            </label>
            <textarea
              id="verification-reason"
              rows={3}
              maxLength={1000}
              value={rejectionReason}
              onChange={(event) => {
                setRejectionReason(event.target.value);
                setVerificationError(null);
              }}
              placeholder="Explain the verification decision..."
              className="w-full p-3.5 text-sm text-slate-700 bg-white border border-slate-200 rounded-xl resize-none outline-none focus:border-teal-500 focus:ring-2 focus:ring-teal-500/10"
            />
            <p className="text-right text-[10px] text-slate-400">
              {rejectionReason.length}/1000
            </p>
          </div>
        )}

        {verificationError && (
          <p
            role="alert"
            className="text-xs text-red-700 bg-red-50 border border-red-200 rounded-xl px-3 py-2"
          >
            {verificationError}
          </p>
        )}
      </div>

      <div className="flex flex-wrap items-center justify-end gap-3 p-4 pt-0 sm:p-6 sm:pt-0">
        <button
          type="button"
          onClick={closeProfile}
          disabled={verificationLoading}
          className="px-4 py-2.5 text-xs font-semibold text-slate-600 bg-white border border-slate-200 rounded-xl hover:bg-slate-50 disabled:opacity-50"
        >
          Close
        </button>

        {selectedWorker.verification !== 'REJECTED' && (
          <button
            type="button"
            onClick={handleReject}
            disabled={verificationLoading || !rejectionReason.trim()}
            className="inline-flex items-center gap-2 px-4 py-2.5 text-xs font-semibold text-rose-700 bg-rose-50 rounded-xl hover:bg-rose-100 disabled:opacity-50 disabled:cursor-not-allowed"
          >
            <ShieldX size={15} />
            {selectedWorker.verification === 'VERIFIED'
              ? 'Revoke verification'
              : 'Reject worker'}
          </button>
        )}

        {selectedWorker.verification !== 'VERIFIED' && (
          <button
            type="button"
            onClick={handleVerify}
            disabled={verificationLoading}
            className="inline-flex items-center gap-2 px-4 py-2.5 text-xs font-semibold !text-white bg-teal-600 rounded-xl hover:bg-teal-700 disabled:opacity-50 disabled:cursor-not-allowed"
          >
            <CheckCircle2 size={15} />
            Verify worker
          </button>
        )}
      </div>
    </div>
  </div>
)}

</div>
);
};

export default AdminWorkers;
