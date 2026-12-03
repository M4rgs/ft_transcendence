import { getApiErrorMessage } from "../../../../services/apiError";
import bookingService from "./bookingService";
import { normalizeWorker } from "./workerService";

export const MAX_REVIEW_LENGTH = 250;

export function hasBookingReview(booking) {
  return booking.reviewRating != null || Boolean(booking.reviewText?.trim());
}

export function canReviewBooking(booking) {
  return booking.status?.trim().toUpperCase() === "COMPLETED" && !hasBookingReview(booking);
}

const reviewService = {
  async getMyReviews() {
    const bookings = await bookingService.getMyBookings();

    return bookings
      .filter(hasBookingReview)
      .map((booking) => ({
        id: booking.id,
        booking: booking.service || `Booking #${booking.id}`,
        worker: normalizeWorker({
          ...booking.worker,
          id: booking.worker?.id ?? booking.workerId,
          photo: booking.worker?.avatar ?? booking.worker?.photo,
        }),
        rating: booking.reviewRating,
        text: booking.reviewText || "",
        date: booking.reviewedAt || booking.completedAt,
        reviewedAt: booking.reviewedAt,
      }))
      .sort((first, second) => (second.date || "").localeCompare(first.date || ""));
  },

  async createReview(bookingId, rating, text) {
    const response = await fetch("/api/booking/customerReply", {
      method: "POST",
      credentials: "include",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ bookingId, rating, reply: text }),
    });

    if (!response.ok) {
      throw new Error(await getApiErrorMessage(response, "Couldn’t submit your review."));
    }
  },
};

export default reviewService;
