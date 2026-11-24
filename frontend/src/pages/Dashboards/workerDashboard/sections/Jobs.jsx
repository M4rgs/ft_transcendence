import { useState, useEffect } from "react";
import defaultAvatar from "../../../../assets/images/default.jpg";
import { Check, Phone, MessageSquare, Image, X } from "lucide-react";
import {getFormattedJobs} from "../apis/allJobsApi";
import {AcceptBooking} from "../apis/bookingApi"
import {MessageSection} from "./Messages"

function JobDetail({ job, onClose, profile, setAllJobs, setCurrenteNav, setSelectedClientId }) {
    return (
        <div className="fixed inset-0 z-50 bg-slate-950/40 flex justify-end">
            <div className="w-[560px] h-full bg-white p-6 overflow-y-auto shadow-2xl">
                <div className="flex items-center justify-between">
                    <div>
                        <p className="text-xs text-slate-400">{"Booking MQ-"}{job.id}</p>
                        <h3 className="text-lg font-bold mt-1">{job.service}</h3>
                    </div>
                    <button onClick={onClose} className="p-2 text-slate-400">
                        <X size={18} />
                    </button>
                </div>

                <div className="flex gap-3 items-center mt-6 p-4 bg-slate-50 rounded-2xl">
                    <img src= {profile?.avatar ? profile.avatar : defaultAvatar} className="w-12 h-12 rounded-xl object-cover" />
                    <div className="flex-1">
                        <b className="text-sm">{job.customer}</b>
                        <p className="text-xs text-slate-400 mt-1">Customer</p>
                    </div>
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
                       {job.description}
                    </p>
                </div>

                <div className="flex gap-2 mt-7">
                   {job.status === "NEW-REQUEST" && <Button onClick={() => {AcceptBooking(job.id, setAllJobs); onClose();}}  primary> Accept request</Button>}
                    <Button onClick={() => {setSelectedClientId(job.clientId); setCurrenteNav("messages");}} >  {job.status === "NEW-REQUEST" ? "Decline" : "Open chat"}</Button>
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
    const ACTIVE_STATUSES = ['new request', 'in progress'];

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



export function  JobsSection ({profile , setCurrenteNav, setSelectedClientId, setTab, tab}) {

    const [allJobs, setAllJobs] = useState([]);

    useEffect(() => {
            const fetchJobs = async () => {
                const data = await getFormattedJobs();
                setAllJobs(data);
            };
        
            fetchJobs();
    }, []);
    

    const visible = allJobs
        .filter(job => {
            if (tab === "All") return true;
            if (tab === "Requests") return job.status === "NEW-REQUEST";
            if (tab === "In Progress") return job.status === "IN-PROGRESS";
            if (tab === "Completed") return job.status === "COMPLETED";
            if (tab === "Cancelled") return job.status === "CANCELLED";
            return true;
        })
        .sort((a, b) => Number(b.id) - Number(a.id));

    const [detail,setDetail]=useState("");
    
    return (
        <div className="space-y-6 min-w-0">

            {/* Header */}
            <div>
                <h2 className="text-xl font-bold text-slate-900">Jobs</h2>
                <p className="text-sm text-slate-400 mt-1">
                    Manage your job requests and active work.
                </p>
            </div>

            {/* Tabs */}
            <div className="flex gap-1 bg-slate-100 p-1 rounded-xl w-full sm:w-fit overflow-x-auto">
                {['All', 'Requests', 'In Progress', 'Completed', 'Cancelled'].map(t => (
                    <button
                        key={t}
                        onClick={() => setTab(t)}
                        className={`px-3 sm:px-4 py-2 rounded-lg text-xs font-semibold whitespace-nowrap shrink-0 ${
                            tab === t ? 'bg-white text-teal-700 shadow-sm': 'text-slate-500'}`}
                    >
                        {t}
                    </button>
                ))}
            </div>

            {/* Jobs */}
            <div className="bg-white border border-slate-100 rounded-2xl overflow-hidden">

                {/* Desktop Header */}
                <div className="hidden lg:grid grid-cols-[1.8fr_1fr_1.4fr_.8fr_.8fr] px-4 py-3 bg-slate-50 text-[10px] text-slate-400 uppercase tracking-wide">
                    <span>Customer & service</span>
                    <span>Schedule</span>
                    <span>Location</span>
                    <span>Estimate</span>
                    <span>Status</span>
                </div>

                <div className="max-h-[700px] overflow-y-auto">

                    {visible.length === 0 ? (
                        <p className="text-center text-sm text-slate-400 py-12">
                            No jobs found.
                        </p>
                    ) : (
                        visible.map((job) => (
                            <div
                                key={job.id}
                                className="border-t border-slate-100 p-4"
                            >

                                {/* Desktop Layout */}
                                <div className="hidden lg:grid grid-cols-[1.8fr_1fr_1.4fr_.8fr_.8fr] items-center text-xs">

                                    <div className="flex gap-3 items-center min-w-0">
                                        <img
                                            src={profile?.avatar || defaultAvatar}
                                            alt=""
                                            className="w-10 h-10 rounded-xl object-cover shrink-0"
                                        />
                                        <div className="min-w-0">
                                            <p className="text-slate-700 font-semibold truncate">
                                                {job.customer}
                                            </p>
                                            <p className="text-slate-500 mt-1 truncate">
                                                {job.service}
                                            </p>
                                        </div>
                                    </div>

                                    <div>
                                        <b className="text-slate-700">{job.date}</b>
                                        <p className="text-slate-400 mt-1">{job.time}</p>
                                    </div>

                                    <div className="min-w-0">
                                        <p className="truncate">{job.location}</p>
                                        <p className="text-slate-400 mt-1">
                                            {job.distance || "Distance unavailable"}
                                        </p>
                                    </div>

                                    <b className="text-slate-800">{job.price}</b>

                                    <div className="flex flex-col items-start">
                                        <Pill>{job.status}</Pill>
                                        <button
                                            onClick={() => setDetail(job)}
                                            className="text-teal-700 font-bold mt-2 px-2.5"
                                        >
                                            View details
                                        </button>
                                    </div>
                                </div>

                                {/* Mobile / Tablet Layout */}
                                <div className="lg:hidden space-y-4">

                                    {/* Customer */}
                                    <div className="flex items-center gap-3">
                                        <img
                                            src={profile?.avatar || defaultAvatar}
                                            alt=""
                                            className="w-11 h-11 rounded-xl object-cover shrink-0"
                                        />
                                        <div className="flex-1 min-w-0">
                                            <p className="text-sm text-slate-700 font-semibold truncate">
                                                {job.customer}
                                            </p>
                                            <p className="text-xs text-slate-500 mt-1">
                                                {job.service}
                                            </p>
                                        </div>
                                        <Pill>{job.status}</Pill>
                                    </div>

                                    {/* Job Information */}
                                    <div className="grid grid-cols-2 gap-3 text-xs">

                                        <div>
                                            <p className="text-slate-400 mb-1">Schedule</p>
                                            <p className="font-semibold text-slate-700">{job.date}</p>
                                            <p className="text-slate-500 mt-1">{job.time}</p>
                                        </div>

                                        <div>
                                            <p className="text-slate-400 mb-1">Estimate</p>
                                            <p className="font-bold text-slate-800">{job.price}</p>
                                        </div>

                                        <div className="col-span-2">
                                            <p className="text-slate-400 mb-1">Location</p>
                                            <p className="text-slate-700 break-words">{job.location}</p>
                                            <p className="text-slate-400 mt-1">
                                                {job.distance || "Distance unavailable"}
                                            </p>
                                        </div>
                                    </div>

                                    {/* Details */}
                                    <button
                                        onClick={() => setDetail(job)}
                                        className="w-full rounded-xl border border-slate-200 py-2.5 text-xs font-bold text-teal-700 hover:bg-teal-50 transition-colors"
                                    >
                                        View details
                                    </button>

                                </div>
                            </div>
                        ))
                    )}

                </div>
            </div>

            {detail && (
                <JobDetail
                    job={detail}
                    profile={profile}
                    setAllJobs={setAllJobs}
                    setSelectedClientId={setSelectedClientId}
                    setCurrenteNav={setCurrenteNav}
                    onClose={() => setDetail(null)}
                />
            )}

        </div>
    );

}