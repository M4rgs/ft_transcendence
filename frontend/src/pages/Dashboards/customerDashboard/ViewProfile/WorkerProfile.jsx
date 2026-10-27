import { useNavigate, useParams } from "react-router-dom";
import { worker as workers } from "../Customer/CustomerSections";
import { ArrowLeft, Star, MapPin, CheckCircle2, BadgeCheck, MessageSquare, CalendarClock } from "lucide-react";

export default function WorkerProfile() {
    const { workerId } = useParams();
    const navigate = useNavigate();
    const worker = workers.find((item) => String(item.id) === String(workerId));

    if (!worker) {
        return (
            <div className="flex min-h-screen items-center justify-center bg-slate-50 p-6">
                <div className="rounded-2xl border border-slate-200 bg-white p-8 text-center shadow-sm">
                    <h2 className="text-xl font-bold text-slate-800">Worker not found</h2>
                    <button
                        onClick={() => navigate("/AuthPage/login/CustomerDashboard")}
                        className="mt-4 rounded-xl bg-teal-700 px-4 py-2 text-sm font-semibold text-white"
                    >
                        Back to dashboard
                    </button>
                </div>
            </div>
        );
    }

    return (
        <div className="min-h-screen bg-slate-50 p-4 md:p-8">
            <div className="mx-auto max-w-5xl">
                <button
                    onClick={() => navigate("/AuthPage/login/CustomerDashboard")}
                    className="mb-6 inline-flex items-center gap-2 rounded-xl border border-slate-200 bg-white px-3 py-2 text-sm font-medium text-slate-700 shadow-sm"
                >
                    <ArrowLeft size={16} />
                    Back to dashboard
                </button>

                <div className="overflow-hidden rounded-3xl border border-slate-200 bg-white shadow-sm">
                    <div className="bg-gradient-to-r from-teal-600 to-cyan-500 px-6 py-8 text-white md:px-8">
                        <div className="flex flex-col gap-5 md:flex-row md:items-center md:justify-between">
                            <div className="flex items-center gap-4">
                                <img
                                    src={worker.photo}
                                    alt={worker.name}
                                    className="h-20 w-20 rounded-full border-4 border-white object-cover"
                                />
                                <div>
                                    <div className="flex items-center gap-2">
                                        <h1 className="text-2xl font-bold">{worker.name}</h1>
                                        {worker.isVerified && <BadgeCheck size={18} className="text-emerald-200" />}
                                    </div>
                                    <p className="mt-1 text-sm text-teal-50">{worker.profession}</p>
                                    <div className="mt-2 flex items-center gap-3 text-sm text-teal-50">
                                        <span className="inline-flex items-center gap-1"><Star size={14} fill="currentColor" /> {worker.rating}</span>
                                        <span>{worker.reviews} reviews</span>
                                        <span>{worker.distance} km away</span>
                                    </div>
                                </div>
                            </div>

                            <button className="rounded-xl bg-white px-4 py-2 text-sm font-semibold text-teal-700 shadow-sm">
                                Book now
                            </button>
                        </div>
                    </div>

                    <div className="grid gap-6 p-6 md:grid-cols-3 md:p-8">
                        <div className="space-y-5 md:col-span-2">
                            <div className="rounded-2xl border border-slate-200 bg-slate-50 p-4">
                                <div className="mb-3 flex items-center gap-2 font-semibold text-slate-800">
                                    <CheckCircle2 size={18} className="text-emerald-600" />
                                    Overview
                                </div>
                                <p className="text-sm leading-6 text-slate-600">
                                    Skilled {worker.profession.toLowerCase()} with {worker.experience} years of hands-on experience.
                                    Known for reliable work, clear communication, and consistent quality on local residential projects.
                                </p>
                            </div>

                            <div className="grid gap-4 sm:grid-cols-3">
                                <div className="rounded-2xl border border-slate-200 p-4">
                                    <div className="text-xs uppercase tracking-wide text-slate-400">Experience</div>
                                    <div className="mt-2 text-xl font-bold text-slate-800">{worker.experience} yrs</div>
                                </div>
                                <div className="rounded-2xl border border-slate-200 p-4">
                                    <div className="text-xs uppercase tracking-wide text-slate-400">Price</div>
                                    <div className="mt-2 text-xl font-bold text-slate-800">{worker.price} MAD</div>
                                </div>
                                <div className="rounded-2xl border border-slate-200 p-4">
                                    <div className="text-xs uppercase tracking-wide text-slate-400">Reliability</div>
                                    <div className="mt-2 text-xl font-bold text-slate-800">{worker.reliability}%</div>
                                </div>
                            </div>
                        </div>

                        <div className="space-y-4">
                            <div className="rounded-2xl border border-slate-200 p-4">
                                <div className="flex items-center gap-2 text-sm font-semibold text-slate-800">
                                    <MapPin size={16} className="text-teal-600" />
                                    Location
                                </div>
                                <p className="mt-2 text-sm text-slate-600">{worker.location}</p>
                            </div>

                            <div className="rounded-2xl border border-slate-200 p-4">
                                <div className="flex items-center gap-2 text-sm font-semibold text-slate-800">
                                    <CalendarClock size={16} className="text-teal-600" />
                                    Availability
                                </div>
                                <p className="mt-2 text-sm text-slate-600">
                                    {worker.available ? "Available for new jobs" : "Currently unavailable"}
                                </p>
                            </div>

                            <div className="rounded-2xl border border-slate-200 p-4">
                                <div className="flex items-center gap-2 text-sm font-semibold text-slate-800">
                                    <MessageSquare size={16} className="text-teal-600" />
                                    Quick action
                                </div>
                                <button className="mt-3 w-full rounded-xl bg-slate-900 px-3 py-2 text-sm font-semibold text-white">
                                    Send message
                                </button>
                            </div>
                        </div>
                    </div>
                </div>
            </div>
        </div>
    );
}