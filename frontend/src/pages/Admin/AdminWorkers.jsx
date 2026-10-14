import React, { useState } from 'react';
import { Eye, Ban, Check, MoreHorizontal, Phone } from 'lucide-react';

const userStats = [
  { "Total Workers": "12,840", "Verified Workers": "12,104", "Pending Verification": "864", "Active Workers" : "2784", "Suspended Workers": "61" }
];

const usersData = [
  { name: 'Youssef Benali', Profession: 'Electrician', city: 'Casablanca', Rating: '4.9', Reliability : "97%",Jobs : "248", status: 'Active', avatar: 'https://unsplash.com' },
  { name: 'Mouad El Fassi', Profession: 'Plumber', city: 'Rabat', Rating: '4.8', Reliability : "94%",Jobs : "186", status: 'Pending', avatar: 'https://unsplash.com' },
  { name: 'Sara Bannis', Profession: 'Carpenter', city: 'Marrakesh', Rating: '4.7', Reliability : "91%",Jobs : "143", status: 'Active', avatar: 'https://unsplash.com' },
  { name: 'Atlas Facility SARL', Profession: 'Painter', city: 'Casablanca', Reliability : "87%",Jobs : "119", Rating: '4.6', status: 'Active', avatar: 'https://unsplash.com' },
];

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
  const statsObject = userStats[0];
  const [searchQuery, setSearchQuery] = useState('');

  // Filtering data based on active tab select and text search input matching
  const filteredUsers = usersData.filter((user) => {
      
    const matchesSearch = user.name.toLowerCase().includes(searchQuery.toLowerCase()) || 
                          user.Profession.toLowerCase().includes(searchQuery.toLowerCase());

    return matchesSearch;
  });

  return (
    <div className="p-8 space-y-6 bg-slate-50/50 min-h-screen">
      
      {/* Page Top Header Bar */}
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold text-slate-900 tracking-tight">Workers</h1>
          <p className="text-sm text-slate-400 mt-0.5">Monitor professional quality, verification and marketplace availability.</p>
        </div>
      </div>

      {/* ── Stat Cards Layout ── */}
      <div className="flex flex-nowrap items-stretch gap-4 w-full overflow-x-auto pb-3">
        {Object.entries(statsObject).map(([label, value]) => (
          <StatCard key={label} label={label} value={value} />
        ))}
      </div>

      {/* ── Table Filter Strip ── */}
      <div className="inline-flex w-full items-center gap-2 p-2 bg-white rounded-xl border border-slate-200">
        <input
          type="text"
          placeholder="Search users..."
          value={searchQuery}
          onChange={(e) => setSearchQuery(e.target.value)}
          className="px-4 py-2 text-xs bg-[#f4f5f8] border border-slate-200 rounded-xl w-120 focus:outline-none focus:border-teal-600 shadow-2xs"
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
        <th className="p-4 pl-6">Worker</th>
        <th className="p-4">Profession</th>
        <th className="p-4">City</th>
        <th className="p-4">Rating</th>
        <th className="p-4">Reliability</th>
        <th className="p-4">Jobs</th>
        <th className="p-4">Verification</th>
        <th className="p-4 text-center">Status</th>
        <th className="p-4 pr-6 text-right">Actions</th>
      </tr>
    </thead>
    <tbody className="divide-y divide-slate-100">
      {filteredUsers.length > 0 ? (
        filteredUsers.map((user) => (
          <tr key={user.name} className="text-xs text-slate-600 hover:bg-slate-50/40 transition-colors">
            {/* Worker Avatar & Name */}
            <td className="p-4 pl-6">
              <div className="flex items-center gap-3">
                <img src={user.avatar} className="w-9 h-9 rounded-xl object-cover bg-slate-100" alt="" />
                <p className="font-bold text-slate-800">{user.name}</p>
              </div>
            </td>

            {/* Profession */}
            <td className="p-4 align-middle font-medium text-slate-500">{user.Profession}</td>

            {/* City */}
            <td className="p-4 align-middle text-slate-500">{user.city}</td>

            {/* Rating */}
            <td className="p-4 align-middle font-semibold text-amber-500">
              <span className="mr-1">★</span>{user.Rating}
            </td>

            {/* Reliability */}
            <td className="p-4 align-middle font-bold text-indigo-600">{user.Reliability}</td>

            {/* Jobs */}
            <td className="p-4 align-middle tabular-nums text-slate-500">{user.Jobs}</td>

            {/* Verification */}
            <td className="p-4 align-middle">
              <span className={`px-2.5 py-1 text-[10px] font-bold rounded-md ${
                user.status === 'Pending' 
                  ? 'bg-amber-50 text-amber-600' 
                  : 'bg-emerald-50 text-emerald-600'
              }`}>
                {user.status === 'Pending' ? 'Pending' : 'Verified'}
              </span>
            </td>

            {/* Status */}
            <td className="p-4 align-middle text-center">
              <span className={`px-2.5 py-1 text-[10px] font-bold rounded-md min-w-[75px] inline-block ${
                user.status === 'Active' ? 'bg-emerald-50 text-emerald-600' :
                user.status === 'Pending' ? 'bg-amber-50 text-amber-600' : 
                user.status === 'Suspended' ? 'bg-red-50 text-red-600' : 'bg-orange-50 text-orange-600'
              }`}>
                {/* Fallback to 'Available' for Active if matching your mock logic */}
                {user.status === 'Active' ? 'Available' : user.status}
              </span>
            </td>

            {/* Actions */}
            <td className="p-4 pr-6 align-middle">
              <div className="flex justify-end items-center gap-2 text-slate-400">
                <button type="button" className="px-3 py-1.5 text-xs font-semibold text-slate-700 bg-white border border-slate-200 rounded-lg hover:bg-slate-50 transition-colors shadow-2xs">
                  Profile
                </button>
                <button type="button" className="p-2 hover:text-slate-600 transition-colors">
                  <Phone size={15} />
                </button>
                <button type="button" className="p-2 hover:text-red-500 transition-colors">
                  <Ban size={15} />
                </button>
              </div>
            </td>
          </tr>
        ))
      ) : (
        <tr>
          <td colSpan={9} className="p-8 text-center text-slate-400 text-xs">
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

export default AdminWorkers;