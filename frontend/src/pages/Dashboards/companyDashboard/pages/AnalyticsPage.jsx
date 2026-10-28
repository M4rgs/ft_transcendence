import {
  FolderKanban,
  CalendarDays,
  Wallet,
  Users,
} from "lucide-react";

import StatCard from "./../componentsDashboard/StatCard";

const stats = [
  {
    title: "Total Projects",
    value: "24",
    subtitle: "18 completed",
    icon: FolderKanban,
  },
  {
    title: "Active Bookings",
    value: "12",
    subtitle: "2 pending confirmation",
    icon: CalendarDays,
  },
  {
    title: "Total Spending",
    value: "48,500 MAD",
    subtitle: "Across all projects",
    icon: Wallet,
  },
  {
    title: "Workers Hired",
    value: "36",
    subtitle: "Across all projects",
    icon: Users,
  },
];

export default function AnalyticsPage() {
  return (
    <div className="mb-6 flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
        <div>
          <h1 className="text-2xl font-bold text-slate-900">
            Projects
          </h1>
          <p className="mt-1 text-sm text-slate-500">
            Manage your active and upcoming projects.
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
            onClick={() => setShowForm(true)}
            className="flex items-center gap-2 rounded-lg bg-violet-600 px-4 py-2.5 text-sm font-medium text-white transition-colors hover:bg-violet-700"
          >
            <Plus size={17} />
            New Project
          </button>
        </div>
        <section className="mt-6 grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">
          {stats.map((stat) => (
            <StatCard
              key={stat.title}
              title={stat.title}
              value={stat.value}
              subtitle={stat.subtitle}
              icon={stat.icon}
            />
          ))}
        </section>
      </div>
  );
}
