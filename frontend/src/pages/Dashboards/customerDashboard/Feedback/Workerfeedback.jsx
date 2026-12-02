import PageHeader from "../../../../components/common/PageHeader";
import Button from "../../../../components/common/Button";
import Metric from "../../../../components/common/Metric";
import  DateRangeFilter  from "../Bookings/DateRangeFilter";
import { CheckCircle2, Star, MessageSquare, X, Filter, ShieldCheck , Search } from "lucide-react";
import { useState } from "react";



export default function Workerfeedback({navigate, feedbackData}){

    const [ detail, setDetail] = useState(null);
    const [dateRange, setDateRange] = useState({
        startDate: null,
        endDate: null,
    });
    const { stats, entries } = feedbackData;
    const [search, setSearch] = useState("");

    const filteredEntries = entries.filter((entry) => {

        const matchesSearch = `${entry.worker.name} ${entry.worker.profession}`
            .toLowerCase()
            .includes(search.toLowerCase());

        const feedbackDate = entry.date;

        if (!feedbackDate) {
            return !dateRange.startDate && !dateRange.endDate;
        }

        const matchesStart =
            !dateRange.startDate || feedbackDate >= dateRange.startDate;

        const matchesEnd =
            !dateRange.endDate || feedbackDate <= dateRange.endDate;

        return  matchesSearch && matchesStart && matchesEnd;
    });

    return ( 

        <div className="space-y-5">
            <PageHeader
                title="Worker Feedback"
                subtitle="Feedback workers have shared about their service experience with you."
                action={<DateRangeFilter compact onApply={setDateRange} />}
            />

            <div className="rounded-xl bg-slate-900 px-4 py-3 text-xs text-slate-300">
                <b className="text-white">Worker Feedback</b> is feedback you receive.{" "}
                <b className="text-white">My Reviews</b> contains reviews you write
                about workers.
            </div>

            <div className="grid grid-cols-2 gap-4 xl:grid-cols-4">
                <Metric
                    label="Average Feedback"
                    value={stats.averageFeedback}
                    icon={Star}
                    note="Only submitted ratings"
                />
                <Metric
                    label="Feedback Received"
                    value={stats.feedbackReceived}
                    icon={MessageSquare}
                    note="Across completed jobs"
                    tone="blue"
                />
                <Metric
                    label="Jobs Completed"
                    value={stats.jobsCompleted}
                    icon={CheckCircle2}
                    note="82% of all bookings"
                    tone="amber"
                />
                <Metric
                    label="Booking Completion"
                    value={stats.bookingCompletion}
                    icon={ShieldCheck}
                    note="No overall customer score"
                    tone="purple"
                />
            </div>

            <div className="flex flex-wrap gap-2">
                <div className="relative min-w-64 flex-1">
                    <Search
                        size={14}
                        className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400"
                    />
                    <input
                        value={search}
                        onChange={(event) => setSearch(event.target.value)}
                        placeholder="Search feedback, worker or booking"
                        className="w-full rounded-xl border border-slate-200 bg-white py-2.5 pl-9 pr-3 text-xs outline-none focus:border-teal-400"
                    />
                </div>
                <Button>
                    <Filter size={13} /> Worker, profession, rating, status
                </Button>
            </div>

            <div className="space-y-3">
                {filteredEntries.map((entry, index) => (
                <div
                    key={entry.booking}
                    className="rounded-2xl border border-slate-100 bg-white p-5"
                >
                    <div className="flex gap-4">
                    <img
                        src={entry.worker.photo}
                        alt=""
                        className="h-12 w-12 rounded-xl object-cover"
                    />
                    <div className="flex-1">
                        <div className="flex flex-wrap items-center gap-2">
                        <b className="text-sm">{entry.worker.name}</b>
                        <span className="text-xs font-semibold text-teal-700">
                            {entry.worker.profession}
                        </span>
                        <span className="text-amber-500">
                            {"★".repeat(entry.rating)}
                        </span>
                        </div>
                        <p className="mt-2 text-sm leading-relaxed text-slate-600">
                        {entry.text}
                        </p>
                        <div className="mt-3 flex flex-wrap items-center gap-4 text-[10px] text-slate-400">
                        <span>{entry.booking}</span>
                        <span>{entry.service}</span>
                        <span>Feedback: {entry.date}</span>
                        </div>
                    </div>
                    <Button onClick={() => setDetail(index)}>View Details</Button>
                    </div>
                </div>
                ))}
            </div>

            {detail !== null && (
                <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/40 p-4">
                <div className="w-full max-w-lg rounded-3xl bg-white p-6 shadow-2xl">
                    <div className="flex justify-between">
                    <div className="text-lg font-bold">Feedback details</div>
                    <button onClick={() => setDetail(null)}>
                        <X size={18} />
                    </button>
                    </div>

                    <div className="mt-5 flex items-center gap-3">
                    <img
                        src={entries[detail].worker.photo}
                        className="h-12 w-12 rounded-xl object-cover"
                        alt=""
                    />
                    <div>
                        <b>{entries[detail].worker.name}</b>
                        <p className="text-xs text-teal-700">
                        {entries[detail].worker.profession}
                        </p>
                    </div>
                    </div>

                    <p className="mt-5 rounded-2xl bg-slate-50 p-4 text-sm leading-relaxed text-slate-600">
                    {entries[detail].text}
                    </p>
                    <div className="mt-4 text-xs text-slate-500">
                    Related booking: <b>{entries[detail].booking}</b> ·{" "}
                    {entries[detail].date}
                    </div>
                    <div className="mt-5 flex justify-end gap-2">
                    <Button onClick={() => navigate("support")}>
                        Contact Support
                    </Button>
                    <Button primary onClick={() => navigate("bookings")}>
                        View Booking
                    </Button>
                    </div>
                </div>
                </div>
            )}
        </div>
    );
}