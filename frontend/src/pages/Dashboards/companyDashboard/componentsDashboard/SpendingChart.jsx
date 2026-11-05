import {
  ResponsiveContainer,
  BarChart,
  Bar,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
} from "recharts";

const spendingData = [
  { month: "May", spending: 4200 },
  { month: "Jun", spending: 6500 },
  { month: "Jul", spending: 5100 },
  { month: "Aug", spending: 7800 },
  { month: "Sep", spending: 6000 },
  { month: "Oct", spending: 8500 },
];

export default function SpendingChart() {
  return (
    <section className="rounded-xl border border-slate-200 bg-white p-5">
      <div className="mb-6">
        <h2 className="text-base font-semibold text-slate-900">
          Spending Overview
        </h2>
        <p className="mt-1 text-sm text-slate-500">
          Monthly spending across your projects
        </p>
      </div>

      <div className="h-64 w-full">
        <ResponsiveContainer width="100%" height="100%">
          <BarChart data={spendingData}>
            <CartesianGrid strokeDasharray="3 3" vertical={false} />
              <defs>
                <linearGradient id="colorRevenue" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="0%"   stopColor="#6366F1" stopOpacity={1} />
                  <stop offset="100%" stopColor="#6366F1" stopOpacity={0.6} />
                </linearGradient>
              </defs>
            <XAxis dataKey="month" axisLine={false} tickLine={false} />
            <YAxis
              axisLine={false}
              tickLine={false}
              tickFormatter={(value) => `${value / 1000}k`}
            />
            <Tooltip formatter={(value) => `${value} MAD`} />
            <Bar 
              dataKey="spending"
              fill="url(#colorRevenue)"
              radius={[5, 5, 0, 0]}
            />
          </BarChart>
        </ResponsiveContainer>
      </div>
    </section>
  );
}
