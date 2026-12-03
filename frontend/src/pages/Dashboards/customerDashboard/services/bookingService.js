import apiClient from "../Api/apiClient";
import API_ENDPOINTS from "../Api/endpoints";
import { getApiErrorMessage } from "../../../../services/apiError";

export const MAX_CANCELLATION_REASON_LENGTH = 250;

export function canCancelBooking(booking) {
  return ["NEW-REQUEST", "IN-PROGRESS"].includes(booking.status?.trim().toUpperCase());
}

export const bookingService = {

    getMyBookings: async () => {
      const response = await apiClient.get(API_ENDPOINTS.CUSTOMER.BOOKINGS);
      return response.data;
    },

    getBookingById: async (id) => {
      const response = await apiClient.get(API_ENDPOINTS.BOOKING.BY_ID(id));
      return response.data;
    },

    cancelBooking: async (id, reason) => {
      const params = new URLSearchParams({ id });
      if (reason) params.set("reason", reason);

      const response = await fetch(`/api/booking/cancelByCustomer?${params}`, {
        method: "PATCH",
        credentials: "include",
      });
      if (!response.ok) {
        throw new Error(await getApiErrorMessage(response, "Couldn’t cancel your booking."));
      }
    },
};

export const BookingService = bookingService;
export default bookingService;
