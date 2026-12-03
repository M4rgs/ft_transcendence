import { Bell, Plus } from "lucide-react";

export default function DashboardHeader({ company, onNewBooking }) {
  return (
    <header className="flex items-center justify-between gap-4">
      <div>
        <h1 className="text-2xl font-bold text-slate-900">
          Dashboard
        </h1>

        <p className="mt-1 text-sm text-slate-500">
          Welcome back, {company?.name || "Company"}! Here's what's happening with your projects.
        </p>

        <p className="mt-1 text-xs text-slate-400">
          {company?.type} · {company?.location}
        </p>
      </div>

      <div className="flex shrink-0 items-center gap-3">
        <button
          type="button"
          aria-label="Notifications"
          className="relative rounded-lg border border-slate-200 bg-white p-2.5 text-slate-600 hover:bg-slate-50"
        >
          <Bell size={19} />
          <span className="absolute right-2 top-2 h-2 w-2 rounded-full bg-violet-600" />
        </button>

        <button
          type="button"
          onClick={onNewBooking}
          className="flex items-center gap-2 rounded-lg bg-violet-600 px-4 py-2.5 text-sm font-medium text-white transition-colors hover:bg-violet-700"
        >
          <Plus size={17} color={"#fff"}/>
          <span className="text-white">New Booking</span>
        </button>
      </div>
    </header>
  );
}