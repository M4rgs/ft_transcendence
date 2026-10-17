import {
  FolderKanban,
  CalendarDays,
  Wallet,
  Users,
} from "lucide-react";

import StatCard from "./StatCard";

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

export default function StatsSection() {
  return (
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
  );
}
