import { getLocalDateKey } from "../Bookings/dateRange.js";

const PROFESSION_COLORS = ["#0f766e", "#3b82f6", "#f59e0b", "#8b5cf6", "#ec4899"];

function getChartMonths(months, startDate, endDate, now) {
  const recordedMonths = [...months.keys()].sort();
  const sixMonthStart = getLocalDateKey(new Date(now.getFullYear(), now.getMonth() - 5, 1)).slice(0, 7);
  const currentMonth = getLocalDateKey(now).slice(0, 7);
  const firstMonth = startDate?.slice(0, 7)
    ?? [sixMonthStart, recordedMonths[0]].filter(Boolean).sort()[0];
  const lastMonth = endDate?.slice(0, 7)
    ?? [currentMonth, recordedMonths.at(-1)].filter(Boolean).sort().at(-1);
  const cursor = new Date(`${firstMonth}-01T00:00:00`);
  const timeline = [];

  for (let month = firstMonth; month <= lastMonth; month = getLocalDateKey(cursor).slice(0, 7)) {
    const totals = months.get(month);
    timeline.push({
      month: cursor.toLocaleDateString("en-GB", { month: "short", year: "numeric" }),
      bookings: totals?.bookings ?? 0,
      spent: (totals?.spent ?? 0) / 100,
      average: totals?.pricedBookings ? totals.spent / totals.pricedBookings / 100 : 0,
    });
    cursor.setMonth(cursor.getMonth() + 1);
  }
  return timeline;
}

export function buildSpendingData(bookings, { startDate, endDate }, now = new Date()) {
  const currentMonth = getLocalDateKey(now).slice(0, 7);
  const rows = bookings.map((booking) => {
    const date = getLocalDateKey(booking.date || booking.scheduledAt || booking.createdAt);
    const amount = booking.price == null || booking.price === "" ? NaN : Number(booking.price);
    return {
      booking,
      date,
      completed: booking.status?.trim().toUpperCase() === "COMPLETED",
      amountInCents: Number.isFinite(amount) ? Math.round(amount * 100) : null,
    };
  }).filter(({ date }) => {
    if (!startDate && !endDate) return true;
    return date && (!startDate || date >= startDate) && (!endDate || date <= endDate);
  }).sort((first, second) => (second.date || "").localeCompare(first.date || ""));

  const months = new Map();
  const professions = new Map();
  let totalSpent = 0;
  let completedBookings = 0;
  let pricedBookings = 0;
  let spendingThisMonth = 0;

  for (const { booking, date, completed, amountInCents } of rows) {
    const monthKey = date?.slice(0, 7);
    const month = monthKey ? months.get(monthKey) ?? { bookings: 0, spent: 0, pricedBookings: 0 } : null;
    if (month) {
      month.bookings++;
      months.set(monthKey, month);
    }
    if (!completed) continue;

    completedBookings++;
    if (amountInCents == null) continue;

    pricedBookings++;
    totalSpent += amountInCents;
    if (monthKey === currentMonth) spendingThisMonth += amountInCents;
    if (month) {
      month.spent += amountInCents;
      month.pricedBookings++;
    }
    const profession = booking.worker?.profession?.trim() || "Other";
    professions.set(profession, (professions.get(profession) ?? 0) + amountInCents);
  }

  return {
    rows,
    summary: {
      totalSpent: totalSpent / 100,
      completedBookings,
      averageCompletedJob: pricedBookings ? totalSpent / pricedBookings / 100 : 0,
      spendingThisMonth: spendingThisMonth / 100,
      currency: "DH",
    },
    spendingOverTime: getChartMonths(months, startDate, endDate, now),
    spendingByProfession: [...professions.entries()].sort((first, second) => second[1] - first[1])
      .map(([name, value], index) => ({ name, value: value / 100, color: PROFESSION_COLORS[index % PROFESSION_COLORS.length] })),
  };
}
