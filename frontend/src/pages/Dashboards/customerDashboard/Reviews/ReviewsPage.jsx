import { useState } from "react";
import { Search } from "lucide-react";
import PageHeader from "../../../../components/common/PageHeader";
import Button from "../../../../components/common/Button";
import DateRangeFilter from "../Bookings/DateRangeFilter";
import { getLocalDateKey } from "../Bookings/dateRange";


export default function ReviewsPage({ onOpenWorker, reviews, loading, error }) {

    const [dateRange, setDateRange] = useState({
        startDate: null,
        endDate: null,
    });
    const [search, setSearch] = useState("");

    const searchText = search.trim().toLowerCase();
    const { startDate, endDate } = dateRange;
    const filteredReviews = reviews.filter((review) => {
        const matchesSearch = [review.worker.name, review.worker.profession, review.booking, review.text]
            .some((value) => value?.toLowerCase().includes(searchText));
        if (!matchesSearch || (!startDate && !endDate)) return matchesSearch;

        const reviewDate = getLocalDateKey(review.date);
        return Boolean(reviewDate
            && (!startDate || reviewDate >= startDate)
            && (!endDate || reviewDate <= endDate));
    });

    return (
        <div className="space-y-5">
            <PageHeader
                title="My Reviews"
                subtitle="Reviews you have submitted about workers after completed services."
                action={<DateRangeFilter compact defaultPreset="All Time" onApply={setDateRange} />}
            />

            <div className="rounded-xl border border-teal-100 bg-teal-50 px-4 py-3 text-xs text-teal-800">
                My Reviews = feedback you give workers. Worker Feedback = feedback
                workers give you.
            </div>

            <div className="flex gap-2">
                <div className="relative flex-1">
                    <Search
                        size={14}
                        className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400"
                    />
                <input
                    value={search}
                    onChange={(event) => setSearch(event.target.value)}
                    placeholder="Search your reviews"
                    className="w-full rounded-xl border border-slate-200 bg-white py-2.5 pl-9 pr-3 text-xs outline-none focus:border-teal-400"
                />
                </div>
            </div>

            <div className="space-y-3">
                {loading || error ? (
                    <p role="status" className="rounded-2xl border border-slate-100 bg-white p-5 text-sm text-slate-600">
                        {loading ? "Loading your reviews…" : "Couldn’t load your reviews. Please try again."}
                    </p>
                ) : filteredReviews.length > 0 ? (
                    filteredReviews.map((review) => (
                    <div
                        key={review.id ?? review.booking}
                        className="rounded-2xl border border-slate-100 bg-white p-5"
                    >
                        <div className="flex gap-4">
                        <img
                            src={review.worker.photo}
                            alt={review.worker.name}
                            className="h-12 w-12 rounded-xl object-cover"
                        />

                        <div className="flex-1">
                            <div className="flex items-center gap-2">
                                <b className="text-sm">{review.worker.name}</b>

                                <span className="text-xs text-teal-700">
                                    {review.worker.profession}
                                </span>

                                {review.rating != null && (
                                    <span className="text-xs text-amber-700">{review.rating} / 5 stars</span>
                                )}
                            </div>

                                <p className="mt-2 whitespace-pre-wrap break-words text-sm text-slate-600">
                                {review.text}
                                </p>

                            <div className="mt-3 text-[10px] text-slate-400">
                                {review.booking}
                                {review.date && ` · ${review.reviewedAt ? "Submitted" : "Job completed"} ${new Date(review.date).toLocaleDateString("en-GB")}`}
                            </div>
                        </div>

                            <div className="flex flex-col gap-2">
                                <Button
                                    className="!text-slate-500"
                                    disabled={review.worker.id == null}
                                    onClick={() => onOpenWorker(review.worker)}
                                >
                                    View Profile
                                </Button>

                                <Button
                                    primary
                                    disabled={review.worker.id == null}
                                    onClick={() => { window.location.href = `/booking?id=${review.worker.id}`; }}
                                >
                                    Book Again
                                </Button>
                            </div>
                        </div>
                    </div>
                    ))
                ) : (
                    <div className="rounded-2xl border border-dashed border-slate-200 bg-white py-12 text-center">
                        <p className="text-sm font-semibold text-slate-600">
                            {reviews.length ? "No reviews match your filters" : "You haven’t submitted any reviews yet"}
                        </p>
                        <p className="mt-1 text-xs text-slate-400">
                            {reviews.length ? "Try changing your search or date range." : "You can review a worker from a completed booking."}
                        </p>
                    </div>
                )}
            </div>
        </div>
    );


}