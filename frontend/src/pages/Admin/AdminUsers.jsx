import { useState, useEffect } from 'react';
import {
  Check,
  ChevronDown,
  Eye,
  ListFilter,
  Rows3,
  Search,
  XIcon
} from 'lucide-react';
import { useSearchParams } from 'react-router-dom';
import { getApiErrorMessage } from '../../services/apiError';
import defaultAvatar from '../../assets/images/default.jpg';



const getUserDisplayName = (user) => {
  const role = user.role?.toLowerCase();
  if (role === 'company' && user.companyDetails?.name) {
    return user.companyDetails.name;
  }

  const profile = role === 'customer'
    ? user.customerDetails?.personalInfo
    : role === 'worker'
      ? user.workerDetails
      : null;
  const name = [profile?.firstName, profile?.lastName]
    .filter(Boolean)
    .join(' ')
    .trim();

  return name || user.email || `User #${user.id}`;
};

const UserDetailsModal = ({ user, onClose }) => {
  if (!user) return null;

  const isCustomer = user.role?.toLowerCase() === 'customer';
  const customer = user.customerDetails;
  const worker = user.workerDetails;
  const customerProfile = customer?.personalInfo;
  const defaultAddress = customer?.addresses?.find((address) => address.isDefault)
    ?? customer?.addresses?.[0];
  const displayName = getUserDisplayName(user);
  const nameInitials = displayName
    .split(/\s+/)
    .slice(0, 2)
    .map((part) => part[0])
    .join('')
    .toUpperCase();
  const profileImage = isCustomer ? customerProfile?.photoAdmin : worker?.avatar;
  const profileSubtitle = isCustomer
    ? [user.email, defaultAddress?.city].filter(Boolean).join(' • ')
    : user.role?.toLowerCase() === 'worker'
      ? [worker?.profession, worker?.location].filter(Boolean).join(' • ')
      : user.role?.toLowerCase() === 'company'
        ? [user.companyDetails?.type, user.companyDetails?.location].filter(Boolean).join(' • ')
        : user.email;
  const verificationStatus = isCustomer
    ? customerProfile?.verified ? 'Verified' : 'Unverified'
    : user.role?.toLowerCase() === 'worker'
      ? worker?.verified ?? 'Unknown'
      : user.verified ? 'Verified' : 'Unverified';
  const details = isCustomer
    ? [
        ['Preferred language', customerProfile?.preferredLanguage],
        ['Member since', customerProfile?.memberSince],
        ['City', defaultAddress?.city],
        ['Address', [defaultAddress?.neighborhood, defaultAddress?.street].filter(Boolean).join(', ')],
        ['Total bookings', customer?.statsInfo?.totalBookings],
        ['Completed bookings', customer?.statsInfo?.completedBookings],
        ['Cancelled bookings', customer?.statsInfo?.cancelledBookings],
        ['Total spending', customer?.statsInfo?.totalSpending != null
          ? `${customer.statsInfo.totalSpending} ${customer.statsInfo.currency ?? ''}`.trim()
          : null],
        ['Favorites', customer?.statsInfo?.favorites],
        ['Reviews', customer?.statsInfo?.reviews],
        ['Profile completion', customer?.profileCompletion != null
          ? `${customer.profileCompletion}%`
          : null],
      ]
    : user.role?.toLowerCase() === 'worker'
      ? [
          ['Profession', worker?.profession],
          ['Location', worker?.location],
          ['Experience', worker?.experience != null ? `${worker.experience} years` : null],
          ['Rating', worker?.rating],
          ['Completed jobs', worker?.completedJobs],
          ['Verification', worker?.verified],
          ['Availability', worker?.available == null ? null : worker.available ? 'Available' : 'Unavailable'],
          ['Skills', worker?.primarySkills],
          ['Joined', worker?.createdAt],
        ]
      : [];

  return (
    <div
      className="fixed inset-0 z-50 flex items-end justify-center bg-slate-950/40 p-0 backdrop-blur-[2px] sm:items-center sm:p-6"
      onClick={onClose}
    >
      <section
        role="dialog"
        aria-modal="true"
        aria-labelledby="user-details-title"
        className="max-h-[90vh] w-full max-w-2xl overflow-y-auto rounded-t-3xl bg-white shadow-2xl sm:rounded-3xl"
        onClick={(event) => event.stopPropagation()}
      >
        <div className="flex items-start justify-between border-b border-slate-100 p-6">
          <div className="flex min-w-0 items-center gap-4">
            {profileImage ? (
              <img
                src={profileImage}
                onError={isCustomer ? (event) => {
                  const image = event.currentTarget;
                  if (image.getAttribute('src') !== defaultAvatar) image.src = defaultAvatar;
                } : undefined}
                alt={displayName}
                className="h-14 w-14 shrink-0 rounded-2xl bg-slate-100 object-cover"
              />
            ) : (
              <div className="flex h-14 w-14 shrink-0 items-center justify-center rounded-2xl bg-teal-50 text-sm font-bold text-teal-700">
                {nameInitials || 'U'}
              </div>
            )}
            <div className="min-w-0">
              <p className="text-xs font-semibold capitalize text-teal-600">
                {user.role} profile
              </p>
              <h2 id="user-details-title" className="mt-0.5 truncate text-xl font-bold text-slate-900">
                {displayName}
              </h2>
              <p className="mt-1 truncate text-xs text-slate-400">
                {profileSubtitle || '—'}
              </p>
            </div>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close user profile"
            className="rounded-xl p-2 text-slate-400 transition-colors hover:bg-slate-100 hover:text-slate-700"
          >
            <XIcon size={18} />
          </button>
        </div>

        <div className="space-y-6 p-4 sm:p-6">
          <div className="grid grid-cols-2 gap-3 sm:grid-cols-3">
            {[
              ['Email', user.email],
              ['Phone', user.phone ?? customerProfile?.phone ?? worker?.phone],
              ['Account created', user.createdAt ? new Date(user.createdAt).toLocaleDateString() : null],
              ...details,
            ].map(([label, value]) => (
              <div key={label} className="rounded-xl border border-slate-100 bg-slate-50 p-3.5">
                <p className="text-[10px] font-bold uppercase tracking-wider text-slate-400">
                  {label}
                </p>
                <p className="mt-1.5 break-words text-sm font-semibold text-slate-700">
                  {value === null || value === undefined || value === '' ? '—' : value}
                </p>
              </div>
            ))}
          </div>

          <div className="flex flex-wrap items-center gap-3 rounded-2xl border border-slate-100 bg-slate-50 p-4">
            <div>
              <p className="text-[10px] font-bold uppercase tracking-wider text-slate-400">
                Account status
              </p>
              <p className={`mt-1 text-sm font-bold ${user.banned ? 'text-red-600' : 'text-slate-800'}`}>
                {user.banned ? 'Suspended' : 'Active'}
              </p>
            </div>
            <div className="mx-2 h-9 w-px bg-slate-200" />
            <div>
              <p className="text-[10px] font-bold uppercase tracking-wider text-slate-400">
                Verification
              </p>
              <p className="mt-1 text-sm font-bold text-slate-800">
                {verificationStatus}
              </p>
            </div>
          </div>
        </div>

        <div className="flex items-center justify-end p-4 pt-0 sm:p-6 sm:pt-0">
          <button
            type="button"
            onClick={onClose}
            className="rounded-xl border border-slate-200 bg-white px-4 py-2.5 text-xs font-semibold text-slate-600 hover:bg-slate-50"
          >
            Close
          </button>
        </div>
      </section>
    </div>
  );
};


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
    <div className="grid w-full grid-cols-5 items-center gap-1 rounded-xl border border-slate-100 bg-[#f4f5f8] p-1 sm:inline-flex sm:w-auto">
      {tabs.map((tab) => {
        const isActive = activeTab === tab;
        return (
          <button
            key={tab}
            type="button"
            onClick={() => onTabChange(tab)}
            className={`min-w-0 w-full rounded-lg border px-1.5 py-1.5 text-[10px] font-semibold transition-all duration-200 sm:w-auto sm:px-4 sm:text-xs ${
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
  const [searchParams] = useSearchParams();
  const showCustomers = searchParams.get('role') === 'customer';
  const requestedSearch = searchParams.get('search') ?? '';

  const [activeTab, setActiveTab] = useState(
    showCustomers ? 'Customers' : 'All'
  );
  const [searchQuery, setSearchQuery] = useState(requestedSearch);
  const [debouncedSearch, setDebouncedSearch] = useState(requestedSearch);
  const [role, setRole] = useState(
    showCustomers ? 'customer' : ''
  );
  const [status, setstatus] = useState('');
  const [page, setPage] = useState(0);
  const [size, setSize] = useState(10);
  const [totalUsers, setTotalUsers] = useState(0);

  const [userStats, setStats] = useState({});
  const [statsLoading, setStatsLoading] = useState(true);
  const [statsError, setStatsError] = useState(null);


  const [usersData, setUsersData] = useState([]);
  const [loadingData, setLoadingData] = useState(true);
  const [errorData, setErrorData] = useState(null);

  const [actionUserId, setActionUserId] = useState(null);
  const [actionError, setActionError] = useState(null);
  const [refreshKey, setRefreshKey] = useState(0);
  const [selectedUser, setSelectedUser] = useState(null);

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
      setStatsLoading(true);
      setStatsError(null);
      try 
      {
        const res = await fetch('/api/admin/users/stats', {
          credentials: 'include',
        });

        if (!res.ok) {
          throw new Error(await getApiErrorMessage(res, 'Could not load user statistics.'));
        }

        const data = await res.json();
        setStats(mapUserstats(data));
      } 
      catch (e) 
      {
        setStatsError(e.message);
      } 
      finally 
      {
        setStatsLoading(false);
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
          throw new Error(await getApiErrorMessage(res, 'Could not load users.'));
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
          throw new Error(await getApiErrorMessage(response, `Could not ${action} user.`));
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
  return (
    <div className="min-h-screen space-y-4 bg-slate-50/50 p-4 sm:space-y-6 sm:p-8">

      {/* ── Stat Cards Layout ── */}
      <div className="grid grid-cols-2 gap-3 lg:grid-cols-4 lg:gap-4">
        {Object.entries(userStats).map(([label, value]) => (
          <StatCard key={label} label={label} value={statsLoading || statsError ? '—' : value} />
        ))}
      </div>
      {statsLoading && <p className="text-xs text-slate-400">Loading user statistics...</p>}
      {statsError && <p role="alert" className="text-xs text-red-600">Could not load user statistics: {statsError}</p>}

      {/* ── Separated Tab Navigation row ── */}
      <TabNavigation activeTab={activeTab} onTabChange={handleTabChange}/>

      {/* ── Table Filter Strip ── */}
      <div className="flex flex-col gap-4 rounded-2xl border border-slate-100 bg-white p-4 shadow-xs sm:flex-row sm:items-center sm:justify-between">
        <div className="flex min-w-0 flex-1 flex-col gap-3 sm:flex-row sm:items-center">
          <label className="relative block min-w-0 flex-1 sm:max-w-sm">
            <Search
              size={16}
              className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 text-slate-400"
            />
            <input
              type="search"
              placeholder="Search users..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              aria-label="Search users"
              className="w-full rounded-xl border border-slate-200 bg-slate-50 py-2.5 pl-9 pr-3 text-xs text-slate-700 outline-none transition focus:border-teal-500 focus:bg-white focus:ring-2 focus:ring-teal-500/10"
            />
          </label>

          <div className="flex items-center gap-3 rounded-xl border border-slate-100 bg-slate-50 px-3 py-2">
            <div className="flex h-8 w-8 shrink-0 items-center justify-center rounded-lg bg-teal-50 text-teal-600">
              <ListFilter size={16} />
            </div>
            <div>
              <p className="mb-0.5 text-[9px] font-bold uppercase tracking-wider text-slate-400">
                Account status
              </p>
              <div className="relative">
                <select
                  value={status}
                  onChange={(e) => {
                    setstatus(e.target.value);
                    setPage(0);

                    if (activeTab === 'Suspended') {
                      setActiveTab('All');
                    }
                  }}
                  className="min-w-32 appearance-none bg-transparent pr-6 text-xs font-semibold text-slate-700 outline-none"
                >
                  <option value="">All statuses</option>
                  <option value="active">Active</option>
                  <option value="banned">Suspended</option>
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
              {totalUsers} {totalUsers === 1 ? 'user' : 'users'}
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
                  value={size}
                  onChange={(e) => {
                    setSize(Number(e.target.value));
                    setPage(0);
                  }}
                  className="appearance-none bg-transparent pr-5 text-xs font-semibold text-slate-700 outline-none"
                  aria-label="Users per page"
                >
                  <option value={2}>2</option>
                  <option value={5}>5</option>
                  <option value={10}>10</option>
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

        {actionError && (
          <div className="rounded-lg border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-700">
          {actionError}
        </div>
        )}
      {/* ── Main Data View Area Table ── */}
      <div className="overflow-x-auto rounded-2xl border border-slate-100 bg-white shadow-xs">
      {loadingData ? (<p className="p-8 text-center text-slate-400 text-xs">Loading users...</p>) 
      : errorData ? (<p className="p-8 text-center text-red-500 text-xs">Could not load users: {errorData}</p>) 
      : (
        <table className="min-w-[760px] w-full border-collapse text-left">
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
            const displayName = getUserDisplayName(user);
            const role = user.role?.toLowerCase();
            const location = role === 'worker'
              ? user.workerDetails?.location
              : role === 'customer'
                ? user.customerDetails?.addresses?.find((address) => address.isDefault)?.city
                  ?? user.customerDetails?.addresses?.[0]?.city
                : role === 'company'
                  ? user.companyDetails?.location
                  : null;
            const phone = role === 'company'
              ? user.companyDetails?.phone ?? user.phone
              : role === 'customer'
                ? user.customerDetails?.personalInfo?.phone ?? user.phone
                : user.phone;

            return (
              <tr
                key={user.id}
                className="text-xs text-slate-600 hover:bg-slate-50/40 transition-colors"
              >
                <td className="p-4 pl-6">
                  <div>
                    <p className="font-bold text-slate-800">
                      {displayName}
                    </p>
                    <p className="mt-0.5 text-[10px] text-slate-400">
                      {user.email ?? '—'}
                    </p>
                  </div>
                </td>

                <td className="p-4 align-middle font-medium text-slate-700">
                  {role === 'company' ? 'Company' : user.role}
                </td>
                <td className="p-4 align-middle tabular-nums text-slate-500">
                  {phone ?? '—'}
                </td>
                <td className="p-4 align-middle text-slate-600">{location || '—'}</td>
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
                      onClick={() => setSelectedUser(user)}
                      className="p-2 rounded-xl bg-slate-100 text-slate-500 hover:bg-slate-200 hover:text-slate-800 transition-colors"
                      aria-label={`View ${displayName}`}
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

      <UserDetailsModal
        user={selectedUser}
        onClose={() => setSelectedUser(null)}
      />

    <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
    <p className="text-xs text-slate-500">
      Page {page + 1} of {totalPages || 1}
    </p>
    <div className="flex justify-between gap-2 sm:justify-start">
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
