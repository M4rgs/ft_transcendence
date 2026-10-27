import { useState } from "react";
import { ArrowLeft, Award, CalendarDays, Check, ChevronRight, Clock3, Heart, Languages, MapPin, MessageSquare, Phone, Share2, ShieldCheck, Star, Wrench } from "lucide-react";
import { Logo } from "../../../../Home/LandingPage";



export default function WorkerProfile({worker, onBack,  onBook, onChat}){
    
    // send the favorite worker to backend !!!
    const [favorite, setFavorite] = useState(false);




    return (
        <div
            className="min-h-screen bg-slate-50"
        >
            <header className="sticky top-0 z-30 border-b border-slate-100 bg-white">
                <div className="mx-auto flex max-w-7xl items-center gap-3 px-4 py-3 sm:px-6">
                    <button
                        onClick={() => navigate(-1)}
                        className="flex h-9 w-9 items-center justify-center rounded-xl !text-slate-500 hover:bg-slate-50"
                        aria-label="Back to worker discovery"
                    >
                        <ArrowLeft size={17} />
                    </button>
                    <div className="border-b border-slate-50">
                        <div className="flex items-center gap-2.5">
                            <Logo />
                        </div>
                        <div>
                            <div className="ml-0.5 mt-1 text-xs text-slate-400">Trusted worker profile</div>
                        </div>
                    </div>
                    <div className="ml-auto flex items-center gap-2">
                        <button
                            className="flex h-9 w-9 items-center justify-center rounded-xl border border-slate-200 bg-white text-slate-500 hover:bg-slate-50"
                            aria-label="Share worker profile"
                        >
                            <Share2 size={16} />
                        </button>
                        <button
                            onClick={() => setFavorite(!favorite)}
                            className={`flex h-9 w-9 items-center justify-center rounded-xl border transition-colors ${
                            favorite
                            ? "border-red-100 bg-red-50 text-red-500"
                            : "border-slate-200 bg-white text-slate-500 hover:bg-slate-50"
                        }`}
                            aria-label={favorite ? "Remove from favorites" : "Add to favorites"}
                        >
                            <Heart size={16} fill={favorite ? "currentColor" : "none"} />
                        </button>
                    </div>
                </div>
            </header> 

            <main className="mx-auto max-w-7xl space-y-5 px-4 py-5 sm:px-6">
                <section className="overflow-hidden rounded-3xl border border-slate-100 bg-white">
                    <div className="h-28 bg-gradient-to-r from-teal-800 via-teal-700 to-teal-600 sm:h-36" />
                    <div className="px-5 pb-6 sm:px-7">
                        <div className="-mt-12 flex flex-col gap-5 sm:-mt-14 sm:flex-row sm:items-end">
                            <div className="relative w-fit">
                                <img
                                    src={worker.photo}
                                    alt={worker.name}
                                    className="h-24 w-24 rounded-3xl border-4 border-white object-cover shadow-lg sm:h-28 sm:w-28"
                                />
                                <span
                                    className={`absolute -bottom-1 -right-1 h-5 w-5 rounded-full border-4 border-white ${
                                    worker.available ? "bg-emerald-500" : "bg-slate-400"
                                    }`}
                                />
                            </div>
                            <div className="min-w-0 flex-1 pb-1">
                                <div className="flex flex-wrap items-center gap-2">
                                    <div className="text-2xl font-bold text-slate-900">{worker.name}</div>
                                    {worker.verified && (
                                    <span className="inline-flex items-center gap-1 rounded-full bg-teal-50 px-2.5 py-1 text-[10px] font-bold text-teal-700">
                                        <ShieldCheck size={12} />
                                        Verified Professional
                                    </span>
                                    )}
                                </div>
                                <div className="mt-1 text-sm font-semibold text-teal-700">
                                    {worker.profession}
                                </div>
                                <div className="mt-2 flex flex-wrap gap-4 text-xs text-slate-500">
                                    <span className="flex items-center gap-1">
                                        <MapPin size={13} />
                                        {worker.location}
                                    </span>
                                    <span className="flex items-center gap-1">
                                        <Wrench size={13} />
                                        {worker.experience} years experience
                                    </span>
                                    <span className="flex items-center gap-1">
                                        <Languages size={13} />
                                        Arabic, French, English
                                    </span>
                                </div>
                            </div>
                            <div className="flex flex-wrap gap-2">
                                <ActionButton onClick={onChat}>
                                    <MessageSquare size={14} />
                                    Message
                                </ActionButton>
                                <ActionButton primary onClick={onBook}>
                                    <CalendarDays size={14} />
                                    Book Now
                                </ActionButton>
                            </div>
                        </div>
                    </div>
                </section>
            </main>
        </div>
        
    );


}