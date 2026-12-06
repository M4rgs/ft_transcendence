import { useState } from "react";
import { X, Check, MessageSquare, MapPin, Star } from "lucide-react";
import Button from "../../../../components/common/Button";
import defaultAvatar from "../../../../assets/images/default.jpg";
import bookingService, { canCancelBooking, MAX_CANCELLATION_REASON_LENGTH } from "../services/bookingService";
import reviewService, { canReviewBooking, hasBookingReview, MAX_REVIEW_LENGTH } from "../services/reviewService";


function formatSchedule({ scheduledAt, date, time }) {
    const timestamp = scheduledAt || (date && time ? `${date}T${time}` : null);
    if (!timestamp) return date || "Date not specified";

    const scheduled = new Date(timestamp);
    if (Number.isNaN(scheduled.getTime())) return date || "Date not specified";

    return scheduled.toLocaleString("en-GB", { dateStyle: "medium", timeStyle: "short" });
}

export default function BookingDetail({ booking, onClose, navigate, onReviewSubmitted, onBookingCancelled, startReview = false }) {
    const [showReview, setShowReview] = useState(startReview);
    const [rating, setRating] = useState(0);
    const [reviewText, setReviewText] = useState("");
    const [submittingReview, setSubmittingReview] = useState(false);
    const [reviewError, setReviewError] = useState("");
    const [confirmCancellation, setConfirmCancellation] = useState(false);
    const [cancellationReason, setCancellationReason] = useState("");
    const [cancelling, setCancelling] = useState(false);
    const [cancellationError, setCancellationError] = useState("");
    const canCancel = Boolean(onBookingCancelled) && canCancelBooking(booking);
    const canReview = Boolean(onReviewSubmitted) && canReviewBooking(booking);
    const worker = booking.worker;
    const workerId = booking.workerId ?? worker?.id;
    const workerName = worker?.name || [worker?.firstName, worker?.lastName].filter(Boolean).join(" ") || "Worker";

    async function submitReview(event) {
        event.preventDefault();
        const text = reviewText.trim();
        if (!canReview || !rating || !text || submittingReview) return;

        setSubmittingReview(true);
        setReviewError("");
        try {
            await reviewService.createReview(booking.id, rating, text);
            onReviewSubmitted(booking.id, { reviewRating: rating, reviewText: text });
            setShowReview(false);
        } catch (error) {
            setReviewError(error.message);
        } finally {
            setSubmittingReview(false);
        }
    }


    async function cancelBooking(event) {
        event.preventDefault();
        if (!canCancel || cancelling) return;

        const reason = cancellationReason.trim();
        setCancelling(true);
        setCancellationError("");
        try {
            await bookingService.cancelBooking(booking.id, reason);
            onBookingCancelled(booking.id, reason || "Cancelled by customer");
            setConfirmCancellation(false);
        } catch (error) {
            setCancellationError(error.message);
        } finally {
            setCancelling(false);
        }
    }

    const steps = [
        "Requested",
        "Accepted",
        "In Progress",
        "Completed",
    ]

    const status = String(booking.status ?? "").trim().toLowerCase().replace(/[\s_]+/g, "-");
    const current = {
        accepted: 1,
        arriving: 1,
        "in-progress": 2,
        completed: 3,
    }[status] ?? 0;

    return (

        <div className="fixed inset-0 z-50 flex justify-end bg-slate-950/40">
            <div className="h-full w-full max-w-2xl overflow-y-auto bg-white p-6 shadow-2xl">
                <div className="flex items-start justify-between">
                    <div>
                        <div className="text-xs text-slate-400">
                            Booking reference · {booking.id}
                        </div>
                        <div className="mt-1 text-xl font-bold">{booking.service}</div>
                    </div>
                    <button
                        onClick={onClose}
                        className="rounded-xl p-2 text-slate-400 hover:bg-slate-50"
                    >
                        <X size={19} />
                    </button>
                </div>

                {status === "cancelled" ? (
                    <div className="mt-5 rounded-xl border border-red-100 bg-red-50 p-4 text-sm text-red-700">
                        This booking was cancelled. No payment was collected.
                        {booking.cancellationReason && <p className="mt-1">{booking.cancellationReason}</p>}
                    </div>
                ): (

                    <div className="mt-6 flex"> 
                        {steps.map((step, index) =>(
                            <div 
                                key={step}
                                aria-current={index === current ? "step" : undefined}
                                className="flex flex-1 flex-col items-center"
                            >
                                <div
                                    className={`flex h-7 w-7 items-center justify-center rounded-full text-[10px] font-bold
                                        ${index <= current
                                            ? "bg-teal-700 text-white"
                                            : "bg-slate-100 text-slate-400"
                                        }`}
                                >
                                    {index < current || status === "completed" ? <Check size={13} /> : index + 1}
                                </div>
                                <div className="mt-2 text-center text-[9px] font-semibold text-slate-500">
                                    {step}
                                </div>
                            </div>
                        ))}
                    </div>
                )}

                <div className="mt-6 flex items-center gap-3 rounded-2xl bg-slate-50 p-4">
                    <img
                        src={worker?.avatar || worker?.photo || defaultAvatar}
                        alt={workerName}
                        className="h-14 w-14 rounded-xl object-cover"
                    />
                    <div className="flex-1">
                        <div className="font-bold">{workerName}</div>
                        <div className="text-xs font-semibold text-teal-700">
                        {worker?.profession}
                        </div>
                        <div className="mt-1 text-[10px] text-slate-400">
                         {worker?.rating != null && `★ ${worker.rating}`}
                         {worker?.reliability != null && ` · ${worker.reliability}% reliability`}
                        </div>
                    </div>
                    <Button
                        disabled={!workerId}
                        onClick={() => { 
                            navigate("messages", workerId);
                            onClose();
                        }}>
                        <MessageSquare size={13} /> Message
                    </Button>
                </div>

                <div className="mt-5 grid grid-cols-2 gap-3">
                    {[
                        ["Date & time", formatSchedule(booking)],
                        ["Service address", booking.location || booking.address || "Address not provided"],
                        ["Service value", `${booking.price} DH`],
                        ["Payment status", booking.status === "completed" ? "Paid" : "Not yet collected",],
                    ].map(([label, value]) => (
                        <div className="rounded-xl border border-slate-100 p-3" key={label} >
                            <div className="text-[10px] text-slate-400">
                                {label}
                            </div>
                            <div className="mt-1 text-xs font-bold text-slate-700">
                                {value}
                            </div>
                        </div>
                    ))}
                </div>
                
                <div className="mt-5 h-40 rounded-2xl bg-[#dce8d4] p-4">
                    <div className="flex h-full items-center justify-center">
                        <div className="p-3">
                            <MapPin size={20} className="text-teal-700" />
                        </div>
                    </div>
                </div>
                <div className="mt-5 rounded-2xl border border-slate-100 p-4">
                    <div className="text-sm font-bold">
                        Price breakdown
                    </div>
                    <div className="mt-3 flex justify-between text-xs text-slate-500">
                        <span>Service estimate</span>
                        <span> {booking.price} DH</span>
                    </div>
                    <div className="mt-2 flex justify-between text-xs text-slate-500">
                        <span>Platform fee</span>
                        <span>Not included for now</span>
                    </div>
                    <div className="mt-3 flex justify-between border-t border-slate-100 pt-3 text-sm font-bold">
                        <span>Total</span>
                        <span>{booking.price} DH</span>
                    </div>
                </div>

                <div className="mt-5 rounded-xl bg-amber-50 p-4 text-xs text-amber-800">
                    <b>Cancellation policy:</b> Free cancellation up to 12 hours before
                    the scheduled service. Late cancellation conditions may apply.
                </div>

                {canCancel && (
                    <div className="mt-5 rounded-2xl border border-red-100 p-4">
                        {confirmCancellation ? (
                            <form onSubmit={cancelBooking} className="space-y-3">
                                <p className="text-sm font-bold text-slate-900">Cancel this booking?</p>
                                <label className="block text-xs font-semibold text-slate-700">
                                    Reason (optional)
                                    <textarea
                                        className="mt-2 block w-full rounded-xl border border-slate-200 p-3 text-sm font-normal"
                                        rows={2}
                                        maxLength={MAX_CANCELLATION_REASON_LENGTH}
                                        value={cancellationReason}
                                        onChange={(event) => setCancellationReason(event.target.value)}
                                        disabled={cancelling}
                                    />
                                </label>
                                {cancellationError && <p role="alert" className="text-xs text-red-600">{cancellationError}</p>}
                                <div className="flex flex-wrap gap-2">
                                    <Button disabled={cancelling} onClick={() => {
                                        setConfirmCancellation(false);
                                        setCancellationError("");
                                    }}>
                                        Keep booking
                                    </Button>
                                    <button
                                        type="submit"
                                        disabled={cancelling}
                                        className="rounded-xl bg-red-700 px-4 py-2.5 text-xs font-bold text-white hover:bg-red-800 disabled:opacity-50"
                                    >
                                        {cancelling ? "Cancelling…" : "Confirm cancellation"}
                                    </button>
                                </div>
                            </form>
                        ) : (
                            <Button danger onClick={() => setConfirmCancellation(true)}>Cancel booking</Button>
                        )}
                    </div>
                )}

                {canReview && (
                    <div className="mt-5 rounded-2xl border border-slate-100 p-4">
                        {showReview ? (
                            <form onSubmit={submitReview} className="space-y-4">
                                <fieldset disabled={submittingReview}>
                                    <legend className="text-sm font-bold">Rate your service</legend>
                                    <div className="mt-2 flex gap-1">
                                        {[1, 2, 3, 4, 5].map((stars) => (
                                            <label key={stars} className="cursor-pointer">
                                                <input
                                                    className="peer sr-only"
                                                    type="radio"
                                                    name="review-rating"
                                                    checked={rating === stars}
                                                    onChange={() => setRating(stars)}
                                                    aria-label={`${stars} ${stars === 1 ? "star" : "stars"}`}
                                                    required
                                                />
                                                <Star
                                                    aria-hidden="true"
                                                    size={30}
                                                    className={`rounded p-1 peer-focus-visible:outline-2 peer-focus-visible:outline-teal-700 ${
                                                        stars <= rating ? "fill-amber-400 text-amber-500" : "text-slate-300"
                                                    }`}
                                                />
                                            </label>
                                        ))}
                                    </div>
                                </fieldset>
                                <label className="block text-xs font-semibold text-slate-700">
                                    Your review
                                    <textarea
                                        className="mt-2 block w-full rounded-xl border border-slate-200 p-3 text-sm font-normal"
                                        rows={3}
                                        maxLength={MAX_REVIEW_LENGTH}
                                        value={reviewText}
                                        onChange={(event) => setReviewText(event.target.value)}
                                        disabled={submittingReview}
                                        required
                                    />
                                </label>
                                {reviewError && <p role="alert" className="text-xs text-red-600">{reviewError}</p>}
                                <button
                                    type="submit"
                                    disabled={submittingReview || rating === 0 || !reviewText.trim()}
                                    className="rounded-xl bg-teal-700 px-4 py-2.5 text-xs font-bold text-white disabled:opacity-50"
                                >
                                    {submittingReview ? "Submitting…" : "Submit review"}
                                </button>
                            </form>
                        ) : (
                            <div className="flex items-center justify-between gap-3">
                                <div className="text-sm font-bold">How was your service?</div>
                                <Button primary onClick={() => setShowReview(true)}>
                                    <Star size={13} /> Review Worker
                                </Button>
                            </div>
                        )}
                    </div>
                )}
                {status === "completed" && hasBookingReview(booking) && (
                    <div className="mt-5 rounded-2xl border border-slate-100 p-4">
                        <div className="text-sm font-bold">Your review</div>
                        {booking.reviewRating != null && (
                            <p className="mt-1 text-xs font-semibold text-amber-700">{booking.reviewRating} / 5 stars</p>
                        )}
                        <p className="mt-2 whitespace-pre-wrap break-words text-sm text-slate-600">{booking.reviewText}</p>
                    </div>
                )}
            </div>
        </div>
    );
}
