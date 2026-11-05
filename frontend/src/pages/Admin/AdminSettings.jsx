import React, { useState } from 'react';

const sections = [
  'Admin Account',
  'Security',
  'Notifications',
  'Platform Settings',
  'Roles & Permissions',
  'Audit Logs',
];

const SectionNav = ({ active, setActive }) => (
  <div className="bg-white border border-slate-100 rounded-2xl p-2 space-y-1">
    {sections.map((s) => {
      const isActive = active === s;
      return (
        <button
          key={s}
          type="button"
          onClick={() => setActive(s)}
          className={`w-full text-left px-4 py-2.5 text-sm font-semibold rounded-xl transition-colors ${
            isActive
              ? 'bg-emerald-50 !text-emerald-700'
              : 'text-slate-600 hover:bg-slate-50'
          }`}
        >
          {s}
        </button>
      );
    })}
  </div>
);

const Field = ({ label, value, readOnly = false, type = 'text' }) => (
  <div>
    <label className="block text-xs font-semibold text-slate-500 mb-1.5">
      {label}
    </label>
    <input
      type={type}
      defaultValue={value}
      readOnly={readOnly}
      className={`w-full px-4 py-2.5 text-sm border rounded-xl focus:outline-none focus:ring-2 focus:ring-emerald-500/20 focus:border-emerald-400 ${
        readOnly
          ? 'bg-slate-50 border-slate-100 text-slate-500 cursor-not-allowed'
          : 'bg-white border-slate-200 text-slate-800'
      }`}
    />
  </div>
);

const AdminAccountPanel = () => (
  <div className="bg-white border border-slate-100 rounded-2xl p-6">
    <h2 className="text-base font-bold text-slate-900 mb-6">Admin Account</h2>
    <div className="grid grid-cols-2 gap-5">
      <Field label="Name" value="Nadia El Mansouri" />
      <Field label="Email" value="nadia@moqaf.ma" type="email" />
      <Field label="Phone" value="+212 6 12 34 56 78" />
      <Field label="Role" value="Super Admin" readOnly />
    </div>
    <div className="mt-6">
      <button
        type="button"
        className="inline-flex items-center gap-2 px-4 py-2 text-xs font-semibold text-white bg-emerald-600 hover:bg-emerald-700 rounded-xl transition-colors"
      >
        Save changes
      </button>
    </div>
  </div>
);

const SecurityPanel = () => (
  <div className="bg-white border border-slate-100 rounded-2xl p-6">
    <h2 className="text-base font-bold text-slate-900 mb-6">Security</h2>
    <div className="space-y-5">
      <div className="flex items-center justify-between py-3 border-b border-slate-100">
        <div>
          <p className="text-sm font-semibold text-slate-800">
            Two-factor authentication
          </p>
          <p className="text-xs text-slate-400 mt-0.5">
            Add an extra layer of security to your account
          </p>
        </div>
        <span className="px-2.5 py-1 text-[11px] font-semibold rounded-full bg-green-50 text-green-700 border border-green-200">
          Enabled
        </span>
      </div>
      <div className="flex items-center justify-between py-3 border-b border-slate-100">
        <div>
          <p className="text-sm font-semibold text-slate-800">
            Active sessions
          </p>
          <p className="text-xs text-slate-400 mt-0.5">
            2 devices currently logged in
          </p>
        </div>
        <button
          type="button"
          className="px-3 py-1.5 text-xs font-semibold text-slate-700 bg-white border border-slate-200 rounded-lg hover:bg-slate-50"
        >
          Manage
        </button>
      </div>
      <div className="flex items-center justify-between py-3">
        <div>
          <p className="text-sm font-semibold text-slate-800">Change password</p>
          <p className="text-xs text-slate-400 mt-0.5">
            Last changed 18 days ago
          </p>
        </div>
        <button
          type="button"
          className="px-3 py-1.5 text-xs font-semibold text-slate-700 bg-white border border-slate-200 rounded-lg hover:bg-slate-50"
        >
          Update
        </button>
      </div>
    </div>
  </div>
);

const NotificationsPanel = () => (
  <div className="bg-white border border-slate-100 rounded-2xl p-6">
    <h2 className="text-base font-bold text-slate-900 mb-6">Notifications</h2>
    <div className="space-y-4">
      {[
        { label: 'New dispute opened', description: 'Email + dashboard', enabled: true },
        { label: 'Verification request', description: 'Email only', enabled: true },
        { label: 'Daily summary report', description: 'Email at 08:00', enabled: false },
        { label: 'Suspicious activity alert', description: 'Email + SMS', enabled: true },
      ].map((n) => (
        <div
          key={n.label}
          className="flex items-center justify-between py-3 border-b border-slate-100 last:border-0"
        >
          <div>
            <p className="text-sm font-semibold text-slate-800">{n.label}</p>
            <p className="text-xs text-slate-400 mt-0.5">{n.description}</p>
          </div>
          <span
            className={`w-10 h-6 rounded-full relative cursor-pointer ${
              n.enabled ? 'bg-emerald-500' : 'bg-slate-300'
            }`}
          >
            <span
              className={`absolute top-0.5 left-0.5 w-5 h-5 bg-white rounded-full shadow-sm transition-transform ${
                n.enabled ? 'translate-x-4' : 'translate-x-0'
              }`}
            />
          </span>
        </div>
      ))}
    </div>
  </div>
);

const PlaceholderPanel = ({ title }) => (
  <div className="bg-white border border-slate-100 rounded-2xl p-6">
    <h2 className="text-base font-bold text-slate-900 mb-2">{title}</h2>
    <p className="text-sm text-slate-500">
      This section is under construction.
    </p>
  </div>
);

const AdminSettings = () => {
  const [active, setActive] = useState('Admin Account');

  return (
    <div className="p-8 space-y-6 bg-slate-50/50 min-h-screen">
      <div>
        <h1 className="text-2xl font-bold text-slate-900 tracking-tight">
          Admin Settings
        </h1>
        <p className="text-sm text-slate-400 mt-0.5">
          Manage your account, security and administration permissions.
        </p>
      </div>

      <div className="grid grid-cols-12 gap-6">
        <div className="col-span-3">
          <SectionNav active={active} setActive={setActive} />
        </div>
        <div className="col-span-9">
          {active === 'Admin Account' && <AdminAccountPanel />}
          {active === 'Security' && <SecurityPanel />}
          {active === 'Notifications' && <NotificationsPanel />}
          {active === 'Platform Settings' && (
            <PlaceholderPanel title="Platform Settings" />
          )}
          {active === 'Roles & Permissions' && (
            <PlaceholderPanel title="Roles & Permissions" />
          )}
          {active === 'Audit Logs' && <PlaceholderPanel title="Audit Logs" />}
        </div>
      </div>
    </div>
  );
};

export default AdminSettings;
