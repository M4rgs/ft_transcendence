import { useState, useEffect } from 'react';
import { CheckCircle2 } from 'lucide-react';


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
    <div className="p-8 space-y-6 bg-slate-50/50 min-h-screen">
      {/* Header */}
      <div>
        <h1 className="text-2xl font-bold text-slate-900 tracking-tight">
          Platform
        </h1>
        <p className="text-sm text-slate-400 mt-0.5">
          Monitor marketplace health and administrative activity.
        </p>
      </div>

      {/* Top stats row */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-4">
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
        <div className="col-span-12 bg-slate-900 text-white rounded-2xl p-6">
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
      <div className="bg-white border border-slate-100 rounded-2xl overflow-hidden">
        <div className="p-6 space-y-4">
          <div className="flex items-center justify-between">
            <div>
              <h2 className="text-base font-bold text-slate-900">
                Audit Log
              </h2>

              <p className="mt-1 text-xs text-slate-400">
                {auditTotalElements} recorded actions
              </p>
            </div>
          </div>

          <div className="flex flex-col gap-3 sm:flex-row sm:items-center">
            <select
              value={auditAction}
              onChange={(event) => {
                setAuditAction(event.target.value);
                setAuditPage(0);
              }}
              className="w-full rounded-xl border border-slate-200 bg-white px-4 py-2.5 text-sm text-slate-700 outline-none transition focus:border-teal-500 focus:ring-2 focus:ring-teal-100 sm:w-auto"
            >
              <option value="">All actions</option>
              <option value="BAN_USER">Ban user</option>
              <option value="UNBAN_USER">Unban user</option>
              <option value="APPROVE_VERIFICATION">
                Approve verification
              </option>
              <option value="REJECT_VERIFICATION">
                Reject verification
              </option>
            </select>

            <select
              value={auditTargetType}
              onChange={(event) => {
                setAuditTargetType(event.target.value);
                setAuditPage(0);
              }}
              className="w-full rounded-xl border border-slate-200 bg-white px-4 py-2.5 text-sm text-slate-700 outline-none transition focus:border-teal-500 focus:ring-2 focus:ring-teal-100 sm:w-auto"
            >
              <option value="">All target types</option>
              <option value="user">Users</option>
              <option value="worker">Workers</option>
            </select>

            <select
              value={auditSize}
              onChange={(event) => {
                setAuditSize(Number(event.target.value));
                setAuditPage(0);
              }}
              className="w-full rounded-xl border border-slate-200 bg-white px-4 py-2.5 text-sm text-slate-700 outline-none transition focus:border-teal-500 focus:ring-2 focus:ring-teal-100 sm:ml-auto sm:w-auto"
            >
              <option value={5}>5 per page</option>
              <option value={10}>10 per page</option>
              <option value={20}>20 per page</option>
            </select>
          </div>
        </div>
        <div className="overflow-x-auto">
          <table className="w-full">
            <thead>
              <tr className="border-y border-slate-100 bg-slate-50/50">
                <th className="text-left text-[11px] font-semibold text-slate-500 uppercase tracking-wider px-6 py-3">
                  Admin
                </th>
                <th className="text-left text-[11px] font-semibold text-slate-500 uppercase tracking-wider px-6 py-3">
                  Action
                </th>
                <th className="text-left text-[11px] font-semibold text-slate-500 uppercase tracking-wider px-6 py-3">
                  Date
                </th>
                <th className="text-left text-[11px] font-semibold text-slate-500 uppercase tracking-wider px-6 py-3">
                  Target
                </th>
                <th className="text-left text-[11px] font-semibold text-slate-500 uppercase tracking-wider px-6 py-3">
                  Details
                </th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-50">
              {loadingAudit ? (
                <tr>
                  <td
                    colSpan={5}
                    className="px-6 py-8 text-center text-sm text-slate-400"
                  >
                    Loading audit logs...
                  </td>
                </tr>
              ) : auditError ? (
                <tr>
                  <td
                    colSpan={5}
                    className="px-6 py-8 text-center text-sm text-red-600"
                  >
                    Error: {auditError}
                  </td>
                </tr>
              ) : auditLogs.length === 0 ? (
                <tr>
                  <td
                    colSpan={5}
                    className="px-6 py-8 text-center text-sm text-slate-400"
                  >
                    No audit actions recorded.
                  </td>
                </tr>
              ) : (
                auditLogs.map((row) => (
                  <tr
                    key={row.id}
                    className="hover:bg-slate-50/50 transition-colors"
                  >
                    <td className="px-6 py-4 text-sm font-medium text-slate-800">
                      Admin #{row.adminId}
                    </td>
                    <td className="px-6 py-4 text-sm text-slate-700">
                      {row.action.replaceAll('_', ' ')}
                    </td>
                    <td className="px-6 py-4 text-sm text-slate-500">
                      {new Date(row.createdAt).toLocaleString()}
                    </td>
                    <td className="px-6 py-4 text-sm text-slate-700">
                      {row.targetType} #{row.targetId}
                    </td>
                    <td className="px-6 py-4 text-sm text-slate-500 max-w-xs">
                      {row.reason || '—'}
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>

        <div className="flex flex-col gap-3 border-t border-slate-100 px-6 py-4 sm:flex-row sm:items-center sm:justify-between">
          <p className="text-sm text-slate-500">
            Page {auditPage + 1} of {auditTotalPages || 1}
          </p>

          <div className="flex items-center gap-2">
            <button
              type="button"
              disabled={auditPage === 0 || loadingAudit}
              onClick={() =>
                setAuditPage((currentPage) => currentPage - 1)
              }
              className="rounded-lg border border-slate-200 bg-white px-4 py-2 text-sm font-medium text-slate-700 transition hover:bg-slate-50 disabled:cursor-not-allowed disabled:opacity-40"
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
              className="rounded-lg border border-slate-200 bg-white px-4 py-2 text-sm font-medium text-slate-700 transition hover:bg-slate-50 disabled:cursor-not-allowed disabled:opacity-40"
            >
              Next
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};

export default AdminPlatform;
