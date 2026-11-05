import { useState, useEffect } from "react";
import {ArrowUp, DollarSign, ArrowDown, Icon, Briefcase, Calendar, Check, Star, Shield, XIcon} from "lucide-react";
import {Metric} from "./Profile"
import {calculatePercentage} from "./Dashboard"
import {
  ResponsiveContainer,
  AreaChart,
  Area,
  Line,
  Bar,
  BarChart,
  LineChart,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  PieChart,
  Pie,
  Cell
} from 'recharts';
import {earningsApi} from "../components/earningsApi";

export function  EarningSection ({profile, updateProfile}) {
    


    const rating = 4.9;
    const completedJobs = 21;

    const canceledJobs = 4;
    const noShow = 2;
    const pending = 1;
    
    const dataEarning = earningsApi();

    const earningThisWeek = 1.298;


    const thisMonth = new Date().getMonth();

    const lastMonth = (thisMonth + 11) % 12;

    const thisMonthEarning = dataEarning?.monthlyEarnings?.[thisMonth]?.amount || 0;

    const earningThisMonth = thisMonthEarning;

    const earningLastMonth = dataEarning?.monthlyEarnings?.[lastMonth]?.amount || 0;

    const percntChange = calculatePercentage(earningLastMonth, earningThisMonth);

    const avgEarn = dataEarning?.monthlyEarnings ? Math.trunc(dataEarning.monthlyEarnings.reduce((total, month) => total + month.amount, 0) / 12) : 0;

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
                      <BarChart data={dataEarning?.monthlyEarnings || []} tabIndex={-1} style={{ outline: "none" }} margin={{ top: 10, right: 30, left: 0, bottom: 0 }}>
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
                          <Bar type="monotone" dataKey="amount" stroke="#FFBF00" fill="#FFBF00"/>
                      </BarChart>
                    </ResponsiveContainer>
                  </div>
            </div>

        </div>
    );
}