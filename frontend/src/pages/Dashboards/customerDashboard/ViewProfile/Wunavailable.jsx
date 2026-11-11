
import { ArrowLeft } from "lucide-react";
import { useNavigate } from "react-router-dom";

export default function Wunavailable(){
    const navigate = useNavigate();

    return (
        <div className="flex min-h-screen items-center justify-center bg-gradient-to-br from-teal-50 via-slate-50 to-emerald-50 px-4 py-10">
            <div className="w-full max-w-md overflow-hidden rounded-3xl border border-teal-100 bg-white shadow-xl shadow-teal-900/5">

                <div className="relative flex flex-col items-center bg-teal-50 px-8 pb-7 pt-10">
                <div className="absolute right-5 top-5 h-16 w-16 rounded-full bg-teal-100/70" />
                <div className="absolute bottom-5 left-6 h-10 w-10 rounded-full bg-emerald-100/80" />

                <div className="relative flex h-24 w-24 items-center justify-center rounded-3xl border border-teal-100 bg-white shadow-sm">
                    <svg
                        xmlns="http://www.w3.org/2000/svg"
                        viewBox="0 0 24 24"
                        fill="none"
                        stroke="currentColor"
                        strokeWidth="1.5"
                        className="h-12 w-12 text-teal-700"
                    >
                    <circle cx="12" cy="8" r="3.5" />
                    <path d="M5 20v-2a7 7 0 0 1 14 0v2" />
                    <path d="M18 4.5l2 2m0-2l-2 2" />
                    </svg>
                    <span className="absolute -bottom-2 -right-2 flex h-8 w-8 items-center justify-center rounded-full border-4 border-white bg-amber-100 text-amber-600">
                        !
                    </span>
                </div>

                    <span className="mt-5 rounded-full bg-teal-100 px-3 py-1 text-xs font-bold uppercase tracking-wider text-teal-800">
                        Worker unavailable
                    </span>
                </div>

                <div className="px-8 pb-8 pt-7 text-center">
                <h2 className="text-2xl font-extrabold tracking-tight text-slate-900">
                    Oops! Worker not found
                </h2>

                <p className="mt-3 text-sm leading-6 text-slate-500">
                    We're sorry, but we couldn't find this worker. They may have been
                    removed, or the link might be incorrect.
                </p>

                <div className="mt-6 rounded-2xl border border-slate-100 bg-slate-50 p-4 text-left">
                    <p className="text-sm font-semibold text-slate-700">
                    Don't worry, we've got you!
                    </p>
                    <p className="mt-1 text-sm leading-5 text-slate-500">
                    Head back to MOQAF and discover other trusted professionals near you.
                    </p>
                </div>

                <button
                    onClick={() => navigate(-1)}
                    className="mt-6 flex w-full items-center justify-center gap-2 rounded-xl bg-teal-700 px-5 py-3 text-sm font-bold !text-white shadow-lg shadow-teal-700/20 transition hover:-translate-y-0.5 hover:bg-teal-800 hover:shadow-teal-700/30 active:translate-y-0"
                >
                    <ArrowLeft size={16} />
                    Back to dashboard
                </button>

                <p className="mt-5 text-xs text-slate-400">
                    Made to connect you with the right people.
                </p>
                </div>
            </div>
        </div>

    );
}