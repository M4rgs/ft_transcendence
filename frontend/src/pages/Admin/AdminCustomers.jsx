import { useEffect, useState } from 'react';
import { ChevronDown, Eye, Rows3, Search, UserCog, X } from 'lucide-react';
import { useNavigate } from 'react-router-dom';
import { getApiErrorMessage } from '../../services/apiError';
import defaultAvatar from '../../assets/images/default.jpg';

function showDefaultAvatar(event) {
  const image = event.currentTarget;
  if (image.getAttribute('src') !== defaultAvatar) image.src = defaultAvatar;
}

const mapCustomer = (customer) => {
  const personalInfo = customer.personalInfo ?? {};
  const statsInfo = customer.statsInfo ?? {};
  const addresses = customer.addresses ?? [];

  const defaultAddress =
    addresses.find((address) => address.isDefault) ?? addresses[0];

  return {
    id: customer.userId,

    name:
      `${personalInfo.firstName ?? ''} ${personalInfo.lastName ?? ''}`.trim()
      || `Customer #${customer.userId}`,

    email: personalInfo.email ?? '—',
    phone: personalInfo.phone ?? '—',

    location: defaultAddress?.city ?? 'Not provided',
    bookings: statsInfo.totalBookings ?? 0,
    reviews: statsInfo.reviews ?? 0,
    joined: personalInfo.memberSince ?? '—',

    status: personalInfo.verified ? 'Verified' : 'Unverified',

    avatar: personalInfo.photoAdmin || defaultAvatar,

    personalInfo,
    addresses,
    preferencesInfo: customer.preferencesInfo ?? {},
    statsInfo,
    profileCompletion: customer.profileCompletion ?? 0
  };
};

const ProfileField = ({ label, value }) => (
  <div className="rounded-xl border border-slate-100 bg-slate-50 p-3.5">
    <p className="text-[10px] font-bold uppercase tracking-wider text-slate-400">
      {label}
    </p>
    <p className="mt-1.5 text-sm font-semibold text-slate-700">
      {value}
    </p>
  </div>
);

// ─── 2. STAT CARD COMPONENT ───
const StatCard = ({ label, value, change }) => {
  return (
    <div className="bg-white rounded-2xl p-6 border border-slate-100/80 shadow-[0_2px_8px_-3px_rgba(0,0,0,0.05)] hover:shadow-md transition-shadow">
      <p className="text-xs font-medium text-slate-400 mb-2">{label}</p>
      <p className="text-3xl font-bold text-slate-900 tracking-tight">{value}</p>
      {change !== undefined && change !== null && (
        <span
          className={`mt-1.5 block w-fit rounded px-1.5 py-0.5 text-[11px] font-semibold ${
            change >= 0
              ? 'bg-emerald-50/50 text-emerald-600'
              : 'bg-red-50/50 text-red-600'
          }`}
        >
          {change > 0 ? '+' : ''}
          {change}% this month
        </span>
      )}
    </div>
  );
};

// ─── 4. MAIN ADMIN LAYOUT COMPONENT ───
const AdminCustomers = () => {
  const navigate = useNavigate();
  const [searchQuery, setSearchQuery] = useState('');
  const [customers, setCustomers] = useState([]);
  const [page, setPage] = useState(0);
  const [size, setSize] = useState(10);
  const [totalElements, setTotalElements] = useState(0);
  const [totalPages, setTotalPages] = useState(0);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [stats, setStats] = useState({
    totalCustomers: 0,
    activeCustomers: 0,
    newThisMonth: 0,
    suspendedCustomers: 0,
    monthlyGrowthPercentage: 0
  });

  const [statsLoading, setStatsLoading] = useState(true);
  const [statsError, setStatsError] = useState(null);
  const [selectedCustomer, setSelectedCustomer] = useState(null);

  useEffect(() => {
    const loadCustomer = async () => {
      setLoading(true);
      setError(null);

      const params = new URLSearchParams({
        page: String(page),
        size: String(size)
      });

      try {
        const response = await fetch(
          `/api/admin/customers?${params.toString()}`,
          {
            credentials: 'include'
          }
        );

        if (!response.ok) {
          throw new Error(await getApiErrorMessage(response, 'Could not load customers.'));
        }

        const data = await response.json();

        setCustomers((data.content ?? []).map(mapCustomer));
        setTotalElements(data.totalElements ?? 0);
        setTotalPages(data.totalPages ?? 0);
      } catch (error) {
        setError(error.message);
      } finally {
        setLoading(false);
      }
    };

    loadCustomer();
  }, [page, size]);


  useEffect(() => {
    const loadStats = async () => {
      setStatsLoading(true);
      setStatsError(null);

      try {
        const response = await fetch(
          '/api/admin/customers/stats',
          {
            credentials: 'include'
          }
        );

        if (!response.ok) {
          throw new Error(await getApiErrorMessage(response, 'Could not load customer statistics.'));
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
  }, []);

  const closeProfile = () => {
  setSelectedCustomer(null);
  };
  const filteredCustomers = customers.filter((customer) => {
    const query = searchQuery.trim().toLowerCase();

    return (
      customer.name.toLowerCase().includes(query) ||
      customer.location.toLowerCase().includes(query) ||
      customer.email.toLowerCase().includes(query)
    );
  });

  const statValue = (value) =>
    statsLoading || statsError ? '—' : value;

  return (
    <div className="min-h-screen space-y-4 bg-slate-50/50 p-4 sm:space-y-6 sm:p-8">

      {/* ── Stat Cards Layout ── */}
      <div className="grid grid-cols-2 gap-3 lg:grid-cols-4 lg:gap-4">
        <StatCard
          label="Total Customers"
          value={statValue(stats.totalCustomers)}
        />
        <StatCard
          label="Active"
          value={statValue(stats.activeCustomers)}
        />
        <StatCard
          label="New This Month"
          value={statValue(stats.newThisMonth)}
          change={
            statsLoading || statsError
              ? null
              : stats.monthlyGrowthPercentage
          }
        />
        <StatCard
          label="Suspended"
          value={statValue(stats.suspendedCustomers)}
        />
      </div>

      {statsError && (
        <p className="text-xs text-red-500">
          {statsError}
        </p>
      )}


      {/* ── Table Filter Strip ── */}
      <div className="flex flex-col gap-4 rounded-2xl border border-slate-100 bg-white p-4 shadow-xs sm:flex-row sm:items-center sm:justify-between">
        <label className="relative block min-w-0 flex-1 sm:max-w-sm">
          <Search
            size={16}
            className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 text-slate-400"
          />
          <input
            type="search"
            placeholder="Search this page by name, city, or email..."
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            aria-label="Search customers on this page"
            className="w-full rounded-xl border border-slate-200 bg-slate-50 py-2.5 pl-9 pr-3 text-xs text-slate-700 outline-none transition focus:border-teal-500 focus:bg-white focus:ring-2 focus:ring-teal-500/10"
          />
        </label>

        <div className="flex w-full items-center justify-between gap-5 sm:w-auto sm:border-l sm:border-slate-100 sm:pl-5">
          <div className="text-right">
            <p className="text-[10px] font-bold uppercase tracking-wider text-slate-400">
              Results
            </p>
            <p className="mt-1 text-sm font-semibold text-slate-700">
              {searchQuery.trim()
                ? `${filteredCustomers.length} of ${customers.length} on this page`
                : `${totalElements} ${totalElements === 1 ? 'customer' : 'customers'}`}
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
                  onChange={(event) => {
                    setSize(Number(event.target.value));
                    setPage(0);
                  }}
                  className="appearance-none bg-transparent pr-5 text-xs font-semibold text-slate-700 outline-none"
                  aria-label="Customers per page"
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

      {/* ── Main Data View Area Table ── */}
      <div className="overflow-x-auto rounded-2xl border border-slate-100 bg-white shadow-xs">
        <table className="min-w-[760px] w-full border-collapse text-left">
          <thead className="bg-slate-50 text-[10px] uppercase font-bold tracking-wider text-slate-400 border-b border-slate-100">
            <tr>
              <th className="p-4 pl-6">Customer</th>
              <th className="p-4">Location</th>
              <th className="p-4">Bookings</th>
              <th className="p-4">Reviews</th>
              <th className="p-4">Joined</th>
              <th className="p-4">Status</th>
              <th className="p-4 pr-6 text-right">Actions</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-100">
            {loading ? (
              <tr>
                <td colSpan={7} className="p-8 text-center text-xs text-slate-400">
                  Loading customers...
                </td>
              </tr>
            ) : error ? (
              <tr>
                <td colSpan={7} className="p-8 text-center text-xs text-red-500">
                  {error}
                </td>
              </tr>
            ) : filteredCustomers.length > 0 ? (
              filteredCustomers.map((customer) => (
                <tr key={customer.id} className="text-xs text-slate-600 hover:bg-slate-50/40 transition-colors">
                  <td className="p-4 pl-6">
                    <div className="flex items-center gap-3">
                      <img src={customer.avatar} onError={showDefaultAvatar} className="w-9 h-9 rounded-xl object-cover bg-slate-100" alt="" />
                      <div>
                        <p className="font-bold text-slate-800">{customer.name}</p>
                        <p className="mt-0.5 text-[10px] text-slate-400">{customer.email}</p>
                      </div>
                    </div>
                  </td>
                  <td className="p-4 align-middle font-medium text-slate-700">{customer.location}</td>
                  <td className="p-4 align-middle tabular-nums text-slate-500">{customer.bookings}</td>
                  <td className="p-4 align-middle text-slate-600">{customer.reviews}</td>
                  <td className="p-4 align-middle text-slate-500">{customer.joined}</td>
                  <td className="p-4 align-middle">
                    <span className={`px-2 py-0.5 text-[10px] font-bold rounded-md ${
                      customer.status === 'Verified'
                        ? 'bg-emerald-50 text-emerald-600'
                        : 'bg-amber-50 text-amber-600'
                    }`}>
                      {customer.status}
                    </span>
                  </td>
                  <td className="p-4 pr-6 align-middle">
                    <div className="flex justify-end gap-0.5 text-slate-400">
                      <button
                        type="button"
                        onClick={() => setSelectedCustomer(customer)}
                        className="p-2 transition-colors hover:text-teal-700"
                        title="View profile"
                      >
                        <Eye size={15} />
                      </button>
                      <button
                        type="button"
                        onClick={() => {
                          const params = new URLSearchParams({
                            role: 'customer',
                            search: customer.email
                          });

                          navigate(`/admin/users?${params.toString()}`);
                        }}
                        className="p-2 transition-colors hover:text-slate-700"
                        title="Manage account"
                      >
                        <UserCog size={15} />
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

      <div className="flex items-center justify-between gap-3 text-xs text-slate-500">
        <span>
          Page {totalPages === 0 ? 0 : page + 1} of {totalPages}
        </span>

        <div className="flex gap-2">
          <button
            type="button"
            onClick={() => setPage((current) => current - 1)}
            disabled={loading || page === 0}
            className="rounded-xl border border-slate-200 bg-white px-4 py-2 font-medium text-slate-600 disabled:cursor-not-allowed disabled:opacity-50"
          >
            Previous
          </button>
          <button
            type="button"
            onClick={() => setPage((current) => current + 1)}
            disabled={loading || totalPages === 0 || page + 1 >= totalPages}
            className="rounded-xl border border-slate-200 bg-white px-4 py-2 font-medium text-slate-600 disabled:cursor-not-allowed disabled:opacity-50"
          >
            Next
          </button>
        </div>
      </div>

      {selectedCustomer && (
        <div
          className="fixed inset-0 z-50 flex items-end justify-center bg-slate-950/40 p-0 backdrop-blur-[2px] sm:items-center sm:p-6"
          onClick={closeProfile}
        >
          <div
            role="dialog"
            aria-modal="true"
            aria-labelledby="customer-profile-title"
            className="max-h-[90vh] w-full max-w-2xl overflow-y-auto rounded-t-3xl bg-white shadow-2xl sm:rounded-3xl"
            onClick={(event) => event.stopPropagation()}
          >
            <div className="flex items-start justify-between border-b border-slate-100 p-6">
              <div className="flex items-center gap-4">
                <img
                  src={selectedCustomer.avatar}
                  onError={showDefaultAvatar}
                  alt={selectedCustomer.name}
                  className="h-14 w-14 rounded-2xl bg-slate-100 object-cover"
                />
                <div>
                  <p className="text-xs font-semibold text-teal-600">
                    Customer profile
                  </p>
                  <h2
                    id="customer-profile-title"
                    className="mt-0.5 text-xl font-bold text-slate-900"
                  >
                    {selectedCustomer.name}
                  </h2>
                  <p className="mt-1 text-xs text-slate-400">
                    {selectedCustomer.email} • {selectedCustomer.location}
                  </p>
                </div>
              </div>

              <button
                type="button"
                onClick={closeProfile}
                className="rounded-xl p-2 text-slate-400 transition-colors hover:bg-slate-100 hover:text-slate-700"
                aria-label="Close customer profile"
              >
                <X size={18} />
              </button>
            </div>

            <div className="space-y-6 p-4 sm:p-6">
              <div className="grid grid-cols-2 gap-3 sm:grid-cols-3">
                <ProfileField
                  label="Phone"
                  value={selectedCustomer.phone}
                />
                <ProfileField
                  label="Location"
                  value={selectedCustomer.location}
                />
                <ProfileField
                  label="Member Since"
                  value={selectedCustomer.joined}
                />
                <ProfileField
                  label="Total Bookings"
                  value={selectedCustomer.statsInfo.totalBookings ?? 0}
                />
                <ProfileField
                  label="Completed Bookings"
                  value={selectedCustomer.statsInfo.completedBookings ?? 0}
                />
                <ProfileField
                  label="Cancelled Bookings"
                  value={selectedCustomer.statsInfo.cancelledBookings ?? 0}
                />
                <ProfileField
                  label="Reviews"
                  value={selectedCustomer.statsInfo.reviews ?? 0}
                />
                <ProfileField
                  label="Total Spending"
                  value={`${selectedCustomer.statsInfo.totalSpending ?? 0} ${
                    selectedCustomer.statsInfo.currency ?? 'DH'
                  }`}
                />
                <ProfileField
                  label="Preferred Contact"
                  value={
                    selectedCustomer.preferencesInfo.preferredContactMethod
                    ?? 'Not provided'
                  }
                />
              </div>

              <div className="flex flex-wrap items-center gap-3 rounded-2xl border border-slate-100 bg-slate-50 p-4">
                <div>
                  <p className="text-[10px] font-bold uppercase tracking-wider text-slate-400">
                    Verification
                  </p>
                  <p className="mt-1 text-sm font-bold text-slate-800">
                    {selectedCustomer.status}
                  </p>
                </div>

                <div className="mx-2 h-9 w-px bg-slate-200" />

                <div>
                  <p className="text-[10px] font-bold uppercase tracking-wider text-slate-400">
                    Profile completion
                  </p>
                  <p className="mt-1 text-sm font-bold text-slate-800">
                    {selectedCustomer.profileCompletion}%
                  </p>
                </div>
              </div>
            </div>

            <div className="flex items-center justify-end p-4 pt-0 sm:p-6 sm:pt-0">
              <button
                type="button"
                onClick={closeProfile}
                className="rounded-xl border border-slate-200 bg-white px-4 py-2.5 text-xs font-semibold text-slate-600 hover:bg-slate-50"
              >
                Close
              </button>
            </div>
          </div>
        </div>
      )}

    </div>
  );
};

export default AdminCustomers;
