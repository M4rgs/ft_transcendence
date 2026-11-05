import { useState, useEffect } from "react";
import {ArrowUp, DollarSign, ArrowDown, Icon, Briefcase, Calendar, Check, Star, Shield, XIcon} from "lucide-react";
import {
  ResponsiveContainer,
  AreaChart,
  Area,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,BarChart,Bar,
  Legend,
  PieChart,
  LineChart,
  Line,
  Pie,
  Cell
} from 'recharts';

import {earningsApi} from "../components/earningsApi";
import {jobsApi} from "../components/jobsApi";

export function calculatePercentage(lastRaw, thisRaw) {
    if (lastRaw === 0) 
        return thisRaw > 0 ? 100 : 0;
    return Math.trunc(((thisRaw - lastRaw) / lastRaw) * 100);
}

export function  DashboardSection ({profile, updateProfile}) {

    const dataEarning = earningsApi() || null;
    const jobsData = jobsApi() || null;

    const thisMonth = new Date().getMonth();

    const lastMonth = (thisMonth + 11) % 12;

    const thisMonthEarning = dataEarning?.monthlyEarnings?.[thisMonth]?.amount || 0;

    const earningThisMonth = thisMonthEarning;

    const earningLastMonth = dataEarning?.monthlyEarnings?.[lastMonth]?.amount || 0;

    const percntChange = calculatePercentage(earningLastMonth, earningThisMonth);

    const avgEarn = dataEarning?.monthlyEarnings ? Math.trunc(dataEarning.monthlyEarnings.reduce((total, month) => total + month.amount, 0) / 12) : 0;
    
    
    const rating = 4.9;

    const todayJobs = 2;

    const jobStats = (jobsData?.monthlyJobs || []).reduce(
        (total, month) => ({
            completed: total.completed + Number(month.completed || 0),
            cancelled: total.cancelled + Number(month.cancelled || 0),
            noShow: total.noShow + Number(month.noShow || 0),
            pending: total.pending + Number(month.pending || 0)
        }),
        {
            completed: 0,
            cancelled: 0,
            noShow: 0,
            pending: 0
        }
    );

    const completedJobs = jobStats.completed;
    const canceledJobs = jobStats.cancelled;
    const noShow = jobStats.noShow;
    const pending = jobStats.pending;

    const completionData = [
      { name: 'Completed', value: completedJobs, color: '#bb4d00' },
      { name: 'Cancelled', value: canceledJobs, color: '#dc2626' },
      { name: 'No-show', value: noShow, color: '#0f766e' },
      { name: 'Pending', value: pending, color: '#94a3b8' },
    ];

    return (
        <div className="flex flex-col gap-5">

            {/* Dowing today cards */}
            <div className="grid grid-cols-2 lg:grid-cols-5 gap-4">
                {[
                  { label: "Today's Jobs", value: todayJobs, icon: Briefcase, color: 'bg-teal-50 text-teal-700', trend: '+1' },
                  { label: 'Upcoming', value: pending, icon: Calendar, color: 'bg-blue-50 text-blue-700', trend: '' },
                  { label: 'Completed', value: completedJobs, icon: Check, color: 'bg-green-50 text-green-700', trend: '+3' },
                  { label: 'Rating', value: rating, icon: Star, color: 'bg-amber-50 text-amber-600', trend: '' },
                  { label: 'Reliability', value: '97%', icon: Shield, color: 'bg-purple-50 text-purple-700', trend: '+2%' },
                ].map(({ label, value, icon: Icon, color, trend }) => (
                  <div key={label} className="bg-white rounded-2xl border border-slate-100 p-4">
                    <div className={`w-9 h-9 rounded-xl ${color} flex items-center justify-center mb-3`}>
                      <Icon size={16} />
                    </div>
                    <div className="text-2xl font-bold text-slate-900">{value}</div>
                    <div className="flex items-center justify-between mt-0.5">
                      <span className="text-xs text-slate-400">{label}</span>
                      {trend && (
                        <span className="text-[10px] font-semibold text-green-600 flex items-center gap-0.5">
                          <ArrowUp size={8} />{trend}
                        </span>
                      )}
                    </div>
                  </div>
                ))}
            </div>
        
            {/* Earnings card && Earning statics */}
            <div className="grid grid-cols-1 lg:grid-cols-3 gap-5">
                  {/* Earning card */}
                  
                <div className="bg-amber-700 rounded-2xl h-[255px] p-6 text-white" >

                  <div className="flex items-center justify-between mb-4">
                    <div>
                      <p className="text-amber-200 text-xs font-medium uppercase tracking-wide">Earnings this month</p>
                      <div className="text-4xl font-bold mt-1">{earningThisMonth} <span className="text-2xl font-normal text-amber-200">DH</span></div>
                    </div>
                    <div className="w-12 h-12 rounded-xl bg-white/10 flex items-center justify-center">
                      <DollarSign size={22} className="text-white" />
                    </div>
                  </div>
                  <div className="grid grid-cols-2 gap-3 border-t border-amber-600 pt-4">
                    <div>
                      <div className="text-amber-200 text-xs">Profile views</div>
                      <div className="font-bold text-lg">326</div>
                    </div>
                    <div>
                      <div className="text-amber-200 text-xs">Avg per job</div>
                      <div className="font-bold text-lg">{avgEarn} DH</div>
                    </div>
                  </div>
                  <div className="mt-3 flex items-center gap-1.5 text-xs text-amber-200">
                    {percntChange > 0 ? <ArrowUp size={12} className="text-green-300" /> : <ArrowDown size={12} className="text-red-300" /> }
                    {percntChange > 0 ? <span className="text-green-300 font-semibold">{percntChange} %</span> : <span className="text-red-300 font-semibold">{percntChange} %</span>}
                    <span>vs last month</span>
                  </div>
                </div>


                {/* Statistics Card */}

                <div className="lg:col-span-2 bg-white rounded-2xl border border-slate-100 p-5">
                  <div className="flex items-center justify-between mb-4">
                    <h3 className="font-bold text-slate-900">Earnings over time</h3>
                  </div>
                  <ResponsiveContainer width="100%" height={160}>
                    <BarChart data={dataEarning?.monthlyEarnings || []}>
                      <CartesianGrid strokeDasharray="3 3" stroke="#f1f5f9" vertical={false} />
                      <XAxis dataKey="month" tick={{ fontSize: 11, fill: '#94a3b8' }} axisLine={false} tickLine={false} />
                      <YAxis tick={{ fontSize: 11, fill: '#94a3b8' }} axisLine={false} tickLine={false} tickFormatter={(val) => `${val/1000}k`} />
                      <Tooltip formatter={(value) => [`${value} DH`, 'Earnings']} contentStyle={{ borderRadius: 12, border: '1px solid #e2e8f0', fontSize: 12 }} />
                      <Bar  type="monotone" dataKey="amount" fill="#FFBF00" radius={[4, 4, 0, 0]} />
                    </BarChart>
                  </ResponsiveContainer>
                </div>
            </div>

            {/* Jobs  */}
            <div className="grid grid-cols-1 lg:grid-cols-3 gap-5">

            {/* Job requests */}

            <div className="lg:col-span-2 bg-white rounded-2xl border border-slate-100 p-5">
              <div className="flex items-center justify-between mb-4">
                <h3 className="font-bold text-slate-900">Incoming Job Requests</h3>
              </div>
              <div className="space-y-3">
                hhhhh mnb3ed 
              </div>
            </div>


            {/* Job completion pie */}
            <div className="bg-white rounded-2xl border border-slate-100 p-5">
              <h3 className="font-bold text-slate-900 mb-4">Job Breakdown</h3>
              <ResponsiveContainer width="100%" height={180}>
                <PieChart>
                  <Pie data={completionData} cx="50%" cy="50%" innerRadius={50} outerRadius={75} dataKey="value" strokeWidth={0}>
                    {completionData.map((entry, i) => (
                      <Cell key={i} fill={entry.color} />
                    ))}
                  </Pie>
                  <Tooltip formatter={(v) => [v, 'Jobs']} contentStyle={{ borderRadius: 12, border: '1px solid #e2e8f0', fontSize: 12 }} />
                </PieChart>
              </ResponsiveContainer>
              <div className="space-y-2">
                {completionData.map(({ name, value, color }) => (
                  <div key={name} className="flex items-center justify-between">
                    <div className="flex items-center gap-2">
                      <div className="w-2.5 h-2.5 rounded-full" style={{ background: color }} />
                      <span className="text-xs text-slate-600">{name}</span>
                    </div>
                    <span className="text-xs font-bold text-slate-800">{value}</span>
                  </div>
                ))}
              </div>
            </div>
          </div>

          <div className="bg-white rounded-2xl border border-slate-100 p-5">
            <div className="flex items-center justify-between mb-4">
              <h3 className="font-bold text-slate-900">Jobs this week</h3>
              <span className="text-xs text-slate-400">May 19–25</span>
            </div>
            <ResponsiveContainer width="100%" height={160}>
              <LineChart data={jobsData?.monthlyJobs || []}>
                <CartesianGrid strokeDasharray="3 3" stroke="#f1f5f9" vertical={false} />
                <XAxis dataKey="month" tick={{ fontSize: 11, fill: '#94a3b8' }} axisLine={false} tickLine={false} />
                <YAxis tick={{ fontSize: 11, fill: '#94a3b8' }} axisLine={false} tickLine={false} allowDecimals={false} />
                <Tooltip contentStyle={{ borderRadius: 12, border: '1px solid #e2e8f0', fontSize: 12 }} />
                <Line type="monotone" dataKey="completed" stroke="#FFBF00" strokeWidth={2.5}  />
              </LineChart>
            </ResponsiveContainer>
          </div>

        </div>
    );
}