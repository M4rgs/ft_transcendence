import { useState, useEffect } from 'react';
import { CheckCircle2, ChevronDown, ListFilter, Rows3 } from 'lucide-react';


const mapPlatformStats = (data) => [
  { label: 'Total Users', value: data.totalUsers },
  { label: 'Active Users', value: data.activeUsers },
  { label: 'Active Workers', value: data.activeWorkers },
  { label: 'Active Customers', value: data.activeCustomers },
  { label: 'Active Companies', value: data.activeCompanies },
];


const healthRows = [
  { label: 'API latency', value: '118 ms' },
  { label: 'Chat delivery', value: '99.9%' },
  { label: 'Payment success', value: '98.7%' },
  { label: 'Map updates', value: 'Live', accent: 'text-emerald-400' },
];


const AdminPlatform = () => {
  const [auditLogs, setAuditLogs] = useState([]);
  const [auditSize, setAuditSize] = useState(10);
  const [auditPage, setAuditPage] = useState(0);
  const [auditTargetType, setAuditTargetType] = useState('');
  const [auditAction, setAuditAction] = useState('');

  const [auditTotalElements, setAuditTotalElements] = useState(0);
  const [auditTotalPages, setAuditTotalPages] = useState(0);
  const [auditError, setAuditError] = useState(null);
  const [loadingAudit, setLoadingAudit] = useState(true);

  const [platformStats, setPlatformStats] = useState([]);
  const [loadingStats, setLoadingStats] = useState(true);
  const [statsError, setStatsError] = useState(null);

 useEffect(() => {
    const loadPlatformStats = async () => {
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
        setPlatformStats(mapPlatformStats(data));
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
    loadPlatformStats();
  }, []);

  useEffect(() => {
    const loadAuditLogs = async () => {
      setLoadingAudit(true);
      setAuditError(null);

      const params = new URLSearchParams({
        page: String(auditPage),
        size: String(auditSize)
      });

      if (auditAction) {
        params.set('action', auditAction);
      }

      if (auditTargetType) {
        params.set('targetType', auditTargetType);
      }

      try {
        const response = await fetch(
          `/api/admin/platform/audit-logs?${params.toString()}`,
          {
            credentials: 'include'
          }
        );

        if (!response.ok) {
          throw new Error(
            `Failed to load audit logs (${response.status})`
          );
        }

        const data = await response.json();

        setAuditLogs(data.content);
        setAuditTotalElements(data.totalElements);
        setAuditTotalPages(data.totalPages);
      } catch (error) {
        setAuditError(error.message);
      } finally {
        setLoadingAudit(false);
      }
    };
    loadAuditLogs();
  }, [auditPage, auditSize, auditAction, auditTargetType]
);


  return (
    <div className="min-h-screen space-y-4 bg-slate-50/50 p-4 sm:space-y-6 sm:p-8">

      {/* Top stats row */}
      <div className="grid grid-cols-2 gap-3 lg:grid-cols-5 lg:gap-4">
          {loadingStats ? (
            <p className="sm:col-span-2 lg:col-span-5 py-8 text-center text-sm text-slate-400">
              Loading platform statistics...
            </p>
          ) : statsError ? (
            <p className="sm:col-span-2 lg:col-span-5 py-8 text-center text-sm text-red-600">
              Error: {statsError}
            </p>
          ) : (
            platformStats.map((stat) => (
              <div
                key={stat.label}
                className="bg-white border border-slate-100 rounded-2xl p-5"
              >
                <p className="text-xs text-slate-400 mb-1.5">{stat.label}</p>
                <p className="text-2xl font-bold text-slate-900">{stat.value}</p>
              </div>
            ))
          )}
      </div>

      {/* Main grid */}
      <div className="grid grid-cols-12 gap-6">
        {/* Marketplace health */}
        <div className="col-span-12 rounded-2xl bg-slate-900 p-4 text-white sm:p-6">
          <p className="text-xs text-slate-400 mb-1">Marketplace health</p>
          <p className="text-5xl font-bold tracking-tight mt-1">99.97%</p>
          <p className="text-xs text-emerald-400 mt-2 inline-flex items-center gap-1.5">
            <CheckCircle2 className="w-3.5 h-3.5" />
            All systems operational
          </p>

          <div className="mt-8 space-y-3">
            {healthRows.map((row) => (
              <div
                key={row.label}
                className="flex items-center justify-between py-2 border-b border-slate-800 last:border-0"
              >
                <span className="text-xs text-slate-400">{row.label}</span>
                <span
                  className={`text-sm font-semibold ${
                    row.accent || 'text-white'
                  }`}
                >
                  {row.value}
                </span>
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* Audit Log */}
      <div className="flex items-center justify-between">
        <h2 className="text-base font-bold text-slate-900">Audit Log</h2>
      </div>

      <div className="flex flex-col gap-4 rounded-2xl border border-slate-100 bg-white p-4 shadow-xs sm:flex-row sm:items-center sm:justify-between">
            <div className="flex min-w-0 flex-1 flex-col gap-3 sm:flex-row sm:items-center">
              <div className="flex items-center gap-3 rounded-xl border border-slate-100 bg-slate-50 px-3 py-2">
                <div className="flex h-8 w-8 shrink-0 items-center justify-center rounded-lg bg-teal-50 text-teal-600">
                  <ListFilter size={16} />
                </div>
                <div className="min-w-0 flex-1">
                  <p className="mb-0.5 text-[9px] font-bold uppercase tracking-wider text-slate-400">
                    Action
                  </p>
                  <div className="relative">
                    <select
                      value={auditAction}
                      onChange={(event) => {
                        setAuditAction(event.target.value);
                        setAuditPage(0);
                      }}
                      className="w-full min-w-36 appearance-none bg-transparent pr-6 text-xs font-semibold text-slate-700 outline-none"
                    >
                      <option value="">All actions</option>
                      <option value="BAN_USER">Ban user</option>
                      <option value="UNBAN_USER">Unban user</option>
                      <option value="APPROVE_VERIFICATION">Approve verification</option>
                      <option value="REJECT_VERIFICATION">Reject verification</option>
                    </select>
                    <ChevronDown
                      size={13}
                      className="pointer-events-none absolute right-0 top-1/2 -translate-y-1/2 text-slate-400"
                    />
                  </div>
                </div>
              </div>

              <div className="flex items-center gap-3 rounded-xl border border-slate-100 bg-slate-50 px-3 py-2">
                <div className="flex h-8 w-8 shrink-0 items-center justify-center rounded-lg bg-teal-50 text-teal-600">
                  <ListFilter size={16} />
                </div>
                <div className="min-w-0 flex-1">
                  <p className="mb-0.5 text-[9px] font-bold uppercase tracking-wider text-slate-400">
                    Target type
                  </p>
                  <div className="relative">
                    <select
                      value={auditTargetType}
                      onChange={(event) => {
                        setAuditTargetType(event.target.value);
                        setAuditPage(0);
                      }}
                      className="w-full min-w-32 appearance-none bg-transparent pr-6 text-xs font-semibold text-slate-700 outline-none"
                    >
                      <option value="">All target types</option>
                      <option value="user">Users</option>
                      <option value="worker">Workers</option>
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
                <p className="mt-1 text-sm font-semibold text-slate-700">
                  {auditTotalElements} {auditTotalElements === 1 ? 'action' : 'actions'}
                </p>
              </div>

              <div className="flex items-center gap-2 rounded-xl border border-slate-100 bg-slate-50 px-3 py-2">
                <Rows3 size={15} className="text-slate-400" />
                <div>
                  <p className="text-[9px] font-bold uppercase tracking-wider text-slate-400">
                    Rows
                  </p>
                  <div className="relative">
                    <select
                      value={auditSize}
                      onChange={(event) => {
                        setAuditSize(Number(event.target.value));
                        setAuditPage(0);
                      }}
                      className="appearance-none bg-transparent pr-5 text-xs font-semibold text-slate-700 outline-none"
                      aria-label="Audit log rows per page"
                    >
                      <option value={5}>5</option>
                      <option value={10}>10</option>
                      <option value={20}>20</option>
                    </select>
                    <ChevronDown
                      size={13}
                      className="pointer-events-none absolute right-0 top-1/2 -translate-y-1/2 text-slate-400"
                    />
                  </div>
                </div>
              </div>
            </div>
      </div>

      <div className="overflow-x-auto rounded-2xl border border-slate-100 bg-white shadow-xs">
          <table className="min-w-[760px] w-full border-collapse text-left">
            <thead className="border-b border-slate-100 bg-slate-50 text-[10px] font-bold uppercase tracking-wider text-slate-400">
              <tr>
                <th className="p-4 pl-6">
                  Admin
                </th>
                <th className="p-4">
                  Action
                </th>
                <th className="p-4">
                  Date
                </th>
                <th className="p-4">
                  Target
                </th>
                <th className="p-4 pr-6">
                  Details
                </th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {loadingAudit ? (
                <tr>
                  <td
                    colSpan={5}
                    className="p-8 text-center text-xs text-slate-400"
                  >
                    Loading audit logs...
                  </td>
                </tr>
              ) : auditError ? (
                <tr>
                  <td
                    colSpan={5}
                    className="p-8 text-center text-xs text-red-600"
                  >
                    Error: {auditError}
                  </td>
                </tr>
              ) : auditLogs.length === 0 ? (
                <tr>
                  <td
                    colSpan={5}
                    className="p-8 text-center text-xs text-slate-400"
                  >
                    No audit actions recorded.
                  </td>
                </tr>
              ) : (
                auditLogs.map((row) => (
                  <tr
                    key={row.id}
                    className="text-xs text-slate-600 transition-colors hover:bg-slate-50/40"
                  >
                    <td className="p-4 pl-6 font-bold text-slate-800">
                      Admin #{row.adminId}
                    </td>
                    <td className="p-4 font-medium text-slate-700">
                      {row.action.replaceAll('_', ' ')}
                    </td>
                    <td className="p-4 text-slate-500">
                      {new Date(row.createdAt).toLocaleString()}
                    </td>
                    <td className="p-4 text-slate-700">
                      {row.targetType} #{row.targetId}
                    </td>
                    <td className="max-w-xs truncate p-4 pr-6 text-slate-500">
                      {row.reason || '—'}
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>

      <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
          <p className="text-xs text-slate-500">
            Page {auditPage + 1} of {auditTotalPages || 1}
          </p>

          <div className="flex items-center gap-2">
            <button
              type="button"
              disabled={auditPage === 0 || loadingAudit}
              onClick={() =>
                setAuditPage((currentPage) => currentPage - 1)
              }
              className="rounded-lg border border-slate-200 bg-white px-4 py-2 text-xs font-medium text-slate-600 transition hover:bg-slate-50 disabled:cursor-not-allowed disabled:opacity-40"
            >
              Previous
            </button>

            <button
              type="button"
              disabled={
                loadingAudit ||
                auditTotalPages === 0 ||
                auditPage + 1 >= auditTotalPages
              }
              onClick={() =>
                setAuditPage((currentPage) => currentPage + 1)
              }
              className="rounded-lg border border-slate-200 bg-white px-4 py-2 text-xs font-medium text-slate-600 transition hover:bg-slate-50 disabled:cursor-not-allowed disabled:opacity-40"
            >
              Next
            </button>
          </div>
      </div>
    </div>
  );
};

export default AdminPlatform;
