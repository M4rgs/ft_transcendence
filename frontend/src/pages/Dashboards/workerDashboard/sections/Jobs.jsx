import { useState, useEffect } from "react";
import defaultAvatar from "../../../../assets/images/default.jpg";
import { Check, Phone, MessageSquare, Image, X } from "lucide-react";


function JobDetail({ job, onClose, avatar }) {
    return (
        <div className="fixed inset-0 z-50 bg-slate-950/40 flex justify-end">
            <div className="w-[560px] h-full bg-white p-6 overflow-y-auto shadow-2xl">
                <div className="flex items-center justify-between">
                    <div>
                        <p className="text-xs text-slate-400">Booking MQ-24851</p>
                        <h3 className="text-lg font-bold mt-1">{job.service}</h3>
                    </div>
                    <button onClick={onClose} className="p-2 text-slate-400">
                        <X size={18} />
                    </button>
                </div>

                <div className="flex gap-3 items-center mt-6 p-4 bg-slate-50 rounded-2xl">
                    <img src={avatar} className="w-12 h-12 rounded-xl object-cover" />
                    <div className="flex-1">
                        <b className="text-sm">{job.customer}</b>
                        <p className="text-xs text-slate-400 mt-1">Customer · ★ 4.8</p>
                    </div>
                    <button className="p-2 bg-white rounded-xl text-teal-700">
                        <Phone size={16} />
                    </button>
                    <button className="p-2 bg-white rounded-xl text-teal-700">
                        <MessageSquare size={16} />
                    </button>
                </div>

                <div className="grid grid-cols-2 gap-3 mt-4">
                    {[
                        ["Date & time", `${job.date}, ${job.time}`],
                        ["Location", job.location],
                        ["Distance", job.distance],
                        ["Estimated price", job.price]
                    ].map(x => (
                        <div key={x[0]} className="border border-slate-100 rounded-xl p-3">
                            <p className="text-[10px] text-slate-400">{x[0]}</p>
                            <p className="text-xs font-bold mt-1">{x[1]}</p>
                        </div>
                    ))}
                </div>

                <div className="mt-5">
                    <h4 className="font-bold text-sm">Description</h4>
                    <p className="text-xs text-slate-500 leading-relaxed mt-2">
                        The kitchen circuit trips when using the oven. Inspect the outlet, wiring and breaker, then provide a safe permanent repair.
                    </p>
                </div>

                <div className="flex gap-2 mt-7">
                    <Button primary>
                        {job.status === "New Request" ? "Accept request" : "Start job"}
                    </Button>
                    <Button>
                        {job.status === "New Request" ? "Decline" : "Open chat"}
                    </Button>
                </div>
            </div>
        </div>
    );
}


const Button = ({children,primary,onClick,danger}) => (
  <button onClick={onClick} className={`px-3.5 py-2.5 rounded-xl text-xs font-bold transition-colors ${primary?'bg-teal-700 text-white hover:bg-teal-800':danger?'bg-red-50 text-red-600':'bg-white border border-slate-200 text-slate-600 hover:bg-slate-50'}`}>
    {children}
  </button>
  
);
export const Pill = ({ children }) => {

    const GOOD_STATUSES = ['completed', 'paid', 'confirmed', 'available'];
    const ACTIVE_STATUSES = ['new request', 'in progress', 'upcoming'];

    const label = typeof children === 'string' ? children.trim().toLowerCase() : '';
    
    const isGood = GOOD_STATUSES.includes(label);
    const isActive = ACTIVE_STATUSES.includes(label);
    
    const colorClasses = isGood ? 'bg-emerald-50 text-emerald-700' : isActive ? 'bg-amber-50 text-amber-700' : 'bg-slate-100 text-slate-600';
    
    return (
      <span className={`inline-flex items-center px-2.5 py-1 rounded-full text-[10px] font-bold ${colorClasses}`}>
        {children}
      </span>
    );
};



export const getFormattedJobs = async () => {
    try {
        const response = await fetch("/api/worker/profile/getAllJobs", {
            method: "GET",
            credentials: "include"
        });

        if (!response.ok)
            throw new Error("Failed to fetch jobs");

        const jobs = await response.json();

        return jobs.map(job => {
            const date = new Date(job.scheduledAt);
            const today = new Date();
            const tomorrow = new Date();
            tomorrow.setDate(today.getDate() + 1);

            const isSameDay = (d1, d2) =>
                d1.toDateString() === d2.toDateString();

            let formattedDate = date.toLocaleDateString();

            if (isSameDay(date, today))
                formattedDate = "Today";
            else if (isSameDay(date, tomorrow))
                formattedDate = "Tomorrow";

            return {
                id: job.id,
                clientId: job.clientId,
                customer: `Client #${job.clientId}`,
                service: job.serviceName,
                date: formattedDate,
                time: date.toLocaleTimeString([], {
                    hour: "2-digit",
                    minute: "2-digit"
                }),
                location: job.locationAddress,
                distance: null,
                price: `${job.price} ${job.currency}`,
                status: job.jobStatus.replaceAll("_", " ")
            };
        });
    } catch (error) {
        console.error("Error fetching jobs:", error);
        return [];
    }
};

export function  JobsSection ({profile}) {
    const [tab, setTab] = useState('All'); 

    const [jobs, setJobs] = useState([]);
    const avatar = profile?.avatar ? `/api/worker/profile/avatar/${profile.avatar}` : defaultAvatar;


    useEffect(() => {
        const fetchJobs = async () => {
            const data = await getFormattedJobs();
            setJobs(data);
        };

        fetchJobs();
    }, []);

    const visible = jobs.filter(job => {
        if (tab === "All") return true;
        if (tab === "Requests") return job.status === "NEW-REQUEST";
        if (tab === "Upcoming") return job.status === "ACCEPTED";
        if (tab === "In Progress") return job.status === "IN-PROGRESS";
        if (tab === "Completed") return job.status === "COMPLETED";
        if (tab === "Cancelled") return job.status === "CANCELLED";
        return true;
    });
    const [detail,setDetail]=useState("");
    return (
        <div className="space-y-6">
            <div className="flex items-start justify-between">
                <div>
                    <h2 className="text-xl font-bold text-slate-900">
                        Jobs
                    </h2>
                    <p className="text-sm text-slate-400 mt-1">
                        Manage your job requests and active work.
                    </p>
                </div>
            </div>

            <div className="flex gap-1 bg-slate-100 p-1 rounded-xl w-fit">
                {['All','Requests','Upcoming','In Progress','Completed','Cancelled'].map(t=><button key={t} onClick={()=>setTab(t)} 
                    className={`px-4 py-2 rounded-lg text-xs font-semibold ${tab===t?'bg-white text-teal-700 shadow-sm':'text-slate-500'}`}>{t}</button>
                )}
            </div>

            <div className="bg-white border border-slate-100 rounded-2xl overflow-hidden">
            <div className="grid grid-cols-[1.8fr_1fr_1.4fr_.8fr_.8fr] px-4 py-3 bg-slate-50 text-[10px] text-slate-400 uppercase tracking-wide">
                <span>Customer & service</span>
                <span>Schedule</span>
                <span>Location</span>
                <span>Estimate</span>
                <span>Status</span>
            </div>
                    
            {visible.map((job, i) => (
                <div key={job.id} className="grid grid-cols-[1.8fr_1fr_1.4fr_.8fr_.8fr] items-center px-4 py-4 border-t border-slate-100 text-xs">
                    <div className="flex gap-3 items-center">
                        <img
                            src={avatar}
                            className="w-10 h-10 rounded-xl object-cover"
                        />
                        <div>
                            <p className="text-slate-700 font-semibold">Customer N {job.id}</p>
                            <p className="text-slate-500 mt-1">{job.service}</p>
                        </div>
                    </div>
            
                    <div>
                        <b className="text-slate-700">{job.date}</b>
                        <p className="text-slate-400 mt-1">{job.time}</p>
                    </div>
            
                    <div>
                        <p>{job.location}</p>
                        <p className="text-slate-400 mt-1">{job.distance || "Distance unavailable"}</p>
                    </div>
            
                    <b className="text-slate-800">{job.price}</b>
            
                    <div className="flex flex-col items-start">
                      <Pill>{job.status}</Pill>
                      <button onClick={() => setDetail(job)} className="text-teal-700 font-bold mt-2 px-2.5">View details</button>
                    </div>

                </div>
            ))}
        </div>
        
        {detail && <JobDetail job={detail} avatar={avatar} onClose={() => setDetail(null)} />}
        </div>
    );
}