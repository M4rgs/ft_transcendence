import { useState } from "react";
import { CheckCircle2, MessageSquare, Search, ShieldCheck, Star, X } from "lucide-react";
import PageHeader from "../../../../components/common/PageHeader";
import Button from "../../../../components/common/Button";
import Metric from "../../../../components/common/Metric";
import defaultAvatar from "../../../../assets/images/default.jpg";
import DateRangeFilter from "../Bookings/DateRangeFilter";
import { getLocalDateKey } from "../Bookings/dateRange";

function getWorkerName(worker) {
    return worker?.name || [worker?.firstName, worker?.lastName].filter(Boolean).join(" ") || "Worker";
}

export default function Workerfeedback({ bookings, loading, error, onOpenBooking }) {
    const [detail, setDetail] = useState(null);
    const [dateRange, setDateRange] = useState({ startDate: null, endDate: null });
    const [search, setSearch] = useState("");

    const completedBookings = bookings.filter((booking) => booking.status?.toUpperCase() === "COMPLETED");
    const entries = completedBookings.filter((booking) => booking.workerFeedback?.trim());
    const completion = bookings.length ? Math.round(completedBookings.length * 100 / bookings.length) : 0;
    const searchText = search.trim().toLowerCase();
    const { startDate, endDate } = dateRange;
    const filteredEntries = entries.filter((entry) => {
        const matchesSearch = [
            getWorkerName(entry.worker), entry.worker?.profession, entry.service, `Booking #${entry.id}`, entry.workerFeedback,
        ].some((value) => value?.toLowerCase().includes(searchText));
        if (!matchesSearch || (!startDate && !endDate)) return matchesSearch;

        const completedDate = getLocalDateKey(entry.completedAt);
        return Boolean(completedDate
            && (!startDate || completedDate >= startDate)
            && (!endDate || completedDate <= endDate));
    }).sort((first, second) => (second.completedAt || "").localeCompare(first.completedAt || ""));

    return (
        <div className="space-y-5">
            <PageHeader
                title="Worker Feedback"
                subtitle="Replies workers have shared on your completed bookings."
                action={!loading && !error && <DateRangeFilter compact defaultPreset="All Time" onApply={setDateRange} />}
            />

            {loading || error ? (
                <p role="status" className="rounded-2xl border border-slate-100 bg-white p-5 text-sm text-slate-600">
                    {loading ? "Loading worker feedback…" : "Couldn’t load worker feedback. Please try again."}
                </p>
            ) : (
                <>
                    <div className="grid grid-cols-2 gap-4 xl:grid-cols-4">
                        <Metric label="Average Feedback" value="—" icon={Star} note="Worker replies are text only" />
                        <Metric label="Feedback Received" value={entries.length} icon={MessageSquare} note="Across completed jobs" tone="blue" />
                        <Metric label="Jobs Completed" value={completedBookings.length} icon={CheckCircle2} note={`Of ${bookings.length} bookings`} tone="amber" />
                        <Metric label="Booking Completion" value={`${completion}%`} icon={ShieldCheck} tone="purple" />
                    </div>

                    <div>
                        <div className="relative">
                            <Search size={14} className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" />
                            <input
                                aria-label="Search worker feedback"
                                value={search}
                                onChange={(event) => setSearch(event.target.value)}
                                placeholder="Search feedback, worker or booking"
                                className="w-full rounded-xl border border-slate-200 bg-white py-2.5 pl-9 pr-3 text-xs outline-none focus:border-teal-400"
                            />
                        </div>
                        <p className="mt-2 text-xs text-slate-500">Date range uses the job completion date.</p>
                    </div>

                    <div className="space-y-3">
                        {filteredEntries.length ? filteredEntries.map((entry) => (
                            <div key={entry.id} className="rounded-2xl border border-slate-100 bg-white p-5">
                                <div className="flex flex-wrap gap-4">
                                    <img src={entry.worker?.avatar || defaultAvatar} alt="" className="h-12 w-12 rounded-xl object-cover" />
                                    <div className="min-w-0 flex-1">
                                        <div className="flex flex-wrap items-center gap-2">
                                            <b className="text-sm">{getWorkerName(entry.worker)}</b>
                                            <span className="text-xs font-semibold text-teal-700">{entry.worker?.profession}</span>
                                        </div>
                                        <p className="mt-2 whitespace-pre-wrap break-words text-sm text-slate-600">{entry.workerFeedback}</p>
                                        <div className="mt-3 flex flex-wrap gap-3 text-xs text-slate-500">
                                            <span>Booking #{entry.id}</span>
                                            {entry.service && <span>{entry.service}</span>}
                                            {entry.completedAt && <span>Completed {new Date(entry.completedAt).toLocaleDateString("en-GB")}</span>}
                                        </div>
                                    </div>
                                    <Button onClick={() => setDetail(entry)}>View Details</Button>
                                </div>
                            </div>
                        )) : (
                            <p className="rounded-2xl border border-dashed border-slate-200 bg-white py-10 text-center text-sm text-slate-500">
                                {entries.length ? "No feedback matches your filters." : "You haven’t received any worker feedback yet."}
                            </p>
                        )}
                    </div>
                </>
            )}

            {detail && (
                <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/40 p-4">
                    <div role="dialog" aria-modal="true" aria-labelledby="worker-feedback-title" className="w-full max-w-lg rounded-3xl bg-white p-6 shadow-2xl">
                        <div className="flex justify-between">
                            <h2 id="worker-feedback-title" className="text-lg font-bold">Feedback details</h2>
                            <button type="button" aria-label="Close feedback details" onClick={() => setDetail(null)}><X size={18} /></button>
                        </div>
                        <p className="mt-3 text-sm font-semibold">{getWorkerName(detail.worker)}</p>
                        <p className="mt-3 whitespace-pre-wrap break-words rounded-2xl bg-slate-50 p-4 text-sm text-slate-600">{detail.workerFeedback}</p>
                        <div className="mt-4 flex items-center justify-between gap-2">
                            <span className="text-xs text-slate-500">Booking #{detail.id}</span>
                            <Button primary onClick={() => {
                                onOpenBooking(detail);
                                setDetail(null);
                            }}>
                                View Booking
                            </Button>
                        </div>
                    </div>
                </div>
            )}
        </div>
    );
}
