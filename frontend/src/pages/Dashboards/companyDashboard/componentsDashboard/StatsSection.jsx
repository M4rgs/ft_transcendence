
import {
  FolderKanban,
  CalendarDays,
  Wallet,
  Users,
} from "lucide-react";

import StatCard from "../../../../components/common/StatCard";

export default function StatsSection({ stats, activeBookings}) {
  const spending = Number(stats?.totalSpending || 0);

  const cards = [
    {
      title: "Total Projects",
      value: stats?.totalProjects ?? 0,
      subtitle: "Across all projects",
      icon: FolderKanban,
    },
    {
      title: "Active Bookings",
      value: activeBookings ?? 0,
      subtitle: "Pending and ongoing bookings",
      icon: CalendarDays,
    },
    {
      title: "Total Spending",
      value: `${spending.toLocaleString("en-US")} MAD`,
      subtitle: "Expenses and completed bookings",
      icon: Wallet,
    },
    {
      title: "Booked Workers",
      value: stats?.workersHired ?? 0,
      subtitle: "Unique workers booked for your projects",
      icon: Users,
    },
  ];

  return (
    <section className="mt-5 grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">
      {cards.map((card) => (
        <StatCard
          key={card.title}
          title={card.title}
          value={card.value}
          subtitle={card.subtitle}
          icon={card.icon}
        />
      ))}
    </section>
  );
}
