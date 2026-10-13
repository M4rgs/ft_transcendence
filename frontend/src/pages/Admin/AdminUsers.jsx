import React, { useState } from 'react';
import { Eye, Ban, Check, MoreHorizontal } from 'lucide-react';

// ─── 1. REAL MOCK DATA FROM YOUR FIGMA SCREEN ───
const userStats = [
  { "Total Users": "12,840", "Active Users": "12,104", "New Users": "864", "Suspended Users": "72" }
];

const usersData = [
  { name: 'Youssef Benali', email: 'customer@moqaf.ma', role: 'Customer', phone: '+212 6 42 18 39 33', city: 'Casablanca', joined: '24 May 2026', status: 'Active', avatar: 'https://unsplash.com' },
  { name: 'Mouad El Fassi', email: 'worker@moqaf.ma', role: 'Worker', phone: '+212 6 71 54 82 11', city: 'Rabat', joined: '22 May 2026', status: 'Pending', avatar: 'https://unsplash.com' },
  { name: 'Sara Bannis', email: 'customer@moqaf.ma', role: 'Customer', phone: '+212 6 12 35 74 20', city: 'Marrakesh', joined: '18 May 2026', status: 'Active', avatar: 'https://unsplash.com' },
  { name: 'Atlas Facility SARL', email: 'company@moqaf.ma', role: 'Company', phone: '+212 5 22 44 10 16', city: 'Casablanca', joined: '12 May 2026', status: 'Active', avatar: 'https://unsplash.com' },
  { name: 'Karim Idrisi', email: 'worker@moqaf.ma', role: 'Worker', phone: '+212 6 65 29 51 37', city: 'Tangier', joined: '08 May 2026', status: 'Suspended', avatar: 'https://unsplash.com' },
];

// ─── 2. STAT CARD COMPONENT ───
const StatCard = ({ label, value }) => {
  return (
    <div className="bg-white rounded-2xl p-6 border border-slate-100/80 shadow-[0_2px_8px_-3px_rgba(0,0,0,0.05)] hover:shadow-md transition-shadow">
      <p className="text-xs font-medium text-slate-400 mb-2">{label}</p>
      <p className="text-3xl font-bold text-slate-900 tracking-tight">{value}</p>
      {label === "New Users" && (
        <span className="text-[11px] font-semibold text-emerald-600 block mt-1.5 bg-emerald-50/50 w-fit px-1.5 py-0.5 rounded">
          +18.4% this month
        </span>
      )}
    </div>
  );
};

// ─── 3. TAB NAVIGATION COMPONENT (Controlled by Parent Props) ───
const TabNavigation = ({ activeTab, setActiveTab }) => {
  const tabs = ['All', 'Customers', 'Workers', 'Companies', 'Suspended'];

  return (
    <div className="inline-flex items-center gap-1 p-1 bg-slate-100 rounded-xl">
      {tabs.map((tab) => {
        const isActive = activeTab === tab;
        return (
          <button
            key={tab}
            type="button"
            onClick={() => setActiveTab(tab)}
            className={`px-4 py-1.5 text-xs font-semibold rounded-lg transition-all duration-200 ${
              isActive
                ? 'bg-white text-teal-700 shadow-xs border border-slate-200/30'
                : 'text-slate-500 hover:text-slate-800'
            }`}
          >
            {tab}
          </button>
        );
      })}
    </div>
  );
};

// ─── 4. MAIN ADMIN LAYOUT COMPONENT ───
const AdminUsers = () => {
  const statsObject = userStats[0];
  const [activeTab, setActiveTab] = useState('All');
  const [searchQuery, setSearchQuery] = useState('');

  // Filtering data based on active tab select and text search input matching
  const filteredUsers = usersData.filter((user) => {
    const matchesTab = 
      activeTab === 'All' || 
      activeTab === `${user.role}s` || 
      (activeTab === 'Suspended' && user.status === 'Suspended');
      
    const matchesSearch = user.name.toLowerCase().includes(searchQuery.toLowerCase()) || 
                          user.email.toLowerCase().includes(searchQuery.toLowerCase());

    return matchesTab && matchesSearch;
  });

  return (
    <div className="p-8 space-y-6 bg-slate-50/50 min-h-screen">
      
      {/* Page Top Header Bar */}
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold text-slate-900 tracking-tight">Users</h1>
          <p className="text-sm text-slate-400 mt-0.5">Manage every account across the MOQAF marketplace.</p>
        </div>
        <button className="bg-teal-700 hover:bg-teal-800 text-white font-medium text-xs px-4 py-2 rounded-xl shadow-sm transition-colors">
          + Add user
        </button>
      </div>

      {/* ── Stat Cards Layout ── */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        {Object.entries(statsObject).map(([label, value]) => (
          <StatCard key={label} label={label} value={value} />
        ))}
      </div>

      {/* ── Separated Tab Navigation row ── */}
      <TabNavigation activeTab={activeTab} setActiveTab={setActiveTab} />

      {/* ── Table Filter Strip ── */}
      <div className="flex flex-wrap items-center gap-3">
        <input
          type="text"
          placeholder="Search users..."
          value={searchQuery}
          onChange={(e) => setSearchQuery(e.target.value)}
          className="px-4 py-2 text-xs bg-white border border-slate-200 rounded-xl w-64 focus:outline-none focus:border-teal-600 shadow-2xs"
        />
        <select className="px-3 py-2 text-xs bg-white border border-slate-200 rounded-xl text-slate-500 focus:outline-none">
          <option>All roles</option>
        </select>
        <select className="px-3 py-2 text-xs bg-white border border-slate-200 rounded-xl text-slate-500 focus:outline-none">
          <option>All cities</option>
        </select>
        <select className="px-3 py-2 text-xs bg-white border border-slate-200 rounded-xl text-slate-500 focus:outline-none">
          <option>All statuses</option>
        </select>
        <select className="px-3 py-2 text-xs bg-white border border-slate-200 rounded-xl text-slate-500 focus:outline-none">
          <option>Date joined</option>
        </select>
      </div>

      {/* ── Main Data View Area Table ── */}
      <div className="bg-white border border-slate-100 rounded-2xl overflow-hidden shadow-xs">
        <table className="w-full text-left border-collapse">
          <thead className="bg-slate-50 text-[10px] uppercase font-bold tracking-wider text-slate-400 border-b border-slate-100">
            <tr>
              <th className="p-4 pl-6">User</th>
              <th className="p-4">Role</th>
              <th className="p-4">Phone</th>
              <th className="p-4">Location</th>
              <th className="p-4">Joined</th>
              <th className="p-4">Status</th>
              <th className="p-4 pr-6 text-right">Actions</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-100">
            {filteredUsers.length > 0 ? (
              filteredUsers.map((user) => (
                <tr key={user.name} className="text-xs text-slate-600 hover:bg-slate-50/40 transition-colors">
                  <td className="p-4 pl-6">
                    <div className="flex items-center gap-3">
                      <img src={user.avatar} className="w-9 h-9 rounded-xl object-cover bg-slate-100" alt="" />
                      <div>
                        <p className="font-bold text-slate-800">{user.name}</p>
                        <p className="text-[10px] text-slate-400 mt-0.5">{user.email}</p>
                      </div>
                    </div>
                  </td>
                  <td className="p-4 align-middle font-medium text-slate-700">{user.role}</td>
                  <td className="p-4 align-middle tabular-nums text-slate-500">{user.phone}</td>
                  <td className="p-4 align-middle text-slate-600">{user.city}</td>
                  <td className="p-4 align-middle text-slate-500">{user.joined}</td>
                  <td className="p-4 align-middle">
                    <span className={`px-2 py-0.5 text-[10px] font-bold rounded-md ${
                      user.status === 'Active' ? 'bg-emerald-50 text-emerald-600' :
                      user.status === 'Pending' ? 'bg-amber-50 text-amber-600' : 'bg-red-50 text-red-600'
                    }`}>
                      {user.status}
                    </span>
                  </td>
                  <td className="p-4 pr-6 align-middle">
                    <div className="flex justify-end gap-0.5 text-slate-400">
                      <button type="button" className="p-2 hover:text-teal-700 transition-colors">
                        <Eye size={15} />
                      </button>
                      <button type="button" className="p-2 hover:text-red-600 transition-colors">
                        {user.status === 'Suspended' ? <Check size={15} /> : <Ban size={15} />}
                      </button>
                      <button type="button" className="p-2 hover:text-slate-700 transition-colors">
                        <MoreHorizontal size={15} />
                      </button>
                    </div>
                  </td>
                </tr>
              ))
            ) : (
              <tr>
                <td colSpan={7} className="p-8 text-center text-slate-400 text-xs">
                  No accounts found matching current filtering rules.
                </td>
              </tr>
            )}
          </tbody>
        </table>
      </div>

    </div>
  );
};

export default AdminUsers;