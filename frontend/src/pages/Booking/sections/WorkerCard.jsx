
import { ShieldCheck, MessageSquare, Star} from "lucide-react";

import defaultAvatar from "../../../assets/images/default.jpg"

export function WorkerCard({ profile, onMessage }) {

    const avatar =  profile?.avatar ? `/api/worker/profile/avatar/${profile.avatar}` : defaultAvatar;

    return (
        <aside className="space-y-4 lg:sticky lg:top-20 lg:h-fit">
            <div className="rounded-2xl border border-slate-100 bg-white p-5">
                <div className="mb-4 text-xs font-bold text-slate-400">
                    YOUR SERVICE PROVIDER
                </div>

                <div className="flex items-center gap-3">
                    <div className="relative shrink-0">
                        <img
                            src={avatar}
                            alt={`${profile.firstname} ${profile.lastname}`}
                            className="h-14 w-14 rounded-2xl bg-slate-100 object-cover"
                        />
                        <span className={`absolute -bottom-1 -right-1 h-4 w-4 rounded-full border-2 border-white ${
                            profile.available ? "bg-emerald-500" : "bg-slate-400"
                        }`} />
                    </div>

                    <div className="min-w-0 flex-1">
                        <div className="flex items-center gap-1 text-sm font-bold text-slate-900">
                            {profile.firstname} {profile.lastname}
                            {profile.verified && (
                                <ShieldCheck size={14} className="shrink-0 text-teal-600" />
                            )}
                        </div>

                        <div className="text-xs font-semibold text-teal-700">
                            {profile.profession}
                        </div>

                        <div className="mt-1 flex items-center gap-1 text-[10px] text-slate-500">
                            <Star size={11} fill="currentColor" className="text-amber-400" />
                            {profile.rating ?? 0}
                        </div>
                    </div>
                </div>

                <div className="mt-4 grid grid-cols-3 gap-2 rounded-xl bg-slate-50 p-3 text-center">
                    <div>
                        <div className="text-xs font-bold text-slate-900">
                            {profile.completedJobs ?? 0}
                        </div>
                        <div className="text-[8px] text-slate-400">Jobs</div>
                    </div>

                    <div className="border-x border-slate-200">
                        <div className="text-xs font-bold text-slate-900">
                            {profile.experience ?? 0} yrs
                        </div>
                        <div className="text-[8px] text-slate-400">Experience</div>
                    </div>

                    <div>
                        <div className="text-xs font-bold text-slate-900">
                            {profile.responseTime ?? "--"}
                            {profile.responseTime != null ? " min" : ""}
                        </div>
                        <div className="text-[8px] text-slate-400">Response</div>
                    </div>
                </div>

                {profile.location && (
                    <div className="mt-4 border-t border-slate-100 pt-3">
                        <div className="text-[9px] font-bold uppercase text-slate-400">
                            Location
                        </div>
                        <div className="mt-1 text-xs text-slate-600">
                            {profile.location}
                        </div>
                    </div>
                )}

                {profile.about && (
                    <div className="mt-4 border-t border-slate-100 pt-3">
                        <div className="text-[9px] font-bold uppercase text-slate-400">
                            About
                        </div>
                        <p className="mt-1 text-xs leading-relaxed text-slate-600">
                            {profile.about}
                        </p>
                    </div>
                )}

                <button
                    type="button"
                    onClick={onMessage}
                    disabled={!onMessage}
                    className="mt-4 flex w-full items-center justify-center gap-2 rounded-xl border border-slate-200 py-2.5 text-xs font-bold text-slate-600 transition hover:bg-slate-50 disabled:cursor-not-allowed disabled:opacity-50"
                >
                    <MessageSquare size={13} />
                    Message before booking
                </button>
            </div>
        </aside>
    );
}