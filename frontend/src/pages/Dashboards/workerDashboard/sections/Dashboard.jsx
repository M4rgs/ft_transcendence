import {ArrowUp, DollarSign, ArrowDown, Briefcase, Calendar, Check, Star, XIcon, Shield, Building2} from "lucide-react";
import {ResponsiveContainer, XAxis, YAxis, CartesianGrid, Tooltip,BarChart,Bar, PieChart, LineChart, Line, Pie, Cell} from 'recharts';
import {useState, useEffect} from "react";
import {RejectBooking} from "../apis/bookingApi"
import {CompleteBooking} from "../apis/bookingApi"
import {AcceptBooking} from "../apis/bookingApi"
import {getFormattedJobs} from "../apis/allJobsApi";


export function calculatePercentage(lastRaw, thisRaw) {
    if (lastRaw === 0) 
        return thisRaw > 0 ? 100 : 0;
    return Math.trunc(((thisRaw - lastRaw) / lastRaw) * 100);
}

export function DashboardSection ({profile, dataEarning, jobsData, selectedEarningsYear, setSelectedEarningsYear}) {

    
    const [allJobs, setAllJobs] = useState([]);
    const [loadingJobs, setLoadingJobs] = useState(true);
    const earningsYears = Array.from({ length: 10 }, (_, index) => new Date().getFullYear() - index);
    
    useEffect(() => {
        const fetchJobs = async () => {
            try {
                const data = await getFormattedJobs();
                setAllJobs(data);
            } catch (error) {
                console.error("Error fetching jobs:", error);
            } finally {
                setLoadingJobs(false);
            }
        };
      
        fetchJobs();
    }, []);

    const thisMonth = new Date().getMonth();

    const reliability = Number(profile?.reliability ?? 0);

    const lastMonth = (thisMonth + 11) % 12;

    const thisMonthEarning = dataEarning?.monthlyEarnings?.[thisMonth]?.amount || 0;

    const earningThisMonth = thisMonthEarning;

    const earningLastMonth = dataEarning?.monthlyEarnings?.[lastMonth]?.amount || 0;

    const percntChange = calculatePercentage(earningLastMonth, earningThisMonth);

    const avgEarn = dataEarning?.monthlyEarnings ? Math.trunc(dataEarning.monthlyEarnings.reduce((total, month) => total + month.amount, 0) / 12) : 0;
    
    const todayJobs = allJobs.filter(job => job.status === "COMPLETED" && new Date(job.scheduledAt).toDateString() === new Date().toDateString()).length;


    const jobStats = (jobsData?.monthlyJobs || []).reduce(
        (total, month) => ({
            completed: total.completed + Number(month.completed || 0),
            cancelled: total.cancelled + Number(month.cancelled || 0),
            noShow: total.noShow + Number(month.noShow || 0),
            pending: total.pending + Number(month.pending || 0) + Number(month.accepted || 0) + Number(month.inProgress || 0) + Number(month.newRequest || 0)

        }),
        {
            completed: 0,
            cancelled: 0,
            noShow: 0,
            pending: 0
        }
    );
    const [jobRequests, setJobRequests] = useState([]);
    const [jobProgress, setJobProgress] = useState([]);

    useEffect(() => {
        setJobRequests(
            allJobs.filter(job => job.status  === "NEW-REQUEST")
        );
    }, [allJobs]);

    useEffect(() => {
        setJobProgress(
            allJobs.filter((job => job.status === "IN-PROGRESS" && new Date(job.scheduledAt).getTime() <= Date.now())));
    }, [allJobs]);

    const completionData = [
      { name: 'Completed', value: jobStats.completed, color: '#bb4d00' },
      { name: 'Cancelled', value: jobStats.cancelled, color: '#dc2626' },
      { name: 'Pending', value: jobStats.pending, color: '#94a3b8' },
    ];



    return (
        <div className="flex flex-col gap-5">

            {/* Dowing today cards */}
            <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
                {[
                  { label: "Today's Jobs", value: todayJobs, icon: Briefcase, color: 'bg-teal-50 text-teal-700', trend: '+1' },
                  { label: 'Completed', value: jobStats.completed, icon: Check, color: 'bg-green-50 text-green-700', trend: '+3' },
                  { label: 'Rating', value: profile?.rating, icon: Star, color: 'bg-amber-50 text-amber-600', trend: '' },
                  { label: 'Reliability', value: reliability + '%', icon: Shield, color: 'bg-purple-50 text-purple-700', trend: '' },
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

                  <div className="flex items-center justify-between mb-1">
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
                      <div className="text-amber-200 text-xs">Completed Jobs</div>
                      <div className="font-bold text-lg">{jobStats.completed}</div>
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
                    <label className="flex items-center gap-2 text-xs text-slate-500" htmlFor="dashboard-earnings-year">
                      Year
                      <select
                        id="dashboard-earnings-year"
                        value={selectedEarningsYear}
                        onChange={event => setSelectedEarningsYear(Number(event.target.value))}
                        className="rounded-lg border border-slate-200 bg-white px-2 py-1.5 text-sm font-medium text-slate-700 focus:border-amber-400 focus:outline-none focus:ring-2 focus:ring-amber-100"
                      >
                        {earningsYears.map(year => (
                          <option key={year} value={year}>{year}</option>
                        ))}
                      </select>
                    </label>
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
            {/* In Progress Jobs Label */}
            <div className="bg-slate-900 text-white rounded-xl p-5">
              <div className="flex items-center justify-between mb-4">
                  <h3 className="font-bold">Today Jobs</h3>
                  <span className="bg-amber-500 text-white text-xs font-bold px-2 py-0.5 rounded-full">
                      {jobProgress.length} active
                  </span>
              </div>

              <div className="space-y-3 max-h-[350px] overflow-y-auto pr-1 sm:pr-2">
                {loadingJobs ? (
                     <div className="flex items-center justify-center py-20">
                        <div className="flex items-center gap-3 rounded-2xl border border-white/10 bg-slate-900 px-5 py-3 shadow-lg">
                            <div className="h-4 w-4 animate-spin rounded-full border-2 border-amber-500 border-t-transparent" />
                            <span className="text-sm font-medium text-slate-300">
                                Loading your jobs...
                            </span>
                        </div>
                    </div>
                  ) : 
                  jobProgress.length === 0 ? (
                      <p className="text-center text-sm text-slate-400 py-10">
                          You don't have any jobs today.
                      </p>
                  ) : (
                      jobProgress.map((job) => (
                          <div
                              key={job.id}
                              className="flex flex-col sm:flex-row sm:items-center gap-3 sm:gap-4 p-3 sm:p-4 rounded-xl bg-slate-800 border border-slate-700"
                          >
                              <div className="flex-1 min-w-0">
                                  <div className="font-semibold text-white text-sm">
                                      {job.service}
                                  </div>
                      
                                  <div className="flex flex-wrap items-center gap-x-3 gap-y-2 mt-2 text-xs text-slate-400">
                                      👤 {job.companyId != null ? `Company #${job.companyId}` : job.customer}
                                      <span>📍 {job.distance} km</span>
                                      <span>🕐 {job.date} · {job.time}</span>
                                      <span className="font-mono text-amber-400 font-semibold">
                                          {job.price} DH
                                      </span>
                                  </div>
                              </div>
                      
                              {(() => {
                                  const now = new Date();
                                  let jobDate = job.date;
                                  

                                  if (jobDate === "Today") {
                                      jobDate = `${now.getMonth() + 1}/${now.getDate()}/${now.getFullYear()}`;
                                  } else if (jobDate === "Tomorrow") {
                                      const tomorrow = new Date();
                                      tomorrow.setDate(tomorrow.getDate() + 1);
                                      jobDate = `${tomorrow.getMonth() + 1}/${tomorrow.getDate()}/${tomorrow.getFullYear()}`;
                                  }
                                
                                  const jobDateTime = new Date(`${jobDate} ${job.time}`);
                                
                                  if (!isNaN(jobDateTime.getTime()) && now >= jobDateTime) {
                                      return (
                                          <button
                                              onClick={() => CompleteBooking(job.id, setJobProgress)}
                                              className="text-xs font-bold text-white bg-green-600 hover:bg-green-700 px-4 py-2 rounded-lg transition-colors"
                                          >
                                              Complete
                                          </button>
                                      );
                                  }
                                
                                  return (
                                      <span className="text-xs font-bold text-amber-400 bg-amber-500/10 px-3 py-2 rounded-lg">
                                          In Progress
                                      </span>
                                  );
                              })()}
                          </div>
                      ))
                  )}
              </div>
          </div>


            {/* Jobs  */}
            <div className="grid grid-cols-1 lg:grid-cols-3 gap-5">

            {/* Job requests */}

            <div className="lg:col-span-2 bg-white rounded-2xl border border-slate-100 p-5">
              <div className="flex items-center justify-between mb-4">
                <h3 className="font-bold text-slate-900">Incoming Job Requests</h3>
                <span className="bg-red-500 text-white text-xs font-bold px-2 py-0.5 rounded-full">{jobRequests.length} new</span>
              </div>

  

              <div className="space-y-3 max-h-[350px] overflow-y-auto pr-1 sm:pr-2">

                  {loadingJobs ? (
                      <div className="flex items-center justify-center py-20">
                          <div className="flex items-center gap-3 rounded-2xl border border-slate-200 bg-white px-5 py-3 shadow-sm">
                              <div className="h-4 w-4 animate-spin rounded-full border-2 border-amber-500 border-t-transparent" />
                              <span className="text-sm font-medium text-slate-600">
                                  Loading your jobs...
                              </span>
                          </div>
                      </div>
                  ) : jobRequests.length === 0 ? (
                      <p className="text-center text-sm text-slate-400 py-10">
                          No new job requests.
                      </p>
                  ) : (
                      jobRequests.map((job) => (
                          <div
                              key={job.id}
                              className="flex flex-col sm:flex-row sm:items-center gap-3 sm:gap-4 p-3 sm:p-4 rounded-xl bg-slate-50 hover:bg-amber-50 transition-colors border border-transparent hover:border-amber-100"
                          >
                              {/* Job Information */}
                              <div className="flex-1 min-w-0">
                                  <div className="font-semibold text-slate-800 text-sm">
                                      {job.service}
                                  </div>
                      
                                  <div className="flex flex-wrap items-center gap-x-3 gap-y-2 mt-2 text-xs text-slate-400">
                                        <span>
                                             {job.companyId != null? <><Building2 size={14} /> Company #{job.companyId}</>: <>👤 {job.customer}</>}
                                        </span>
                                        <span>📍 {job.distance ?? "N/A"} km</span>
                                        <span>🕐 {job.date} · {job.time}</span>
                                        <span className="font-mono text-slate-600 font-semibold">
                                            {job.price}
                                        </span>
                                    </div>
                              </div>
                      
                              {/* Actions */}
                              <div className="flex items-center gap-2 sm:shrink-0">
                                  <button
                                      onClick={() => AcceptBooking(job.id, setJobRequests)}
                                      className="flex-1 sm:flex-none px-3 py-2 rounded-lg bg-amber-500 text-white text-xs font-bold hover:bg-amber-800 transition-colors flex items-center justify-center gap-1"
                                  >
                                      <Check size={12} />
                                      Accept
                                  </button>
                      
                                  <button
                                      onClick={() => RejectBooking(job.id, setJobRequests)}
                                      className="px-3 py-2 rounded-lg border border-slate-200 text-slate-500 text-xs font-medium hover:bg-slate-100 transition-colors"
                                  >
                                      <XIcon size={12} />
                                  </button>
                              </div>
                          </div>
                      ))
                  )}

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
              <h3 className="font-bold text-slate-900">Jobs over time</h3>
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