import apiClient from "../Api/apiClient";
import API_ENDPOINTS from "../Api/endpoints";

export const bookingService = {

    getMyBookings: async () => {
      const response = await apiClient.get(API_ENDPOINTS.CUSTOMER.BOOKINGS);
      return response.data;
    },

    getBookingById: async (id) => {
      const response = await apiClient.get(API_ENDPOINTS.BOOKING.BY_ID(id));
      return response.data;
    },

    createBooking: async (bookingData) => {
      const response = await apiClient.post(API_ENDPOINTS.BOOKING.BASE, bookingData);
      return response.data;
    },

    cancelBooking: async (id) => {
      const response = await apiClient.patch(`${API_ENDPOINTS.BOOKING.BY_ID(id)}/cancel`);
      return response.data;
    },
};

export const BookingService = bookingService;
export default bookingService;
