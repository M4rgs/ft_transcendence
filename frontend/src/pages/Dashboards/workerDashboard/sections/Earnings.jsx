import { useState, useEffect } from "react";
import {ArrowUp, DollarSign, ArrowDown, Icon, Briefcase, Calendar, Check, Star, Shield, XIcon} from "lucide-react";
import {Metric} from "./Profile"
import {calculatePercentage} from "./Dashboard"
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

export function  EarningSection ({profile, updateProfile}) {
    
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
            <div className="grid grid-cols-4 gap-4">
              <Metric label="This Month" value={earningThisMonth + " DH"}  note={percntChange}/>
              <Metric label="This Week" value={earningThisWeek+ " DH"}/>
              <Metric label="Completed Jobs" value={completedJobs}/>
              <Metric label="Average Job" value={avgEarn+ " DH"}/>
            </div>

            <div className="w-full h-72 lg:col-span-2 bg-white p-4 rounded-xl shadow-sm border border-gray-100 mt-2">
                  <h3 className="font-bold text-sm mb-4">Earnings Overview</h3>
                  <div className="mt-4 h-[calc(100%-2rem)]">
                    <ResponsiveContainer width="100%" height="90%">
                      <AreaChart data={dataEarning} tabIndex={-1} style={{ outline: "none" }} margin={{ top: 10, right: 30, left: 0, bottom: 0 }}>
                        <defs>
                          <linearGradient id="earningsColor" x1="0" y1="0" x2="0" y2="1">
                            <stop offset="0" stopColor="#FFBF00" stopOpacity=".25" />
                            <stop offset="1" stopColor="#FFBF00" stopOpacity="0" />
                          </linearGradient>
                        </defs>
                        <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#E5E7EB" />
                        <XAxis dataKey="month" stroke="#6B7280" fontSize={10} />
                        <YAxis stroke="#6B7280" fontSize={10} tickFormatter={(val) => `${val} DH`} />
                        <Tooltip  formatter={(value) => [`${value} DH`, 'Earnings']} />
                          <Area dataKey="earnings" stroke="#FFBF00" fill="url(#earningsColor)" strokeWidth={2}/>
                      </AreaChart>
                    </ResponsiveContainer>
                  </div>
            </div>

        </div>
    );
}