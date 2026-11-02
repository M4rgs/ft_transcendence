import React, { useState, useEffect } from 'react';
import { ChevronRight, Check, Eye } from 'lucide-react';

const verfication_stat = [
  { "Pending Verification": "34", "Workers": "30", "Companies": "6" }
];



const mapUser = (apiUser) => ({
  id: apiUser.id,
  name: apiUser.email,
  role: apiUser.role,
  location: apiUser.phone,
  timeAgo: `Submitted ${apiUser.createdAt}`,
  avatar: `https://api.dicebear.com/7.x/avataaars/svg?seed=${apiUser.email}`,
  status: 'Pending',
  verifications: [
    { title: "Identity Document", status: "Validated", type: "success" },
    { title: "Professional Certificate", status: "Validated", type: "success" },
    { title: "Phone Verification", status: "Validated", type: "success" },
    { title: "Portfolio", status: "Validated", type: "success" }
  ]
});

const StatCard = ({ label, value }) => {
  return (
    <div className="flex-1 min-w-fit bg-white rounded-2xl p-4 border border-slate-100 shadow-[0_2px_8px_-3px_rgba(0,0,0,0.05)] hover:shadow-md transition-shadow">      
      <p className="text-xs font-medium text-slate-400 mb-2 whitespace-nowrap">{label}</p>
      <p className="text-3xl font-bold text-slate-900 tracking-tight">{value}</p>
    </div>
  );
};

const AdminVerification = () => {
  const statsObject = verfication_stat[0];
  const [selectedUserId, setSelectedUserId] = useState(1);
  const [reviewerNote, setReviewerNote] = useState('');

  const [users, setUsers] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  useEffect(() => {
      const load = async () => {
        try 
        {
          const res = await fetch('/api/admin/verifications', {
            credentials: 'include'});

          if (!res.ok) 
            throw new Error('HTTP ' + res.status);

          const data = await res.json();
          setUsers(data.map(mapUser));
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
      load();
    }, []);

  const handleApprove = async (id) => {
    const res = await fetch(`/api/admin/verifications/${id}/approve`, {
      method: 'PATCH',
      credentials: 'include'
    });
    if (res.ok) {
      setUsers(prev => prev.filter(u => u.id !== id));
    }
  };

  const handleReject = async (id) => {
    const res = await fetch(`/api/admin/verifications/${id}/reject`, {
      method: 'PATCH',
      headers: { 'Content-Type': 'application/json' },
      credentials: 'include',
      body: JSON.stringify({ reason: reviewerNote })
    });
    if (res.ok) {
      setUsers(prev => prev.filter(u => u.id !== id));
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
          <h1 className="text-2xl font-bold text-slate-900 tracking-tight">Bookings</h1>
          <p className="text-sm text-slate-400 mt-0.5">Track marketplace work from request to settlement.</p>
        </div>
      </div>

      {/* ── Stat Cards Layout ── */}
      <div className="flex flex-nowrap items-stretch gap-4 w-full overflow-x-auto pb-1">
        {Object.entries(statsObject).map(([label, value]) => (
          <StatCard key={label} label={label} value={value} />
        ))}
      </div>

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
        </div>

        {/* Right Detail Card Section */}
        <div className="lg:col-span-7 bg-white rounded-2xl p-6 border border-slate-100 shadow-sm space-y-6">
          
          {/* Detail Header */}
          <div className="flex items-start justify-between">
            <div>
              <span className="text-xs font-medium text-slate-400 block mb-1">Detailed verification</span>
              <h2 className="text-xl font-bold text-slate-900 tracking-tight">{selectedUser.name}</h2>
            </div>
            <span className="px-3 py-1 bg-amber-50 text-amber-600 border border-amber-200/50 text-xs font-medium rounded-full">
              {selectedUser.status}
            </span>
          </div>

          {/* Verification Cards Grid */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            {selectedUser.verifications.map((item, idx) => (
              <div
                key={idx}
                className="flex items-center gap-3 p-3.5 bg-slate-50/70 rounded-xl border border-slate-100"
              >
                <div
                  className={`w-8 h-8 rounded-lg flex items-center justify-center shrink-0 ${
                    item.type === 'success' ? 'bg-emerald-100/60 text-emerald-600' : 'bg-amber-100/60 text-amber-600'
                  }`}
                >
                  {item.type === 'success' ? (
                    <Check className="w-4 h-4 stroke-[2.5]" />
                  ) : (
                    <Eye className="w-4 h-4 stroke-[2.5]" />
                  )}
                </div>
                <div>
                  <h4 className="text-xs font-bold text-slate-800 leading-snug">{item.title}</h4>
                  <p className="text-[11px] font-medium text-slate-400 mt-0.5">{item.status}</p>
                </div>
              </div>
            ))}
          </div>

          {/* Reviewer Note Input */}
          <div className="space-y-2">
            <label className="text-xs font-bold text-slate-800 block">Reviewer note</label>
            <textarea
              rows={3}
              value={reviewerNote}
              onChange={(e) => setReviewerNote(e.target.value)}
              placeholder="Add a private verification note..."
              className="w-full p-3.5 bg-white rounded-xl border border-slate-200 text-xs text-slate-700 placeholder:text-slate-400 focus:outline-none focus:ring-2 focus:ring-emerald-500/20 focus:border-emerald-500 transition-all resize-none"
            />
          </div>

          {/* Action Buttons */}
          <div className="flex items-center gap-3 pt-1">
            <button onClick={() => handleApprove(selectedUser.id)} className="px-5 py-2.5 bg-[#007a64] hover:bg-[#006855] !text-white text-xs font-semibold rounded-lg transition-colors shadow-sm">
              Approve
            </button>
            <button className="px-4 py-2.5 bg-white border border-slate-200 hover:bg-slate-50 text-slate-700 text-xs font-semibold rounded-lg transition-colors">
              Request information
            </button>
            <button onClick={() => handleReject(selectedUser.id)} className="px-4 py-2.5 bg-rose-50 hover:bg-rose-100/80 !text-rose-600 text-xs font-semibold rounded-lg transition-colors">
              Reject
            </button>
          </div>

        </div>

      </div>

    </div>
  );
};

export default AdminVerification;