import { Plus } from "lucide-react";

export default function DashboardHeader({ company, onNewBooking }) {
  return (
    <header className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3 sm:gap-4 mb-4 sm:mb-0">
      <div className="text-center sm:text-left">
        <h1 className="text-xl sm:text-2xl font-bold text-slate-900">
          Dashboard
        </h1>

        <p className="mt-1 text-xs sm:text-sm text-slate-500">
          Welcome back, {company?.name || "Company"}! Here's what's happening with your projects.
        </p>

        <p className="mt-1 text-[10px] sm:text-xs text-slate-400">
          {company?.type} · {company?.location}
        </p>
      </div>

      <div className="flex shrink-0 items-center gap-3 w-full sm:w-auto justify-center sm:justify-end">
        <button
          type="button"
          onClick={onNewBooking}
          className="flex items-center gap-2 rounded-lg bg-violet-600 px-4 py-2.5 text-sm font-medium text-white transition-colors hover:bg-violet-700 w-full sm:w-auto"
        >
          <Plus size={17} color="#fff" />
          <span className="text-white">New Booking</span>
        </button>
      </div>
    </header>
  );
}