import { useState, useEffect } from "react";
import defaultAvatar from "../../../../assets/images/default.jpg";
import defaultCompanyAvatar from "../../../../assets/images/company.jpg";
import { Check, Phone, MessageSquare, Calendar, MapPin, Navigation, Wallet, CheckCircle, X } from "lucide-react";
import {getFormattedJobs} from "../apis/allJobsApi";
import {AcceptBooking} from "../apis/bookingApi"
import {CompleteBooking} from "../apis/bookingApi"
import Pill from "../../../../components/common/Pill";



function JobDetail({ job, onClose, profile, setAllJobs, setCurrenteNav, setSelectedClientId }) {
    const statusStyles = {
        "NEW-REQUEST": "bg-amber-50 text-amber-700 border-amber-200",
        "IN-PROGRESS": "bg-blue-50 text-blue-700 border-blue-200",
        "COMPLETED": "bg-emerald-50 text-emerald-700 border-emerald-200",
        "CANCELLED": "bg-red-50 text-red-700 border-red-200"
    };

    const details = [
        { label: "Date & time", value: `${job.date}, ${job.time}`, icon: Calendar },
        { label: "Location", value: job.location, icon: MapPin },
        { label: "Distance", value: job.distance, icon: Navigation },
        { label: "Estimated price", value: job.price, icon: Wallet }
    ];

    const openChat = () => {
        setSelectedClientId(job.clientId);
        setCurrenteNav("messages");
        onClose();
    };

    useEffect(() => {
    const handleKeyDown = (e) => {
            if (e.key === "Escape")
                onClose();
        };
    
        window.addEventListener("keydown", handleKeyDown);
    
        return () => window.removeEventListener("keydown", handleKeyDown);
    }, [onClose]);

    return (
        <div className="fixed inset-0 z-50 bg-slate-950/50 backdrop-blur-sm flex justify-end">
            <div className="w-full sm:max-w-[560px] h-full bg-white shadow-2xl flex flex-col animate-in slide-in-from-right duration-300">

                {/* Header */}
                <div className="px-7 pt-7 pb-6 border-b border-slate-100">
                    <div className="flex justify-between items-start">
                        <div>
                            <div className="flex items-center gap-2 mb-3">
                                <span className="text-[11px] font-bold text-slate-400 tracking-wider uppercase">
                                    Booking MQ-{job.id}
                                </span>
                                <span className={`text-[10px] font-bold px-2.5 py-1 rounded-full border ${statusStyles[job.status] || "bg-slate-50 text-slate-600 border-slate-200"}`}>
                                    {job.status?.replaceAll("-", " ")}
                                </span>
                            </div>
                            <h2 className="text-2xl font-bold text-slate-900 tracking-tight">
                                {job.service}
                            </h2>
                            <p className="text-sm text-slate-400 mt-1">
                                Booking details and information
                            </p>
                        </div>

                        <button
                            onClick={onClose}
                            className="p-2.5 rounded-xl bg-slate-50 hover:bg-slate-100 text-slate-500 transition"
                        >
                            <X size={19} />
                        </button>
                    </div>
                </div>

                {/* Content */}
                <div className="flex-1 overflow-y-auto px-7 py-6 space-y-7">

                    {/* Customer */}
                    <section>
                        <div className="mb-3 flex items-center justify-between">
                            <h4 className="text-xs font-bold uppercase tracking-wider text-slate-400">
                                {job.companyId != null ? "Company" : "Customer"}
                            </h4>
                        </div>

                        <div className="flex items-center gap-4 p-4 rounded-2xl border border-slate-100 bg-slate-50/70">
                            <img
                                src={job.customerPhoto || (job.companyId != null ? defaultCompanyAvatar : defaultAvatar)}
                                alt={job.companyId != null ? "Company" : "Customer"}
                                className="w-14 h-14 rounded-2xl object-cover border-2 border-white shadow-sm"
                            />

                            <div className="flex-1 min-w-0">
                                <h3 className="font-bold text-slate-900 text-sm">
                                    {job.companyId != null ? `Company ${job.companyId}` : job.customer}
                                </h3>
                                <p className="text-xs text-slate-400 mt-1">
                                    {job.companyId != null ? "Company booking" : "Customer"}
                                </p>
                            </div>

                            {job.status === "IN-PROGRESS" && (
                                <button
                                    onClick={openChat}
                                    className="flex items-center gap-2 px-3 py-2.5 rounded-xl bg-white border border-slate-200 text-slate-600 hover:text-teal-700 hover:border-teal-200 transition text-xs font-semibold"
                                >
                                    <MessageSquare size={15} />
                                    Message
                                </button>
                            )}
                        </div>
                    </section>

                    {/* Booking Information */}
                    <section>
                        <h4 className="text-xs font-bold uppercase tracking-wider text-slate-400 mb-3">
                            Booking information
                        </h4>

                        <div className="grid grid-cols-2 gap-3">
                            {details.map(({ label, value, icon: Icon }) => (
                                <div
                                    key={label}
                                    className="p-4 rounded-2xl border border-slate-100 hover:border-slate-200 transition"
                                >
                                    <div className="flex items-center gap-2 mb-3">
                                        <div className="p-2 rounded-lg bg-slate-50 text-slate-500">
                                            <Icon size={15} />
                                        </div>
                                        <span className="text-[10px] font-medium text-slate-400">
                                            {label}
                                        </span>
                                    </div>
                                    <p className="text-sm font-bold text-slate-800 break-words">
                                        {value || "Not specified"}
                                    </p>
                                </div>
                            ))}
                        </div>
                    </section>

                    {/* Description */}
                    <section>
                        <h4 className="text-xs font-bold uppercase tracking-wider text-slate-400 mb-3">
                            Job description
                        </h4>

                        <div className="p-4 rounded-2xl bg-slate-50 border border-slate-100">
                            <p className="text-sm text-slate-600 leading-7 whitespace-pre-wrap">
                                {job.description || "No description provided by the customer."}
                            </p>
                        </div>
                    </section>

                    {/* Customer photos */}
                    <section>
                        <h4 className="text-xs font-bold uppercase tracking-wider text-slate-400 mb-3">
                            Photos
                        </h4>

                        {job.photos?.length > 0 ? (
                            <div className="grid grid-cols-2 gap-3 sm:grid-cols-3">
                                {job.photos.map((photo, index) => (
                                    <img
                                        key={`${photo}-${index}`}
                                        src={photo}
                                        alt={`Customer photo ${index + 1}`}
                                        loading="lazy"
                                        className="aspect-square w-full rounded-xl border border-slate-100 object-cover"
                                    />
                                ))}
                            </div>
                        ) : (
                            <p className="text-sm text-slate-400">No photos attached.</p>
                        )}
                    </section>
                    {job.status === "CANCELLED" && job.cancellation_reason && (
                        <section>
                            <h4 className="text-xs font-bold uppercase tracking-wider text-slate-400 mb-3">
                                Cancellation Reason
                            </h4>
                            <div className="p-4 rounded-2xl bg-red-50 border border-red-100">
                                <p className="text-sm text-red-700 leading-7 whitespace-pre-wrap">
                                    {job.cancellation_reason}
                                </p>
                            </div>
                        </section>
                    )}

                    {/* Completion information */}
                    {job.status === "COMPLETED" && (
                        <div className="flex items-center gap-3 p-4 rounded-2xl bg-emerald-50 border border-emerald-100">
                            <div className="p-2.5 rounded-xl bg-white text-emerald-600">
                                <CheckCircle size={19} />
                            </div>
                            <div>
                                <p className="text-sm font-bold text-emerald-800">
                                    Job completed
                                </p>
                                <p className="text-xs text-emerald-600 mt-1">
                                    Completed at: {job.completedAt || "Not specified"}
                                </p>
                            </div>
                        </div>
                    )}
                </div>

                {/* Footer Actions */}
                <div className="p-6 border-t border-slate-100 bg-white">
                    {job.status === "NEW-REQUEST" && (
                        <div className="flex gap-3">
                            <Button
                                onClick={() => {
                                    AcceptBooking(job.id, setAllJobs);
                                    onClose();
                                }}
                                primary
                            >
                                Accept request
                            </Button>
                            <Button
                                onClick={() => {
                                    RejectBooking(job.id, setAllJobs);
                                    onClose();
                                }}
                            >
                                Decline
                            </Button>
                        </div>
                    )}

                    {job.status === "IN-PROGRESS" && (
                        <div className="flex gap-3">
                            <Button onClick={openChat}>
                                Open chat
                            </Button>
                            <Button
                                green
                                onClick={() => {
                                    CompleteBooking(job.id, setAllJobs);
                                    onClose();
                                }}
                            >
                                Complete job
                            </Button>
                        </div>
                    )}

                    {job.status === "COMPLETED" && (
                        <div className="flex items-center justify-center gap-2 py-2 text-sm font-semibold text-emerald-600">
                            <CheckCircle size={17} />
                            This booking is completed
                        </div>
                    )}
                </div>
            </div>
        </div>
    );
}


const Button = ({children,primary,onClick,danger,green}) => (
  <button onClick={onClick} className={`px-3.5 py-2.5 rounded-xl text-xs font-bold transition-colors ${primary?'bg-teal-700 text-white hover:bg-teal-800':danger?'bg-red-50 text-red-600':green?'bg-amber-500 text-amber-900':'bg-white border border-slate-200 text-slate-600 hover:bg-slate-50'}`}>
    {children}
  </button>
  
);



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
                                            src={job.customerPhoto || (job.companyId != null ? defaultCompanyAvatar : defaultAvatar)}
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
                                            src={job.customerPhoto || (job.companyId != null ? defaultCompanyAvatar : defaultAvatar)}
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