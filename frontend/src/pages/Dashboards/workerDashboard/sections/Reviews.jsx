
import { Metric } from "../components/profileComponents/publicPreview";
import {getFormattedJobs} from "../apis/allJobsApi";
import { useState, useEffect } from "react";

const SectionHeader = ({ title, subtitle, action }) => (
    <div className="flex items-start justify-between">
        <div>
            <h2 className="text-xl font-bold text-slate-900">{title}</h2>
            <p className="text-sm text-slate-400 mt-1">{subtitle}</p>
        </div>
        {action}
    </div>
);

export function ReviewsSection({ profile }) {

    const [allJobs, setAllJobs] = useState([]);
    
    useEffect(() => {
            const fetchJobs = async () => {
                const data = await getFormattedJobs();
                setAllJobs(data);
            };
        
            fetchJobs();
    }, []);

    const jobs = Array.isArray(allJobs) ? allJobs : [];

    const completedJobs = jobs.filter(job => job.status === "COMPLETED");

    const completedReviews = completedJobs.filter(
        job => job.reviewRating != null
    );

    const totalReviews = completedReviews.length;

    const averageRating = totalReviews
        ? (
            completedReviews.reduce(
                (sum, job) => sum + Number(job.reviewRating), 0
            ) / totalReviews
        ).toFixed(1)
        : "0.0";

    const fiveStarsReviews = completedReviews.filter(
        job => Number(job.reviewRating) === 5
    ).length;

    const reviews = completedReviews.map(job => ({
        id: job.id,
        customer: job.customer,
        rating: Number(job.reviewRating),
        text: job.reviewText || "",
        service: job.service,
        date: job.completedAt || job.scheduledAt
            ? new Date(job.completedAt || job.scheduledAt).toLocaleDateString()
            : ""
    }));

    const ratingDistribution = [5, 4, 3, 2, 1].map(rating => {
        const count = completedReviews.filter(
            job => Number(job.reviewRating) === rating
        ).length;

        return {
            rating,
            count,
            percentage: totalReviews
                ? Math.round(count / totalReviews * 100)
                : 0
        };
    });

    const jobsCompleted = completedJobs.length;

    return (
        <div className="space-y-5">
            <SectionHeader
                title="Reviews"
                subtitle="Customer feedback and your marketplace reputation."
            />

            <div className="grid grid-cols-4 gap-4">
                <Metric label="Average Rating" value={`${averageRating} ★`} />
                <Metric label="Total Reviews" value={totalReviews} />
                <Metric label="5-Star Reviews" value={fiveStarsReviews} />
                <Metric label="Jobs Completed" value={jobsCompleted} />
            </div>

            <div className="grid grid-cols-1 lg:grid-cols-3 gap-5">
                <div className="bg-white rounded-2xl border border-slate-100 p-5">
                    <h3 className="font-bold text-sm">Rating distribution</h3>

                    <div className="mt-5 space-y-3">
                        {ratingDistribution.map(item => (
                            <div key={item.rating} className="flex items-center gap-2">
                                <span className="text-xs w-6">
                                    {item.rating} ★
                                </span>

                                <div className="h-2 flex-1 bg-slate-100 rounded-full overflow-hidden">
                                    <div
                                        className="h-full bg-amber-400 rounded-full"
                                        style={{ width: `${item.percentage}%` }}
                                    />
                                </div>

                                <span className="text-[10px] text-slate-400 w-7">
                                    {item.percentage}%
                                </span>
                            </div>
                        ))}
                    </div>
                </div>

                <div className="lg:col-span-2 bg-slate-900 rounded-2xl p-5 text-white">
                    <h3 className="font-bold text-sm">Your Reputation</h3>

                    <div className="grid grid-cols-3 gap-4 mt-5">
                        {[
                            ["Rating", `${averageRating} / 5`],
                            ["Total Reviews", totalReviews],
                            ["Jobs Completed", jobsCompleted],
                            ["5-Star Reviews", fiveStarsReviews]
                        ].map(item => (
                            <div key={item[0]}>
                                <p className="text-[10px] text-slate-400">
                                    {item[0]}
                                </p>
                                <p className="font-bold mt-1">{item[1]}</p>
                            </div>
                        ))}
                    </div>

                    <p className="text-[10px] text-slate-400 mt-5">
                        Your rating is calculated from customer reviews on completed jobs.
                    </p>
                </div>
            </div>

            <div className="space-y-3">
                <h3 className="font-bold text-sm text-slate-900">
                    Customer Reviews ({totalReviews})
                </h3>

                {reviews.length === 0 ? (
                    <div className="bg-white border border-slate-100 rounded-2xl p-6 text-center">
                        <p className="text-sm text-slate-400">
                            No reviews yet.
                        </p>
                    </div>
                ) : (
                    reviews.map(review => (
                        <div
                            key={review.id}
                            className="bg-white border border-slate-100 rounded-2xl p-4 flex gap-4"
                        >
                            <div className="w-10 h-10 rounded-xl bg-slate-100 flex items-center justify-center">
                                <span className="font-bold text-slate-500">
                                    {review.customer.slice(-1)}
                                </span>
                            </div>

                            <div className="flex-1">
                                <div className="flex items-center gap-2 flex-wrap">
                                    <b className="text-sm">
                                        {review.customer}
                                    </b>

                                    <span className="text-amber-500 text-xs">
                                        {"★".repeat(review.rating)}
                                        {"☆".repeat(5 - review.rating)}
                                    </span>

                                    <span className="text-[10px] text-slate-400">
                                        {review.date}
                                    </span>
                                </div>

                                <p className="text-xs text-slate-600 mt-2">
                                    {review.text}
                                </p>

                                <p className="text-[10px] text-teal-700 mt-2 font-semibold">
                                    {review.service}
                                </p>
                            </div>
                        </div>
                    ))
                )}
            </div>
        </div>
    );
}
