const API_ENDPOINTS = {
  CUSTOMER: {
    DASHBOARD: "/api/customer/dashboard",
    PROFILE: "/api/customer/profile",
    PROFILE_SUMMARY: "/api/customer/profile/summary",
    AVATAR: "/api/customer/profile/avatar",
    ADDRESSES: "/api/customer/addresses",
    FIRST_GPS_ADDRESS: "/api/customer/addresses/from-gps",
    PREFERENCES: "/api/customer/preferences",
    FAVORITES: "/api/customer/favorites",
    FAVORITE_BY_WORKER_ID: (workerId) => `/api/customer/favorites/${workerId}`,
    BOOKINGS: "/api/customer/bookings",
    REVIEWS: "/api/customer/reviews",
    SPENDING: "/api/customer/spending",
  },

  WORKER: {
    BASE: "/api/customer/workers",
    GET_WORKERS: "/api/customer/workers",
    BY_ID: (id) => `/api/customer/workers/${id}`,

  },
};

export default API_ENDPOINTS;
