import React, { useState, useEffect } from 'react';
import { Eye, XIcon, Check, MoreHorizontal } from 'lucide-react';



const mapUserData = (Users) => ({
  id: Users.id,
  email: Users.email,
  phone: Users.phone,
  role: Users.role,
  isBanned: Users.isBanned,
  isVerified: Users.isVerified,
  createdAt: Users.createdAt,

});


const mapUserstats = (apiUser) => ({
  "Total Users": apiUser.totalUsers,
  "Active Users": apiUser.activeUsers,
  "New Users": apiUser.newThisMonth,
  "Suspended Users": apiUser.bannedUsers,

});

// ─── 2. STAT CARD COMPONENT ───
const StatCard = ({ label, value }) => {
  return (
    <div className="bg-white rounded-2xl p-6 border border-slate-100/80 shadow-[0_2px_8px_-3px_rgba(0,0,0,0.05)] hover:shadow-md transition-shadow">
      <p className="text-xs font-medium text-slate-400 mb-2">{label}</p>
      <p className="text-3xl font-bold text-slate-900 tracking-tight">{value}</p>
    </div>
  );
};


// ─── 3. TAB NAVIGATION COMPONENT (Controlled by Parent Props) ───
const TabNavigation = ({ activeTab, onTabChange }) => {
  const tabs = ['All', 'Customers', 'Workers', 'Companies', 'Suspended'];

  return (
    <div className="inline-flex items-center gap-1 p-1 bg-[#f4f5f8] rounded-xl border border-slate-100">
      {tabs.map((tab) => {
        const isActive = activeTab === tab;
        return (
          <button
            key={tab}
            type="button"
            onClick={() => onTabChange(tab)}
            className={`px-4 py-1.5 text-xs font-semibold rounded-lg transition-all duration-200 border ${
              isActive
                ? 'bg-white !text-emerald-600 shadow-xs border-slate-200/50'
                : 'bg-transparent text-slate-500 hover:text-slate-800 border-transparent'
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
  const [activeTab, setActiveTab] = useState('All');
  const [searchQuery, setSearchQuery] = useState('');
  const [debouncedSearch, setDebouncedSearch] = useState('');
  const [role, setRole] = useState('');
  const [status, setstatus] = useState('');
  const [page, setPage] = useState(0);
  const [size, setSize] = useState(10);
  const [totalUsers, setTotalUsers] = useState(0);

  const [userStats, setStats] = useState({});
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);


  const [usersData, setUsersData] = useState([]);
  const [loadingData, setLoadingData] = useState(true);
  const [errorData, setErrorData] = useState(null);

  const [actionUserId, setActionUserId] = useState(null);
  const [actionError, setActionError] = useState(null);
  const [refreshKey, setRefreshKey] = useState(0);

    const handleTabChange = (tab) => {
    setActiveTab(tab);
    setPage(0);

    if (tab === 'Customers') {
      setRole('customer');
      setstatus('');
    } else if (tab === 'Workers') {
      setRole('worker');
      setstatus('');
    } else if (tab === 'Companies') {
      setRole('company');
      setstatus('');
    } else if (tab === 'Suspended') {
      setRole('');
      setstatus('banned');
    } else {
      setRole('');
      setstatus('');
    }
  };
  useEffect(() => {
    const loadStats = async () => {
      try 
      {
        const res = await fetch('/api/admin/users/stats', {
          credentials: 'include',
        });

        if (!res.ok) {
          throw new Error(`HTTP ${res.status}`);
        }

        const data = await res.json();
        setStats(mapUserstats(data));
      } 
      catch (e) 
      {
        setError(e.message);
      } 
      finally 
      {
        setLoading(false);
      }
    };
    loadStats();
  }, [refreshKey]);

  const totalPages = Math.ceil(totalUsers / size);
  useEffect(() => {
    const loadUsers = async () => {
      const params = new URLSearchParams();

      setLoadingData(true);
      setErrorData(null);

      params.set('page', page);
      params.set('size', size);

      if (debouncedSearch) {
      params.set('search', debouncedSearch);
      }

      if (role) 
      {
        params.set('role', role);
      }

      if (status) 
      {
        params.set('status', status);
      }

      try {
        const res = await fetch(`/api/admin/users?${params.toString()}`, {
        credentials: 'include',
        });

        if (!res.ok) {
          throw new Error(`HTTP ${res.status}`);
        }

        const pageData = await res.json();
        setUsersData(pageData.data);
        setTotalUsers(pageData.total);
      } 
      catch (e) 
      {
        setErrorData(e.message);
      } 
      finally 
      {
        setLoadingData(false);
      }
    };
    loadUsers();
  }, [page, size, role, status, debouncedSearch, refreshKey]);

  useEffect(() => {
  const timer = setTimeout(() => {
    setDebouncedSearch(searchQuery.trim());
    setPage(0);
  }, 400);

  return () => clearTimeout(timer);
  }, [searchQuery]);


  const handleBanToggle = async (user) => {
    const action = user.banned ? 'unban' : 'ban';
    const endpoint = `/api/admin/users/${user.id}/${action}`;
    setActionUserId(user.id);
    setActionError(null);
    try
    {
      const response = await fetch(endpoint, {
        method: 'PATCH',
        credentials: 'include',
        });

        if (!response.ok) 
        {
          let message = `Request failed with status ${response.status}`;
          try 
          {
            const body = await response.json();

            if (body.message) 
            {
              message = body.message;
            }
          } 
          catch {}
          throw new Error(message);
        }
        await response.json();
        setRefreshKey((current) => current + 1);

    }
    catch (error) 
    {
      setActionError(error.message);
    } 
    finally 
    {
      setActionUserId(null);
    }

  };
  if (loading) return <div className="p-8">Loading...</div>;
  if (error)   return <div className="p-8">Error: {error}</div>;
  

  return (
    <div className="p-8 space-y-6 bg-slate-50/50 min-h-screen">
      
      {/* Page Top Header Bar */}
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold text-slate-900 tracking-tight">Users</h1>
          <p className="text-sm text-slate-400 mt-0.5">Manage every account across the MOQAF marketplace.</p>
        </div>
      </div>

      {/* ── Stat Cards Layout ── */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        {Object.entries(userStats).map(([label, value]) => (
          <StatCard key={label} label={label} value={value} />
        ))}
      </div>

      {/* ── Separated Tab Navigation row ── */}
      <TabNavigation activeTab={activeTab} onTabChange={handleTabChange}/>

      {/* ── Table Filter Strip ── */}
      <div className="inline-flex w-full items-center gap-2 p-2 bg-white rounded-xl border border-slate-200">
        <input
          type="text"
          placeholder="Search users..."
          value={searchQuery}
          onChange={(e) => setSearchQuery(e.target.value)}
          className="px-4 py-2 text-xs bg-[#f4f5f8] border border-slate-200 rounded-xl w-120 focus:outline-none focus:border-teal-600 shadow-2xs"
        />
        <select
          value={status}
          onChange={(e) => {
            setstatus(e.target.value);
            setPage(0);
          
            if (activeTab === 'Suspended') {
              setActiveTab('All');
            }
          }}
          className="px-3 py-2 text-xs bg-white border border-slate-200 rounded-xl text-slate-500 focus:outline-none"
        >
          <option value="">All statuses</option>
          <option value="active">Active</option>
          <option value="banned">Suspended</option>
        </select>
      </div>

        {actionError && (
          <div className="rounded-lg border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-700">
          {actionError}
        </div>
        )}
      {/* ── Main Data View Area Table ── */}
      <div className="bg-white border border-slate-100 rounded-2xl overflow-hidden shadow-xs">
      {loadingData ? (<p className="p-8 text-center text-slate-400 text-xs">Loading users...</p>) 
      : errorData ? (<p className="p-8 text-center text-red-500 text-xs">Could not load users: {errorData}</p>) 
      : (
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
        {usersData.length > 0 ? (
          usersData.map((user) => {
            const status = user.banned ? 'Suspended' : 'Active';

            return (
              <tr
                key={user.id}
                className="text-xs text-slate-600 hover:bg-slate-50/40 transition-colors"
              >
                <td className="p-4 pl-6">
                  <div>
                    <p className="font-bold text-slate-800">
                      {user.email ?? '—'}
                    </p>
                    <p className="text-[10px] text-slate-400 mt-0.5">
                      {user.email}
                    </p>
                  </div>
                </td>

                <td className="p-4 align-middle font-medium text-slate-700">
                  {user.role}
                </td>
                <td className="p-4 align-middle tabular-nums text-slate-500">
                  {user.phone ?? '—'}
                </td>
                <td className="p-4 align-middle text-slate-600">—</td>
                <td className="p-4 align-middle text-slate-500">
                  {user.createdAt
                    ? new Date(user.createdAt).toLocaleDateString()
                    : '—'}
                </td>

                <td className="p-4 align-middle">
                  <span
                    className={`px-2 py-0.5 text-[10px] font-bold rounded-md ${
                      user.banned
                        ? 'bg-red-50 text-red-600'
                        : 'bg-emerald-50 text-emerald-600'
                    }`}
                  >
                    {status}
                  </span>
                </td>

                <td className="p-4 pr-6 align-middle">
                  <div className="flex justify-end gap-0.5 text-slate-400">
                    <button
                      type="button"
                      className="p-2 rounded-xl bg-slate-100 text-slate-500 hover:bg-slate-200 hover:text-slate-800 transition-colors"
                      aria-label={`View ${user.email}`}
                    >
                      <Eye size={15} />
                    </button>
                    <button
                      type="button"
                      className={`p-2 rounded-xl transition-colors disabled:opacity-50 disabled:cursor-not-allowed ${
                      user.banned
                        ? 'bg-emerald-50 text-emerald-600 hover:bg-emerald-100 hover:text-emerald-700'
                        : 'bg-red-50 text-red-600 hover:bg-red-100 hover:text-red-700'
                    }`}
                      onClick={() => handleBanToggle(user)}
                      disabled={actionUserId === user.id}
                      aria-label={`${user.banned ? 'Unban' : 'Ban'} ${user.email}`}
                    >
                      {user.banned ? <Check size={15} /> : <XIcon size={15} />}
                    </button>
                  </div>
                </td>
              </tr>
            );
          })
        ) : (
          <tr>
            <td colSpan={7} className="p-8 text-center text-slate-400 text-xs">
              No users found.
            </td>
          </tr>
        )}
      </tbody>
    </table>
  )}
      </div>

    <div className="flex items-center justify-between">
    <p className="text-xs text-slate-500">
      Page {page + 1} of {totalPages || 1}
    </p>
    <select
      value={size}
      onChange={(e) => {setSize(Number(e.target.value));
      setPage(0);}}
    className="px-3 py-2 text-xs bg-white border border-slate-200 rounded-lg"
  >
    <option value={2}>2 per page</option>
    <option value={5}>5 per page</option>
    <option value={10}>10 per page</option>
  </select>
    <div className="flex gap-2">
      <button
        type="button"
        disabled={page === 0}
        onClick={() => setPage(page - 1)}
        className="px-4 py-2 text-xs border border-slate-200 rounded-lg disabled:opacity-40"
      >
        Previous
      </button>

      <button
        type="button"
        disabled={page + 1 >= totalPages}
        onClick={() => setPage(page + 1)}
        className="px-4 py-2 text-xs border border-slate-200 rounded-lg disabled:opacity-40"
      >
        Next
      </button>
    </div>
  </div>
</div>

  );
};

export default AdminUsers;