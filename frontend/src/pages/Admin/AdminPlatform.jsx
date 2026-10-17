import React, { useState } from 'react';
import { Save, CheckCircle2 } from 'lucide-react';

const stats = [
  { label: 'Active Users', value: '9,684' },
  { label: 'Active Workers', value: '2,784' },
  { label: 'Active Companies', value: '472' },
  { label: 'Bookings Today', value: '418' },
  { label: 'Open Disputes', value: '18' },
];

const initialRules = [
  { key: 'booking', title: 'Booking Rules', description: 'Require confirmation and payment authorization', enabled: true },
  { key: 'cancellation', title: 'Cancellation Rules', description: '24-hour cancellation window', enabled: true },
  { key: 'reliability', title: 'Reliability Rules', description: 'Suspend below 65% reliability', enabled: true },
  { key: 'review', title: 'Review Rules', description: '14-day review period', enabled: false },
  { key: 'worker', title: 'Worker Verification Rules', description: 'Identity and professional proof required', enabled: true },
];

const Toggle = ({ on, onChange }) => (
  <button
    type="button"
    onClick={onChange}
    className={`relative w-10 h-6 rounded-full transition-colors ${
      on ? 'bg-emerald-500' : 'bg-slate-300'
    }`}
  >
    <span
      className={`absolute top-0.5 left-0.5 w-5 h-5 bg-white rounded-full shadow-sm transition-transform ${
        on ? 'translate-x-4' : 'translate-x-0'
      }`}
    />
  </button>
);

const healthRows = [
  { label: 'API latency', value: '118 ms' },
  { label: 'Chat delivery', value: '99.9%' },
  { label: 'Payment success', value: '98.7%' },
  { label: 'Map updates', value: 'Live', accent: 'text-emerald-400' },
];

const auditLog = [
  { admin: 'Nadia Admin', action: 'Approved verification', date: '24 May · 14:32', target: 'Mouad El Fassi', details: 'Identity and certificate validated' },
  { admin: 'Omar Moderator', action: 'Flagged review', date: '24 May · 13:18', target: 'Review #R-1842', details: 'Duplicate content investigation' },
  { admin: 'Sara Super', action: 'Suspended worker', date: '24 May · 11:05', target: 'Karim B.', details: 'Repeated no-show pattern' },
  { admin: 'Nadia Admin', action: 'Refunded booking', date: '24 May · 09:42', target: 'MQ-20445', details: 'Dispute D-1023 resolved in favor of customer' },
  { admin: 'Omar Moderator', action: 'Edited company', date: '23 May · 18:20', target: 'Hassan Electric', details: 'Updated license document' },
];

const AdminPlatform = () => {
  const [rules, setRules] = useState(initialRules);

  return (
    <div className="p-8 space-y-6 bg-slate-50/50 min-h-screen">
      {/* Header */}
      <div>
        <h1 className="text-2xl font-bold text-slate-900 tracking-tight">
          Platform
        </h1>
        <p className="text-sm text-slate-400 mt-0.5">
          Control global rules and monitor marketplace health.
        </p>
      </div>

      {/* Top stats row */}
      <div className="grid grid-cols-5 gap-4">
        {stats.map((s) => (
          <div
            key={s.label}
            className="bg-white border border-slate-100 rounded-2xl p-5"
          >
            <p className="text-xs text-slate-400 mb-1.5">{s.label}</p>
            <p className="text-2xl font-bold text-slate-900">{s.value}</p>
          </div>
        ))}
      </div>

      {/* Main grid */}
      <div className="grid grid-cols-12 gap-6">
        {/* Platform Configuration */}
        <div className="col-span-8 bg-white border border-slate-100 rounded-2xl p-6">
          <h2 className="text-base font-bold text-slate-900 mb-5">
            Platform Configuration
          </h2>
          <div className="divide-y divide-slate-100">
            {rules.map((r) => (
              <div
                key={r.key}
                className="flex items-center justify-between py-4 first:pt-0 last:pb-0"
              >
                <div>
                  <p className="text-sm font-semibold text-slate-900">
                    {r.title}
                  </p>
                  <p className="text-xs text-slate-400 mt-0.5">
                    {r.description}
                  </p>
                </div>
                <Toggle
                  on={r.enabled}
                  onChange={() =>
                    setRules((prev) =>
                      prev.map((p) =>
                        p.key === r.key ? { ...p, enabled: !p.enabled } : p
                      )
                    )
                  }
                />
              </div>
            ))}
          </div>
          <div className="mt-6">
            <button
              type="button"
              className="inline-flex items-center gap-2 px-4 py-2 text-xs font-semibold text-white bg-emerald-600 hover:bg-emerald-700 rounded-xl transition-colors"
            >
              <Save className="w-3.5 h-3.5" />
              Save configuration
            </button>
          </div>
        </div>

        {/* Marketplace health */}
        <div className="col-span-4 bg-slate-900 text-white rounded-2xl p-6">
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
        <div className="p-6 pb-4">
          <h2 className="text-base font-bold text-slate-900">Audit Log</h2>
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
              {auditLog.map((row, i) => (
                <tr key={i} className="hover:bg-slate-50/50 transition-colors">
                  <td className="px-6 py-4 text-sm font-medium text-slate-800">
                    {row.admin}
                  </td>
                  <td className="px-6 py-4 text-sm text-slate-700">
                    {row.action}
                  </td>
                  <td className="px-6 py-4 text-sm text-slate-500">
                    {row.date}
                  </td>
                  <td className="px-6 py-4 text-sm text-slate-700">
                    {row.target}
                  </td>
                  <td className="px-6 py-4 text-sm text-slate-500 max-w-xs">
                    {row.details}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
};

export default AdminPlatform;
