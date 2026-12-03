import { useState } from "react";
import { WalletCards, CheckCircle2, CircleDollarSign, CalendarDays } from "lucide-react";
import { ResponsiveContainer, AreaChart, Area, CartesianGrid, XAxis, YAxis, Tooltip, PieChart, Pie, Cell, BarChart, Bar, } from "recharts";
import PageHeader from "../../../../components/common/PageHeader";
import Metric from "../../../../components/common/Metric";
import DateRangeFilter from "../Bookings/DateRangeFilter";
import { buildSpendingData } from "./spendingData";


function formatDate(date) {
  if (!date) return "—";
  return new Date(`${date}T00:00:00`).toLocaleDateString("en-GB", {
    day: "2-digit",
    month: "short",
    year: "numeric",
  });
}

function formatBookingDate(date, time) {
  if (!date) return "—";
  return time ? `${formatDate(date)} · ${time.slice(0, 5)}` : formatDate(date);
}

export default function SpendingPage({ onOpenBooking, bookings, loading, error }) {
  const [dateRange, setDateRange] = useState({ startDate: null, endDate: null });
  const { summary, spendingOverTime, spendingByProfession, rows } = buildSpendingData(bookings, dateRange);
  const formatAmount = (amount) => `${amount.toLocaleString(undefined, { maximumFractionDigits: 2 })} ${summary.currency}`;

  if (loading || error) {
    return (
      <div className="space-y-5">
        <PageHeader title="Spending & Activity" />
        <p role="status" className="rounded-2xl border border-slate-100 bg-white p-5 text-sm text-slate-600">
          {loading ? "Loading your spending and activity…" : "Couldn’t load your spending and activity. Please try again."}
        </p>
      </div>
    );
  }

  return (
    <div className="space-y-5">
      <PageHeader
        title="Spending & Activity"
        subtitle="See completed service costs and booking activity over time."
        action={<DateRangeFilter compact defaultPreset="All Time" onApply={setDateRange} />}
      />

      <div className="rounded-xl border border-blue-100 bg-blue-50 px-4 py-2.5 text-xs text-blue-700">
        Showing:{" "}
        {dateRange.startDate
          ? formatDate(dateRange.startDate)
          : "All dates"}
        {" – "}
        {dateRange.endDate
          ? formatDate(dateRange.endDate)
          : "Present"}
        {" · "}
        Spending uses completed booking prices and their scheduled booking dates.
      </div>

      {/* Summary metrics */}
      <div className="grid grid-cols-2 gap-4 xl:grid-cols-4">
        <Metric
          label="Total Spent"
          value={formatAmount(summary.totalSpent)}
          icon={WalletCards}
          note="Completed booking prices"
        />

        <Metric
          label="Completed Bookings"
          value={summary.completedBookings}
          icon={CheckCircle2}
          note="In the selected date range"
          tone="blue"
        />

        <Metric
          label="Average Completed Job"
          value={formatAmount(summary.averageCompletedJob)}
          icon={CircleDollarSign}
          note="Completed bookings with a price"
          tone="amber"
        />

        <Metric
          label="Spending This Month"
          value={formatAmount(summary.spendingThisMonth)}
          icon={CalendarDays}
          note="In the selected date range"
          tone="purple"
        />
      </div>

      {/* Spending and profession charts */}
      <div className="grid gap-5 xl:grid-cols-3">
        <div className="rounded-2xl border border-slate-100 bg-white p-5 xl:col-span-2">
          <div className="text-sm font-bold">Spending Over Time</div>

          <p className="text-[10px] text-slate-400">
            Completed service costs in {summary.currency}
          </p>

          <ResponsiveContainer width="100%" height={240}>
            <AreaChart data={spendingOverTime}>
              <defs>
                <linearGradient
                  id="customerSpend"
                  x1="0"
                  y1="0"
                  x2="0"
                  y2="1"
                >
                  <stop offset="0" stopColor="#0f766e" stopOpacity=".3" />
                  <stop offset="1" stopColor="#0f766e" stopOpacity="0" />
                </linearGradient>
              </defs>

              <CartesianGrid stroke="#f1f5f9" vertical={false} />

              <XAxis
                dataKey="month"
                tick={{ fontSize: 10 }}
                axisLine={false}
                tickLine={false}
              />

              <YAxis
                tick={{ fontSize: 10 }}
                axisLine={false}
                tickLine={false}
              />

              <Tooltip
                formatter={(value) => [
                  formatAmount(value),
                  "Spending",
                ]}
              />

              <Area
                dataKey="spent"
                dot={{ r: 3 }}
                stroke="#0f766e"
                strokeWidth={2.5}
                fill="url(#customerSpend)"
              />
            </AreaChart>
          </ResponsiveContainer>
        </div>

        <div className="rounded-2xl border border-slate-100 bg-white p-5">
          <div className="text-sm font-bold">Spending by Profession</div>

          <ResponsiveContainer width="100%" height={185}>
            <PieChart>
              <Pie
                data={spendingByProfession}
                dataKey="value"
                innerRadius={48}
                outerRadius={72}
                strokeWidth={0}
              >
                {spendingByProfession.map((entry) => (
                  <Cell key={entry.name} fill={entry.color} />
                ))}
              </Pie>

              <Tooltip
                formatter={formatAmount}
              />
            </PieChart>
          </ResponsiveContainer>

          <div className="space-y-2">
            {spendingByProfession.map((entry) => (
              <div
                key={entry.name}
                className="flex justify-between text-[10px]"
              >
                <span className="flex items-center gap-2 text-slate-500">
                  <span
                    className="h-2 w-2 rounded-full"
                    style={{ backgroundColor: entry.color }}
                  />
                  {entry.name}
                </span>

                <b>{formatAmount(entry.value)}</b>
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* Booking activity and average cost */}
      <div className="grid gap-5 xl:grid-cols-2">
        <div className="rounded-2xl border border-slate-100 bg-white p-5">
          <div className="text-sm font-bold">Booking Activity</div>

          <ResponsiveContainer width="100%" height={190}>
            <BarChart data={spendingOverTime}>
              <CartesianGrid stroke="#f1f5f9" vertical={false} />

              <XAxis
                dataKey="month"
                tick={{ fontSize: 10 }}
                axisLine={false}
              />

              <YAxis allowDecimals={false} tick={{ fontSize: 10 }} axisLine={false} />

              <Tooltip />

              <Bar
                dataKey="bookings"
                maxBarSize={44}
                fill="#0f766e"
                radius={[5, 5, 0, 0]}
              />
            </BarChart>
          </ResponsiveContainer>
        </div>

        <div className="rounded-2xl border border-slate-100 bg-white p-5">
          <div className="text-sm font-bold">Average Service Cost</div>
          <p className="text-[10px] text-slate-400">Months without priced, completed jobs show 0 DH</p>

          <ResponsiveContainer width="100%" height={190}>
            <AreaChart data={spendingOverTime}>
              <CartesianGrid stroke="#f1f5f9" vertical={false} />

              <XAxis
                dataKey="month"
                tick={{ fontSize: 10 }}
                axisLine={false}
              />

              <YAxis tick={{ fontSize: 10 }} axisLine={false} />

              <Tooltip
                formatter={formatAmount}
              />

              <Area
                dataKey="average"
                dot={{ r: 3 }}
                stroke="#3b82f6"
                fill="#dbeafe"
                strokeWidth={2}
              />
            </AreaChart>
          </ResponsiveContainer>
        </div>
      </div>

      {/* Transaction history */}
      <div className="overflow-hidden rounded-2xl border border-slate-100 bg-white">
        <div className="flex items-center justify-between p-4">
          <div>
            <div className="text-sm font-bold">
              Booking & Spending History
            </div>

            <p className="text-[10px] text-slate-400">
              Showing {rows.length} of {bookings.length} bookings.
            </p>
          </div>

        </div>

        <div className="overflow-x-auto">
          <table className="w-full min-w-[800px] text-left text-xs">
            <thead className="bg-slate-50 text-[10px] uppercase !text-slate-400">
              <tr>
                <th className="p-3">Reference</th>
                <th>Worker & service</th>
                <th>Booking date</th>
                <th>Payment date</th>
                <th>Amount</th>
                <th>Status</th>
                <th />
              </tr>
            </thead>

            <tbody className="divide-y divide-slate-100">
              {rows.length ? rows.map(({ booking, date, completed, amountInCents }) => {
                const worker = booking.worker;
                const workerName = worker?.name
                  || [worker?.firstName, worker?.lastName].filter(Boolean).join(" ")
                  || "Worker";
                const bookingDate = formatBookingDate(date, booking.time);
                const status = booking.status?.toLowerCase().replaceAll("-", " ") || "Unknown";

                return (
                  <tr key={booking.id}>
                    <td className="p-3 font-mono text-[10px]">#{booking.id}</td>
                    <td>
                      <b>{workerName}</b>
                      <div className="text-[10px] !text-slate-400">{booking.service}</div>
                    </td>
                    <td>{bookingDate}</td>
                    <td>{completed ? bookingDate : "—"}</td>
                    <td className="font-bold">{amountInCents == null ? "—" : formatAmount(amountInCents / 100)}</td>
                    <td>
                      <span className={`rounded-full px-2 py-1 text-[9px] font-bold capitalize ${
                        completed ? "bg-emerald-50 text-emerald-700" : "bg-slate-100 text-slate-600"
                      }`}>
                        {status}
                      </span>
                    </td>
                    <td>
                      <button type="button" onClick={() => onOpenBooking(booking)} className="font-bold !text-teal-700">
                        Open
                      </button>
                    </td>
                  </tr>
                );
              }) : (
                <tr>
                  <td colSpan={7} className="p-8 text-center text-slate-400">
                    No bookings found for this date range.
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>

        <div className="border-t border-slate-100 px-4 py-3 text-xs text-slate-500">
          Completed service value in this date range{" "}
          <b>{formatAmount(summary.totalSpent)}</b>
        </div>
      </div>
    </div>
  );
}
