import React, { useState } from 'react';
import { Search, SlidersHorizontal, Flag, ShieldCheck, Star } from 'lucide-react';

const statsData = [
  { label: "Total Reviews", value: "18,426" },
  { label: "Positive", value: "16,884" },
  { label: "Flagged", value: "42" },
  { label: "Pending Moderation", value: "18" },
];

const mockReviews = [
  {
    id: 1,
    author: "Amal Rami",
    avatar: "https://images.unsplash.com/photo-1534528741775-53994a69daeb?auto=format&fit=crop&q=80&w=200",
    reviewedUser: "Ahmed El Armani",
    rating: 5.0,
    status: "Approved",
    comment: "Excellent work, punctual and left the kitchen clean.",
    category: "Electrical repair",
    date: "22 May 2026",
  },
  {
    id: 2,
    author: "Hassan Berrada",
    avatar: "https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?auto=format&fit=crop&q=80&w=200",
    reviewedUser: "Karim Idrissi",
    rating: 2.0,
    status: "Pending",
    comment: "The repair did not solve the leak and I need support.",
    category: "Electrical repair",
    date: "22 May 2026",
  },
  {
    id: 3,
    author: "Nadia El Mansouri",
    avatar: "https://images.unsplash.com/photo-1517841905240-472988babdf9?auto=format&fit=crop&q=80&w=200",
    reviewedUser: "Rachid Amrani",
    rating: 1.0,
    status: "Flagged",
    comment: "Repeated copy posted from several new accounts.",
    category: "Electrical repair",
    date: "22 May 2026",
  },
];

const StatCard = ({ label, value }) => (
  <div className="flex-1 min-w-[200px] bg-white rounded-2xl p-5 border border-slate-100 shadow-[0_2px_8px_-3px_rgba(0,0,0,0.04)]">
    <p className="text-xs font-medium text-slate-400 mb-2">{label}</p>
    <p className="text-3xl font-bold text-slate-900 tracking-tight">{value}</p>
  </div>
);

const AdminReviews = () => {
  const [searchQuery, setSearchQuery] = useState('');
  const [ratingFilter, setRatingFilter] = useState('');
  const [statusFilter, setStatusFilter] = useState('');
  const [dateFilter, setDateFilter] = useState('');

  const getStatusBadge = (status) => {
    switch (status) {
      case 'Approved':
        return 'bg-emerald-50 text-emerald-600 border-emerald-200/60';
      case 'Pending':
        return 'bg-amber-50 text-amber-600 border-amber-200/60';
      case 'Flagged':
        return 'bg-rose-50 text-rose-600 border-rose-200/60';
      default:
        return 'bg-slate-50 text-slate-600 border-slate-200';
    }
  };

  return (
    <div className="p-8 space-y-6 bg-[#f8fafc] min-h-screen font-sans">
      {/* Header */}
      <div>
        <h1 className="text-2xl font-bold text-slate-900 tracking-tight">Review Moderation</h1>
        <p className="text-sm text-slate-400 mt-0.5">
          Protect authentic feedback while investigating abuse and fraud.
        </p>
      </div>

      {/* Top Stat Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        {statsData.map((stat) => (
          <StatCard key={stat.label} label={stat.label} value={stat.value} />
        ))}
      </div>

      {/* Search and Filters Bar */}
      <div className="bg-white rounded-2xl p-4 border border-slate-100 shadow-sm flex flex-wrap lg:flex-nowrap items-center gap-3">
        {/* Search Input */}
        <div className="relative flex-1 min-w-[240px]">
          <Search className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
          <input
            type="text"
            placeholder="Search reviews..."
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            className="w-full pl-10 pr-4 py-2.5 bg-slate-50/80 rounded-xl text-xs text-slate-800 placeholder:text-slate-400 border border-slate-100 focus:outline-none focus:ring-2 focus:ring-emerald-500/20 focus:bg-white transition-all"
          />
        </div>

        {/* Filters */}
        <div className="flex items-center gap-2 flex-wrap sm:flex-nowrap">
          <select
            value={ratingFilter}
            onChange={(e) => setRatingFilter(e.target.value)}
            className="px-3.5 py-2.5 bg-white border border-slate-200 rounded-xl text-xs font-medium text-slate-600 focus:outline-none focus:border-slate-300"
          >
            <option value="">Rating</option>
            <option value="5">5 Stars</option>
            <option value="4">4 Stars</option>
            <option value="3">3 Stars</option>
            <option value="2">2 Stars</option>
            <option value="1">1 Star</option>
          </select>

          <select
            value={statusFilter}
            onChange={(e) => setStatusFilter(e.target.value)}
            className="px-3.5 py-2.5 bg-white border border-slate-200 rounded-xl text-xs font-medium text-slate-600 focus:outline-none focus:border-slate-300"
          >
            <option value="">Status</option>
            <option value="approved">Approved</option>
            <option value="pending">Pending</option>
            <option value="flagged">Flagged</option>
          </select>

          <select
            value={dateFilter}
            onChange={(e) => setDateFilter(e.target.value)}
            className="px-3.5 py-2.5 bg-white border border-slate-200 rounded-xl text-xs font-medium text-slate-600 focus:outline-none focus:border-slate-300"
          >
            <option value="">Date</option>
            <option value="today">Today</option>
            <option value="week">This Week</option>
            <option value="month">This Month</option>
          </select>

          <button className="p-2.5 bg-white border border-slate-200 rounded-xl text-slate-600 hover:bg-slate-50 transition-colors">
            <SlidersHorizontal className="w-4 h-4" />
          </button>
        </div>
      </div>

      {/* Review Cards List */}
      <div className="space-y-3">
        {mockReviews.map((review) => (
          <div
            key={review.id}
            className="bg-white rounded-2xl p-5 border border-slate-100 shadow-sm flex flex-col sm:flex-row items-start justify-between gap-4"
          >
            {/* Left Info Section */}
            <div className="flex items-start gap-4">
              <img
                src={review.avatar}
                alt={review.author}
                className="w-12 h-12 rounded-2xl object-cover shrink-0"
              />
              <div className="space-y-1.5">
                <div className="flex items-center flex-wrap gap-2">
                  <span className="font-bold text-slate-900 text-sm">{review.author}</span>
                  <span className="text-xs text-slate-400 font-normal">reviewed</span>
                  <span className="text-xs font-medium text-slate-500">{review.reviewedUser}</span>

                  {/* Rating Badge */}
                  <span className="inline-flex items-center gap-1 text-xs font-semibold text-amber-500 ml-1">
                    <Star className="w-3.5 h-3.5 fill-amber-400 stroke-amber-400" />
                    {review.rating.toFixed(1)}
                  </span>

                  {/* Status Badge */}
                  <span
                    className={`ml-1 px-2.5 py-0.5 rounded-full text-[11px] font-semibold border ${getStatusBadge(
                      review.status
                    )}`}
                  >
                    {review.status}
                  </span>
                </div>

                {/* Comment */}
                <p className="text-xs text-slate-600 font-normal leading-relaxed">{review.comment}</p>

                {/* Meta details */}
                <p className="text-[11px] text-slate-400 font-medium pt-1">
                  {review.category} <span className="mx-1">•</span> {review.date}
                </p>
              </div>
            </div>

            {/* Right Action Buttons */}
            <div className="flex items-center gap-2 self-end sm:self-center shrink-0">
              <button className="px-4 py-2 bg-slate-50 hover:bg-slate-100 text-slate-700 text-xs font-semibold rounded-xl transition-colors border border-slate-100">
                View
              </button>
              <button className="p-2 text-slate-400 hover:text-rose-500 hover:bg-rose-50 rounded-xl transition-colors">
                <Flag className="w-4 h-4" />
              </button>
              <button className="p-2 text-slate-400 hover:text-emerald-600 hover:bg-emerald-50 rounded-xl transition-colors">
                <ShieldCheck className="w-4 h-4" />
              </button>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
};

export default AdminReviews;