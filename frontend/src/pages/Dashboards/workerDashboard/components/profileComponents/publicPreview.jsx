

import {ArrowUp, ArrowDown, X} from "lucide-react";
import { useState, useEffect } from "react";

import defaultAvatar from "../../../../../assets/images/default.jpg";

export const Metric = ({ label, value, note }) => (
    <div className="bg-white border border-slate-100 rounded-2xl p-3 sm:p-4 min-w-0">
        <p className="text-xs text-slate-400 truncate">{label}</p>

        <p className="text-xl sm:text-2xl font-bold text-slate-900 mt-1 break-words">
            {value}
        </p>

        {note != null && (
            <div className="mt-2 sm:mt-3 flex items-center gap-1.5 text-xs">
                {note > 0 ? (
                    <ArrowUp size={12} className="text-green-500 shrink-0" />
                ) : (
                    <ArrowDown size={12} className="text-red-500 shrink-0" />
                )}

                <span className={`font-semibold ${note > 0 ? "text-green-500" : "text-red-500"}`}>
                    {note} %
                </span>
            </div>
        )}
    </div>
);

export function PublicPreview({ onClose, profile , jobStats}) {

    useEffect(() => {
    const handleKeyDown = (e) => {
            if (e.key === "Escape")
                onClose();
        };
    
        window.addEventListener("keydown", handleKeyDown);
    
        return () => window.removeEventListener("keydown", handleKeyDown);
    }, [onClose]);
    
    return (
        <div className="fixed inset-0 z-50 bg-slate-950/50 p-4 sm:p-8 overflow-y-auto">
            <div className="max-w-3xl mx-auto bg-slate-50 rounded-3xl overflow-hidden">
                <div className="bg-amber-700 h-28 relative">
                    <button
                        type="button"
                        onClick={onClose}
                        className="absolute top-4 right-4 p-2 bg-white/10 text-white rounded-xl"
                    >
                        <X size={18} />
                    </button>
                </div>

                <div className="p-7">
                    <img
                        src={profile?.avatar ? profile.avatar : defaultAvatar}
                        alt={`${profile?.firstname} ${profile?.lastname}`}
                        className="w-24 h-24 object-cover rounded-2xl border-4 border-white -mt-20 relative"
                    />

                    <div className="flex flex-col sm:flex-row sm:justify-between sm:items-center gap-4 mt-3">
                        <div>
                            <h3 className="text-2xl font-bold">
                                {profile?.firstname} {profile?.lastname}
                            </h3>
                            <p className="text-sm text-amber-700 font-semibold">
                                {profile?.profession} · {profile?.location}
                            </p>
                            <p className="text-sm text-slate-500 mt-1">
                                {profile?.location}
                            </p>
                        </div>
                    </div>

                    <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 mt-6">
                        <Metric label="Rating" value={`${profile.rating} ★`} />
                        <Metric label="Experience" value={`${profile.experience} years`} />
                        <Metric label="Jobs Completed" value={jobStats.completed} />
                    </div>

                    <div className="bg-white rounded-2xl p-5 mt-5">
                        <h4 className="font-bold">About</h4>
                        <p className="text-sm text-slate-600 mt-2 leading-relaxed">{profile.about}.</p>
                    </div>
                </div>
            </div>
        </div>
    );
}