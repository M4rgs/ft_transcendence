import { useState } from 'react';
import { Eye, Ban, Check, MoreHorizontal, Building } from 'lucide-react';

const userStats = [
  { "Total Companies": "8,920", "Active Companies": "8,614", "Verified Companies": "642", "Pending Verification": "38" }
];

const usersData = [
  { Company: 'Atlas Facility SARL', Industry : "Facility management", Location: 'Casablanca', Projects: '21', Workers : "5", status: 'Active'},
  { Company: 'Riad Build Group', Industry : "Construction", Location: 'Marrakesh', Projects: '11', Workers : "2", status: 'Pending'},
  { Company: 'NordTech Services', Industry : "Technical services", Location: 'Casablanca', Projects: '40', Workers : "20", status: 'Active'},
];

// ─── 2. STAT CARD COMPONENT ───
const StatCard = ({ label, value }) => {
  return (
    <div className="bg-white rounded-2xl p-6 border border-slate-100/80 shadow-[0_2px_8px_-3px_rgba(0,0,0,0.05)] hover:shadow-md transition-shadow">
      <p className="text-xs font-medium text-slate-400 mb-2">{label}</p>
      <p className="text-3xl font-bold text-slate-900 tracking-tight">{value}</p>
      {label === "New Customers" && (
        <span className="text-[11px] font-semibold text-emerald-600 block mt-1.5 bg-emerald-50/50 w-fit px-1.5 py-0.5 rounded">
          +18.4% this month
        </span>
      )}
    </div>
  );
};

// ─── 4. MAIN ADMIN LAYOUT COMPONENT ───
const AdminCompanies = () => {
  const statsObject = userStats[0];
  const [searchQuery, setSearchQuery] = useState('');

  // Filtering data based on active tab select and text search input matching
  const filteredUsers = usersData.filter((user) => {
      
    const matchesSearch = user.Company.toLowerCase().includes(searchQuery.toLowerCase()) || 
                          user.Industry.toLowerCase().includes(searchQuery.toLowerCase());

    return matchesSearch;
  });

  return (
    <div className="min-h-screen space-y-4 bg-slate-50/50 p-4 sm:space-y-6 sm:p-8">

      {/* ── Stat Cards Layout ── */}
      <div className="grid grid-cols-2 gap-3 lg:grid-cols-4 lg:gap-4">
        {Object.entries(statsObject).map(([label, value]) => (
          <StatCard key={label} label={label} value={value} />
        ))}
      </div>


      {/* ── Table Filter Strip ── */}
      <div className="flex w-full flex-col gap-2 rounded-xl border border-slate-200 bg-white p-2 sm:flex-row sm:flex-wrap sm:items-center">
        <input
          type="text"
          placeholder="Search users..."
          value={searchQuery}
          onChange={(e) => setSearchQuery(e.target.value)}
          className="w-full rounded-xl border border-slate-200 bg-[#f4f5f8] px-4 py-2 text-xs shadow-2xs focus:border-teal-600 focus:outline-none sm:flex-1"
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
      <div className="overflow-x-auto rounded-2xl border border-slate-100 bg-white shadow-xs">
        <table className="min-w-[760px] w-full border-collapse text-left">
          <thead className="bg-slate-50 text-[10px] uppercase font-bold tracking-wider text-slate-400 border-b border-slate-100">
            <tr>
              <th className="p-4 pl-6">Company</th>
              <th className="p-4">Industry</th>
              <th className="p-4">Location</th>
              <th className="p-4">Projects</th>
              <th className="p-4">Workers</th>
              <th className="p-4">Status</th>
              <th className="p-4 pr-6 text-right">Actions</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-100">
            {filteredUsers.length > 0 ? (
              filteredUsers.map((user) => (
                <tr key={user.name} className="text-xs text-slate-600 hover:bg-slate-50/40 transition-colors">
                  <td className="p-4 pl-6">
                    <div className="flex items-center gap-3 ">
                        <div className='bg-white text-violet-600'>
                            <Building size={20} />
                        </div>
                      <div>
                        <p className="font-bold text-slate-800">{user.Company}</p>
                      </div>
                    </div>
                  </td>
                  <td className="p-4 align-middle font-medium text-slate-700">{user.Industry}</td>
                  <td className="p-4 align-middle tabular-nums text-slate-500">{user.Location}</td>
                  <td className="p-4 align-middle text-slate-600">{user.Projects}</td>
                  <td className="p-4 align-middle text-slate-500">{user.Workers}</td>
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

export default AdminCompanies;
