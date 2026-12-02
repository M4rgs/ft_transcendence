import { useState } from "react";
import { WalletCards, CheckCircle2, CircleDollarSign, CalendarDays, Download, Filter, } from "lucide-react";
import { ResponsiveContainer, AreaChart, Area, CartesianGrid, XAxis, YAxis, Tooltip, PieChart, Pie, Cell, BarChart, Bar, } from "recharts";
import PageHeader from "../../../../components/common/PageHeader";
import Button from "../../../../components/common/Button";
import Metric from "../../../../components/common/Metric";
import  DateRangeFilter  from "../Bookings/DateRangeFilter";


export default function SpendingPage({ onOpenBooking, spendingData }) {

  const { summary, spendingOverTime, spendingByProfession, transactions, totalTransactions } = spendingData;

  const [dateRange, setDateRange] = useState({
    startDate: null,
    endDate: null,
  });

  const formatAmount = (amount) =>
    `${Number(amount).toLocaleString()} ${summary.currency}`;

  const formatDate = (date) => {
    if (!date) return "—";

    return new Date(`${date}T00:00:00`).toLocaleDateString("en-GB", {
      day: "2-digit",
      month: "short",
      year: "numeric",
    });
  };

    const filteredTransactions = transactions.filter((transaction) => {
        const paymentDate = transaction.paymentDate;

        if (!paymentDate) {
        return !dateRange.startDate && !dateRange.endDate;
        }

        const matchesStart =
        !dateRange.startDate || paymentDate >= dateRange.startDate;

        const matchesEnd =
        !dateRange.endDate || paymentDate <= dateRange.endDate;

        return matchesStart && matchesEnd;
    });

    const totalFilteredSpent = filteredTransactions
        .filter((transaction) => transaction.paymentStatus === "paid")
        .reduce((total, transaction) => total + transaction.amount, 0);

  return (
    <div className="space-y-5">
      <PageHeader
        title="Spending & Activity"
        subtitle="Understand your completed service value, collected payments and usage over time."
        action={
          <div className="flex gap-2">
            <DateRangeFilter compact onApply={setDateRange} />

            <Button>
              <Download size={13} /> Export
            </Button>
          </div>
        }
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
        Demo data. Cancelled and unpaid bookings are excluded from completed spending.
      </div>

      {/* Summary metrics */}
      <div className="grid grid-cols-2 gap-4 xl:grid-cols-4">
        <Metric
          label="Total Spent"
          value={formatAmount(summary.totalSpent)}
          icon={WalletCards}
          note="Verified collected payments"
        />

        <Metric
          label="Paid Bookings"
          value={summary.paidBookings}
          icon={CheckCircle2}
          note="+3 vs previous period" // mock data
          tone="blue"
        />

        <Metric
          label="Average Completed Job"
          value={formatAmount(summary.averageCompletedJob)}
          icon={CircleDollarSign}
          note="-4% vs previous period" // mock data
          tone="amber"
        />

        <Metric
          label="Spending This Month"
          value={formatAmount(summary.spendingThisMonth)}
          icon={CalendarDays}
          note="+12% vs last month" // mock data 
          tone="purple"
        />
      </div>

      {/* Spending and profession charts */}
      <div className="grid gap-5 xl:grid-cols-3">
        <div className="rounded-2xl border border-slate-100 bg-white p-5 xl:col-span-2">
          <div className="text-sm font-bold">Spending Over Time</div>

          <p className="text-[10px] text-slate-400">
            Collected payments in {summary.currency}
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
                  `${value} ${summary.currency}`,
                  "Paid",
                ]}
              />

              <Area
                dataKey="spent"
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
                formatter={(value) => `${value} ${summary.currency}`}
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

              <YAxis tick={{ fontSize: 10 }} axisLine={false} />

              <Tooltip />

              <Bar
                dataKey="bookings"
                fill="#0f766e"
                radius={[5, 5, 0, 0]}
              />
            </BarChart>
          </ResponsiveContainer>
        </div>

        <div className="rounded-2xl border border-slate-100 bg-white p-5">
          <div className="text-sm font-bold">Average Service Cost</div>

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
                formatter={(value) => `${value} ${summary.currency}`}
              />

              <Area
                dataKey="average"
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
              Transaction & Payment History
            </div>

            <p className="text-[10px] text-slate-400">
              Showing {filteredTransactions.length} of {totalTransactions} transactions.
            </p>
          </div>

          <Button>
            <Filter size={13} /> Filters
          </Button>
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
                <th>Method</th>
                <th>Status</th>
                <th />
              </tr>
            </thead>

            <tbody className="divide-y divide-slate-100">
              {filteredTransactions.length > 0 ? (
                filteredTransactions.map((transaction) => (
                  <tr key={transaction.id}>
                    <td className="p-3 font-mono text-[10px]">
                      {transaction.id}
                    </td>

                    <td>
                      <b>{transaction.worker.name}</b>

                      <div className="text-[10px] !text-slate-400">
                        {transaction.service}
                      </div>
                    </td>

                    <td>{formatDate(transaction.bookingDate)}</td>

                    <td>{formatDate(transaction.paymentDate)}</td>

                    <td className="font-bold">
                      {formatAmount(transaction.amount)}
                    </td>

                    <td>{transaction.paymentMethod ?? "—"}</td>

                    <td>
                      <span
                        className={`rounded-full px-2 py-1 text-[9px] font-bold ${
                          transaction.paymentStatus === "paid"
                            ? "bg-emerald-50 text-emerald-700"
                            : "bg-amber-50 text-amber-700"
                        }`}
                      >
                        {transaction.paymentStatus === "paid"
                          ? "Paid"
                          : "Pending"}
                      </span>
                    </td>

                    <td>
                      <button
                        onClick={() => onOpenBooking(transaction.bookingId)}
                        className="font-bold !text-teal-700"
                      >
                        Open
                      </button>
                    </td>
                  </tr>
                ))
              ) : (
                <tr>
                  <td
                    colSpan={8}
                    className="p-8 text-center text-slate-400"
                  >
                    No transactions found for this date range.
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>

        <div className="border-t border-slate-100 px-4 py-3 text-xs text-slate-500">
          Paid transactions in this displayed list:{" "}
          <b>{formatAmount(totalFilteredSpent)}</b>
        </div>
      </div>
    </div>
  );
}
