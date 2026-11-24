import { useState, useEffect } from "react";
import {ArrowUp, DollarSign, ArrowDown, Icon, Briefcase, Calendar, Check, Star, Shield, XIcon} from "lucide-react";
import {Metric} from "../components/profileComponents/publicPreview"
import {calculatePercentage} from "./Dashboard"
import {getFormattedJobs} from "../apis/allJobsApi";

import {
  ResponsiveContainer,
  Area,
  AreaChart,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
} from 'recharts';

export function  EarningSection ({dataEarning, setTab, setCurrenteNav}) {
    

    const [allJobs, setAllJobs] = useState([]);
    
    useEffect(() => {
            const fetchJobs = async () => {
                const data = await getFormattedJobs();
                setAllJobs(data);
            };
        
            fetchJobs();
    }, []);

    const completedJobs = allJobs.filter(job => job.status === "COMPLETED").length;    


    const thisMonth = new Date().getMonth();

    const lastMonth = (thisMonth + 11) % 12;

    const thisMonthEarning = dataEarning?.monthlyEarnings?.[thisMonth]?.amount || 0;

    const earningThisMonth = thisMonthEarning;

    const earningLastMonth = dataEarning?.monthlyEarnings?.[lastMonth]?.amount || 0;

    const percntChange = calculatePercentage(earningLastMonth, earningThisMonth);

    const avgEarn = dataEarning?.monthlyEarnings ? Math.trunc(dataEarning.monthlyEarnings.reduce((total, month) => total + month.amount, 0) / 12) : 0;
    
    const tx = allJobs
        .filter(job => job.status === "COMPLETED")
        .slice(0, 6)
        .map(job => [
            job.id,
            job.date,
            job.customer,
            job.service,
            job.price,
            "Paid"
        ]);
      
    const earningsOverYear = dataEarning?.monthlyEarnings ? dataEarning.monthlyEarnings.reduce((total, month) => total + month.amount, 0) : 0;
    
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
            <div className="grid grid-cols-3 gap-4">
              <Metric label="This Month" value={earningThisMonth + " DH"}  note={percntChange}/>
              <Metric label="Completed Jobs" value={completedJobs}/>
              <Metric label="Average Earning" value={avgEarn+ " DH"}/>
            </div>

            <div className="w-full h-72 lg:col-span-2 bg-white p-4 rounded-xl shadow-sm border border-gray-100 mt-2">
                  <h3 className="font-bold text-sm mb-4">Earnings Overview</h3>
                  <div className="mt-4 h-[calc(100%-2rem)]">
                   <ResponsiveContainer width="100%" height={230}>
                      <AreaChart data={dataEarning?.monthlyEarnings || []}><defs>
                        <linearGradient id="earn" x1="0" y1="0" x2="0" y2="1">
                          <stop offset="0" stopColor="#FFBF00" stopOpacity=".25"/>
                          <stop offset="1" stopColor="#FFBF00" stopOpacity="0"/>
                        </linearGradient>
                        </defs>
                        <CartesianGrid stroke="#f1f5f9" vertical={false}/>
                          <XAxis dataKey="month" tick={{fontSize:10}} axisLine={false}/>
                          <YAxis tick={{fontSize:10}} axisLine={false}/>
                          <Tooltip/>
                        <Area dataKey="amount" stroke="#FFBF00" fill="url(#earn)" strokeWidth={2}/>
                      </AreaChart>
                    </ResponsiveContainer>
                  </div>
            </div>

            



            <div className="grid grid-cols-1 lg:grid-cols-4 gap-5">

              {/* Payment History */}
              <div className="lg:col-span-3 min-w-0 bg-white border border-slate-100 rounded-2xl overflow-hidden">
                  <div className="p-4 flex justify-between items-center">
                      <h3 className="font-bold text-sm">Payment History</h3>
                      <button
                          onClick={() => {
                              setCurrenteNav("jobs");
                              setTab("Completed");
                          }}
                          className="text-xs text-teal-700 font-bold"
                      >
                          View all
                      </button>
                  </div>
                        
                  <div className="max-h-[350px] overflow-y-auto overflow-x-auto">
                      <table className="w-full min-w-[550px] text-xs text-left">
                          <thead className="bg-slate-50 text-slate-400 sticky top-0">
                              <tr>
                                  <th className="p-3">Date</th>
                                  <th>Customer</th>
                                  <th>Service</th>
                                  <th>Amount</th>
                                  <th>Status</th>
                              </tr>
                          </thead>
                        
                          <tbody className="divide-y divide-slate-100">
                              {tx.map(x => (
                                  <tr key={x[0]}>
                                      {x.slice(1).map((y, i) => (
                                          <td
                                              key={i}
                                              className={`p-3 whitespace-nowrap ${i === 3? 'font-bold text-slate-800': 'text-slate-600'}`} >
                                              {y}
                                          </td>
                                      ))}
                                  </tr>
                              ))}
                          </tbody>
                      </table>
                  </div>
              </div>
                            
              {/* Total Earnings */}
              <div className="lg:col-span-1 space-y-4">
                  <div className="bg-amber-700 text-white rounded-2xl p-5">
                      <p className="text-xs text-amber-100">
                          Total Earnings Over Year
                      </p>
                            
                      <p className="text-2xl font-bold mt-2">
                          {earningsOverYear.toLocaleString()} DH
                      </p>
                            
                      <p className="text-[10px] text-amber-200 mt-2">
                          Since January 2026
                      </p>
                  </div>
              </div>
                            
          </div>


        </div>
    );
}