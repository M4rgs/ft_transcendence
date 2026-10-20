import { useState, useEffect } from "react";
import {ArrowUp, DollarSign, ArrowDown, Icon, Briefcase, Calendar, Check, Star, Shield, XIcon} from "lucide-react";
import {
  ResponsiveContainer,
  AreaChart,
  Area,
  Line,
  LineChart,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  PieChart,
  Pie,
  Cell
} from 'recharts';

function calculatePercentage(lastRaw, thisRaw) {
    if (lastRaw === 0) 
        return thisRaw > 0 ? 100 : 0;
    return Math.trunc(((thisRaw - lastRaw) / lastRaw) * 100);
}

export function  EarningSection () {
    
    const dataEarning = [
      { month: 'Jan', earnings: 4200 },
      { month: 'Feb', earnings: 5100 },
      { month: 'Mar', earnings: 4800 },
      { month: 'Apr', earnings: 6200 },
      { month: 'May', earnings: 7500 },
      { month: 'Jun', earnings: 8100 },
    ];

    const rating = 4.9;
    const thisMonthEarning = 3658;
    const completedJobs = 21;

    const canceledJobs = 4;
    const noShow = 2;
    const pending = 1;

    const earningThisMonth = 4.643;
    const earningThisWeek = 1.298;
    const earningLastMonth = 3.600;
    const percntChange = calculatePercentage(earningLastMonth, earningThisMonth);
    const avgEarn = 249;
    

    return (
         <div className="space-y-6">
            <div className="flex items-start justify-between">
                <div>
                    <h2 className="text-xl font-bold text-slate-900">
                        Earnings
                    </h2>
                    <p className="text-sm text-slate-400 mt-1">
                        Track completed work, payments and financial progress.
                    </p>
                </div>
            </div>

            {/* Earning Chart */}
            <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
                {[
                  { label: "This Month", value: earningThisMonth + " DH",  color: 'bg-teal-50 text-teal-700', trend: '+1' },
                  { label: 'This Week', value: earningThisWeek + " DH",  color: 'bg-blue-50 text-blue-700', trend: '' },
                  { label: 'Completed Jobs', value: completedJobs, color: 'bg-green-50 text-green-700', trend: '+3' },
                  { label: 'Avg Job', value: avgEarn + " DH", color: 'bg-amber-50 text-amber-600', trend: '' }
                ].map(({ label, value, color, trend }) => (
                  <div key={label} className="bg-white rounded-2xl border border-slate-100 p-4">

                    <div className="text-xs text-slate-400">{label}</div>
                    <div className="text-2xl font-bold text-slate-900 mt-1">{value}</div>
                    <div className="flex items-center justify-between mt-0.5">
                    {/* anzir % dyal this motnh earnings */}
                    </div>
                  </div>
                ))}
            </div>
            <div className="w-full h-72 lg:col-span-2 bg-white p-4 rounded-xl shadow-sm border border-gray-100">
                    <h3 className="font-bold text-sm mt-1">Earnings Overview</h3>
                    <ResponsiveContainer width="100%" height="90%">
                      <LineChart data={dataEarning} tabIndex={-1} style={{ outline: "none" }} margin={{ top: 10, right: 30, left: 0, bottom: 0 }}>
                        <defs>
                          <linearGradient id="earningsColor" x1="0" y1="0" x2="0" y2="1">
                            <stop offset="5%" stopColor="#FFBF00" stopOpacity={0.4} />
                            <stop offset="95%" stopColor="#FFBF00" stopOpacity={0} />
                          </linearGradient>
                        </defs>
                        <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#E5E7EB" />
                        <XAxis dataKey="month" stroke="#6B7280" fontSize={10} />
                        <YAxis stroke="#6B7280" fontSize={10} tickFormatter={(val) => `${val} DH`} />
                        <Tooltip  formatter={(value) => [`${value} DH`, 'Earnings']} />
                        <Line
                          type="monotone"
                          dataKey="earnings"
                          stroke="#FFBF00"
                          strokeWidth={3}
                          fillOpacity={1}
                          activeDot={false}
                          fill="url(#earningsColor)"
                        />
                      </LineChart>
                    </ResponsiveContainer>
                </div>

        </div>
    );
}