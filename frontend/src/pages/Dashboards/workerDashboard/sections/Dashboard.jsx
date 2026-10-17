import { useState, useEffect } from "react";
import {ArrowUp, DollarSign, ArrowDown, Icon, Briefcase, Calendar, Check, Star, Shield} from "lucide-react";


function calculatePercentage(lastRaw, thisRaw) {
    if (lastRaw === 0) 
        return thisRaw > 0 ? 100 : 0;
    return Math.trunc(((thisRaw - lastRaw) / lastRaw) * 100);
}

export function  DashboardSection () {

    const earningThisMonth = 4.643;
    const earningLastMonth = 3.600;
    const percntChange = calculatePercentage(earningLastMonth, earningThisMonth);
    const avgEarn = 344;
    
    const rating = 4.9;
    const todayJobs = 2;
    const completedJobs = 21;

    return (
        <div className="flex flex-col gap-5">


            {/* Dowing today cards */}
            <div className="grid grid-cols-2 lg:grid-cols-5 gap-4">
                {[
                  { label: "Today's Jobs", value: todayJobs, icon: Briefcase, color: 'bg-teal-50 text-teal-700', trend: '+1' },
                  { label: 'Upcoming', value: 2, icon: Calendar, color: 'bg-blue-50 text-blue-700', trend: '' },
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
        

            {/* Earnings card */}
            <div className="grid grid-cols-1 lg:grid-cols-3 gap-5">

                <div className="bg-amber-700 rounded-2xl p-6 text-white">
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
            </div>




        </div>
    );
}