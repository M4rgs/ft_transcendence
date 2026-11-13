import { useState, useEffect } from 'react';
import { ChevronRight, Eye, Users, Clock3, CircleCheck, CircleX} from 'lucide-react';

const mapUser = (worker) => ({
  id: worker.id,
  name:
    `${worker.firstName ?? ''} ${worker.lastName ?? ''}`.trim()
    || `Worker #${worker.id}`,
  role: worker.profession ?? 'Worker',
  location: worker.location ?? '—',
  timeAgo: 'Pending verification',
  avatar:
    worker.avatar
    || `https://api.dicebear.com/7.x/avataaars/svg?seed=${worker.id}`,
  status: worker.verified,
  details: [
    {
      title: 'Phone',
      value: worker.phone ?? 'Not provided'
    },
    {
      title: 'Profession',
      value: worker.profession ?? 'Not provided'
    },
    {
      title: 'Experience',
      value:
        worker.experience != null
          ? `${worker.experience} years`
          : 'Not provided'
    },
    {
      title: 'Primary skills',
      value: worker.primarySkills ?? 'Not provided'
    }
  ]
});


const StatCard = ({label, value, description, icon: Icon,iconStyle}) => (
  <div className="w-full flex items-center justify-between bg-white rounded-2xl p-5 border border-slate-100 shadow-sm">
    <div className="flex items-center gap-3 min-w-0">
      <div
        className={`w-11 h-11 rounded-xl flex items-center justify-center shrink-0 ${iconStyle}`}
      >
        <Icon size={20} />
      </div>

      <div className="min-w-0">
        <p className="text-xs font-semibold text-slate-500">
          {label}
        </p>

        <p className="text-[11px] text-slate-400 mt-1">
          {description}
        </p>
      </div>
    </div>

    <p className="text-3xl font-bold text-slate-900 ml-3">
      {value}
    </p>
  </div>
);
const AdminVerification = () => {
  const [selectedUserId, setSelectedUserId] = useState(null);
  const [reviewerNote, setReviewerNote] = useState('');
  const [actionError, setActionError] = useState(null);
  const [actionWorkerId, setActionWorkerId] = useState(null);

  const [users, setUsers] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  const [page, setPage] = useState(0);
  const [totalPages, setTotalPages] = useState(0);
  const pageSize = 10;

  const [stats, setStats] = useState({
    totalWorkers: 0,
    pendingWorkers: 0,
    rejectedWorkers: 0,
    verifiedWorkers: 0
  });
  const [statsError, setStatsError] = useState(null);

  useEffect(() => {
    const loadWorkers = async () => {
      setLoading(true);
      setError(null);

      try {
        const response = await fetch(
          `/api/admin/verifications?page=${page}&size=${pageSize}`,
          {
            credentials: 'include'
          }
        );

        if (!response.ok) {
          throw new Error(`Failed to load workers (${response.status})`);
        }

        const data = await response.json();
        const mappedUsers = data.content.map(mapUser);

        setUsers(mappedUsers);
        setTotalPages(data.totalPages);
        setSelectedUserId(mappedUsers[0]?.id ?? null);
        setReviewerNote('');
        setActionError(null);
      } catch (error) {
        setError(error.message);
      } finally {
        setLoading(false);
      }
    };

    loadWorkers();
  }, [page]);

  useEffect(() => {
    const loadStats = async () => {
      setStatsError(null);

      try {
        const response = await fetch('/api/admin/verifications/stats',
          {
            credentials: 'include'
          }
        );

        if (!response.ok) {
          throw new Error(
            `Failed to load statistics (${response.status})`
          );
        }

        const data = await response.json();
        setStats(data);
      } catch (error) {
        setStatsError(error.message);
      }
    };

    loadStats();
  }, []);

  const handleApprove = async (id) => {
    setActionWorkerId(id);
    setActionError(null);

    try {
      const response = await fetch(
        `/api/admin/verifications/${id}/approve`,
        {
          method: 'PATCH',
          credentials: 'include'
        }
      );

      if (!response.ok) {
        let message = `Request failed with status ${response.status}`;

        try {
          const body = await response.json();

          if (body.message) {
            message = body.message;
          }
        } catch {
          // The error response was not JSON.
        }

        throw new Error(message);
      }

      setUsers((current) =>
        current.filter((worker) => worker.id !== id)
      );
      setStats((current) => ({
        ...current,
        pendingWorkers: Math.max(0, current.pendingWorkers - 1),
        verifiedWorkers: current.verifiedWorkers + 1
      }));
      setReviewerNote('');
    } catch (error) {
      setActionError(error.message);
    } finally {
      setActionWorkerId(null);
    }
  };

const handleReject = async (id) => {
  const reason = reviewerNote.trim();
  setActionError(null);

  if (!reason) {
    setActionError('A rejection reason is required');
    return;
  }
  setActionWorkerId(id);
  try {
    const response = await fetch(
      `/api/admin/verifications/${id}/reject`,
      {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        credentials: 'include',
        body: JSON.stringify({ reason })
      }
    );

    if (!response.ok) {
      let message = `Request failed with status ${response.status}`;

      try {
        const body = await response.json();

        if (body.message) {
          message = body.message;
        }
      } catch {
        // The error response was not JSON.
      }

      throw new Error(message);
    }

    setUsers((current) =>
      current.filter((worker) => worker.id !== id)
    );
    setStats((current) => ({
      ...current,
      pendingWorkers: Math.max(0, current.pendingWorkers - 1),
      rejectedWorkers: current.rejectedWorkers + 1
    }));
    setReviewerNote('');
  } catch (error) {
    setActionError(error.message);
  } finally {
    setActionWorkerId(null);
  }
};
  
  const selectedUser = users.find(u => u.id === selectedUserId) || users[0];
  if (loading) return <div className="p-8">Loading...</div>;
  if (error)   return <div className="p-8">Error: {error}</div>;
  if (!selectedUser) return <div className="p-8">No pending verifications</div>;

  return (
    <div className="p-8 space-y-6 bg-[#f8fafc] min-h-screen font-sans">
      
      {/* Page Top Header Bar */}
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold text-slate-900 tracking-tight">
            Worker Verification
          </h1>

          <p className="text-sm text-slate-400 mt-0.5">
            Review and manage pending worker verification requests.
          </p>
        </div>
      </div>

      {/* ── Stat Cards Layout ── */}
      <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-4">
        <StatCard
          label="Total Workers"
          value={statsError ? '—' : stats.totalWorkers}
          description="All registered workers"
          icon={Users}
          iconStyle="bg-blue-50 text-blue-600"
        />
      
        <StatCard
          label="Pending"
          value={statsError ? '—' : stats.pendingWorkers}
          description="Waiting for review"
          icon={Clock3}
          iconStyle="bg-amber-50 text-amber-600"
        />
      
        <StatCard
          label="Verified"
          value={statsError ? '—' : stats.verifiedWorkers}
          description="Verified workers"
          icon={CircleCheck}
          iconStyle="bg-emerald-50 text-emerald-600"
        />
      
        <StatCard
          label="Rejected"
          value={statsError ? '—' : stats.rejectedWorkers}
          description="Rejected requests"
          icon={CircleX}
          iconStyle="bg-rose-50 text-rose-600"
        />
      </div>

      {statsError && (
        <p
          role="alert"
          className="text-xs text-amber-700 bg-amber-50 border border-amber-200 rounded-lg px-3 py-2"
        >
          Verification statistics are temporarily unavailable.
        </p>
      )}

      {/* ── Main Content Area (Split Grid) ── */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
        
        {/* Left List Section */}
        <div className="lg:col-span-5 space-y-3">
          {users.map((user) => {
            const isSelected = user.id === selectedUserId;
            return (
              <div
                key={user.id}
                onClick={() => setSelectedUserId(user.id)}
                className={`flex items-center justify-between p-4 rounded-2xl cursor-pointer transition-all duration-150 ${
                  isSelected
                    ? 'bg-white border-2 border-emerald-500 shadow-sm'
                    : 'bg-white border border-slate-100 hover:border-slate-200 shadow-sm'
                }`}
              >
                <div className="flex items-center gap-3.5">
                  <img
                    src={user.avatar}
                    alt={user.name}
                    className="w-12 h-12 rounded-xl object-cover"
                  />
                  <div>
                    <h3 className="font-semibold text-slate-900 text-sm leading-tight">{user.name}</h3>
                    <p className="text-xs font-medium text-emerald-600 mt-0.5">
                      {user.role} <span className="text-slate-300 mx-0.5">•</span> {user.location}
                    </p>
                    <p className="text-[11px] text-slate-400 mt-1">{user.timeAgo}</p>
                  </div>
                </div>
                <ChevronRight className="w-4 h-4 text-slate-300" />
              </div>
            );
          })}
            {totalPages > 1 && (
            <div className="flex items-center justify-between pt-3">
              <button
                type="button"
                disabled={page === 0}
                onClick={() => setPage((current) => current - 1)}
                className="px-3 py-2 text-xs font-semibold bg-white border border-slate-200 rounded-lg disabled:opacity-50 disabled:cursor-not-allowed"
              >
                Previous
              </button>

              <span className="text-xs text-slate-500">
                Page {page + 1} of {totalPages}
              </span>

              <button
                type="button"
                disabled={page >= totalPages - 1}
                onClick={() => setPage((current) => current + 1)}
                className="px-3 py-2 text-xs font-semibold bg-white border border-slate-200 rounded-lg disabled:opacity-50 disabled:cursor-not-allowed"
              >
                Next
              </button>
            </div>
            )}
        </div>

        {/* Right Detail Card Section */}
        <div className="lg:col-span-7 bg-white rounded-2xl p-6 border border-slate-100 shadow-sm space-y-6">
          
          {/* Detail Header */}
          <div className="flex items-start justify-between">
            <div>
              <span className="text-xs font-medium text-slate-400 block mb-1">Worker information</span>
              <h2 className="text-xl font-bold text-slate-900 tracking-tight">{selectedUser.name}</h2>
            </div>
            <span className="px-3 py-1 bg-amber-50 text-amber-600 border border-amber-200/50 text-xs font-medium rounded-full">
              {selectedUser.status}
            </span>
          </div>

          {/* Worker Information Grid */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            {selectedUser.details.map((item) => (
              <div
                key={item.title}
                className="flex items-center gap-3 p-3.5 bg-slate-50/70 rounded-xl border border-slate-100"
              >
                <div className="w-8 h-8 rounded-lg flex items-center justify-center shrink-0 bg-teal-50 text-teal-600">
                  <Eye className="w-4 h-4 stroke-[2.5]" />
                </div>
            
                <div>
                  <h4 className="text-xs font-bold text-slate-800">
                    {item.title}
                  </h4>
            
                  <p className="text-[11px] font-medium text-slate-400 mt-0.5">
                    {item.value}
                  </p>
                </div>
              </div>
            ))}
          </div>

          {/* Reviewer Note Input */}
          <div className="space-y-2">
            <label className="text-xs font-bold text-slate-800 block">Reviewer note</label>
            <textarea
              rows={3}
              maxLength={1000}
              value={reviewerNote}
              onChange={(e) => {setReviewerNote(e.target.value); setActionError(null);}}
              placeholder="Add a private verification note..."
              className="w-full p-3.5 bg-white rounded-xl border border-slate-200 text-xs text-slate-700 placeholder:text-slate-400 focus:outline-none focus:ring-2 focus:ring-emerald-500/20 focus:border-emerald-500 transition-all resize-none"
            />
          </div>
          <div className="flex justify-end">
            <span
              className={`text-[11px] ${
                reviewerNote.length >= 900
                  ? 'text-amber-600'
                  : 'text-slate-400'
              }`}
            >
              {reviewerNote.length}/1000
            </span>
          </div>
          {actionError && (
            <p
              role="alert"
              className="text-xs text-red-600 bg-red-50 border border-red-100 rounded-lg px-3 py-2"
            >
              {actionError}
            </p>
          )}
          {/* Action Buttons */}
          <div className="flex items-center gap-3 pt-1">
            <button
              type="button"
              onClick={() => handleApprove(selectedUser.id)}
              disabled={actionWorkerId === selectedUser.id}
              className="px-5 py-2.5 bg-[#007a64] hover:bg-[#006855] !text-white text-xs font-semibold rounded-lg transition-colors shadow-sm disabled:opacity-50 disabled:cursor-not-allowed"
            >
              Approve
            </button>
            <button
              type="button"
              onClick={() => handleReject(selectedUser.id)}
              disabled={actionWorkerId === selectedUser.id}
              className="px-4 py-2.5 bg-rose-50 hover:bg-rose-100/80 !text-rose-600 text-xs font-semibold rounded-lg transition-colors disabled:opacity-50 disabled:cursor-not-allowed"
            >
              Reject
            </button>
          </div>

        </div>

      </div>

    </div>
  );
};

export default AdminVerification;
