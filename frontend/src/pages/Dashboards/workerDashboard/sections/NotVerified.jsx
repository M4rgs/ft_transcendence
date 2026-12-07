
import { ArrowLeft } from "lucide-react";

export function NotVerified({status}){

    const handleLogout = async () => {
        try {
            await fetch("/api/auth/logout", {
                method: "POST",
                credentials: "include"
            });
        } finally {
            window.location.href = "/";
        }
    };

    return (
        <div className="flex min-h-screen items-center justify-center bg-gradient-to-br from-amber-50 via-slate-50 to-emerald-50 px-4 py-10">
            <div className="w-full max-w-md overflow-hidden rounded-3xl border border-amber-100 bg-white shadow-xl shadow-amber-900/5">

                <div className="relative flex flex-col items-center bg-amber-50 px-8 pb-7 pt-10">
                <div className="absolute right-5 top-5 h-16 w-16 rounded-full bg-amber-100/70" />
                <div className="absolute bottom-5 left-6 h-10 w-10 rounded-full bg-emerald-100/80" />

                <div className="relative flex h-24 w-24 items-center justify-center rounded-3xl border border-amber-100 bg-white shadow-sm">
                    <svg
                    xmlns="http://www.w3.org/2000/svg"
                    viewBox="0 0 24 24"
                    fill="none"
                    stroke="currentColor"
                    strokeWidth="1.5"
                    className="h-12 w-12 text-amber-700"
                    >
                    <circle cx="12" cy="8" r="3.5" />
                    <path d="M5 20v-2a7 7 0 0 1 14 0v2" />
                    <path d="M18 4.5l2 2m0-2l-2 2" />
                    </svg>
                    <span
                        className={`absolute -bottom-2 -right-2 flex h-8 w-8 items-center justify-center rounded-full border-4 border-white text-sm font-black ${
                            status === "PENDING"
                                ? "bg-amber-100 text-amber-600"
                                : "bg-red-100 text-red-600"
                        }`}
                    >
                        {status === "PENDING" ? "!" : "x"}
                    </span>
                </div>

                <span
                    className={`mt-5 rounded-full px-3 py-1 text-xs font-bold uppercase tracking-wider ${
                        status === "PENDING"
                            ? "bg-amber-100 text-amber-800"
                            : "bg-red-100 text-red-700"
                    }`}
                >
                    {status === "PENDING" ? "Pending Verification" : "Verification Rejected"}
                </span>
                </div>

                <div className="px-8 pb-8 pt-7 text-center">
                <h2 className="text-2xl font-extrabold tracking-tight text-slate-900">
                    {status === "PENDING" ? "We still verify your account" : "Your verification has been rejected"}
                </h2>

                <p className="mt-3 text-sm leading-6 text-slate-500">
                    {status === "PENDING"
                        ? "We're sorry, but your account is still under verification. Our team is working hard to review your information and ensure that everything is in order. We appreciate your patience during this process."
                        : "We're sorry, but your verification has been rejected. Please contact support for more information."} 
                </p>

                <button
                    onClick={handleLogout}
                    className="mt-6 flex w-full items-center justify-center gap-2 rounded-xl bg-amber-700 px-5 py-3 text-sm font-bold !text-white shadow-lg shadow-amber-700/20 transition hover:-translate-y-0.5 hover:bg-amber-800 hover:shadow-amber-700/30 active:translate-y-0"
                >
                    <ArrowLeft size={16} />
                    Back to Home
                </button>

                </div>
            </div>
        </div>

    );
}