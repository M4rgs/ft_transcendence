const API_ENDPOINTS = {
  CUSTOMER: {
    DASHBOARD: "/api/customer/dashboard",
    PROFILE: "/api/customer/profile",
    AVATAR: "/api/customer/profile/avatar",
    ADDRESSES: "/api/customer/addresses",
    // ADDRESS_BY_ID: (id) => `/api/customer/addresses/${id}`,
    PREFERENCES: "/api/customer/preferences",
    FAVORITES: "/api/customer/favorites",
    FAVORITE_BY_WORKER_ID: (workerId) => `/api/customer/favorites/${workerId}`,
    BOOKINGS: "/api/customer/bookings",
    REVIEWS: "/api/customer/reviews",
    SPENDING: "/api/customer/spending",
    FEEDBACK: "/api/customer/feedback",
  },

  WORKER: {
    BASE: "/api/customer/workers",
    GET_WORKERS: "/api/customer/workers",
    BY_ID: (id) => `/api/customer/workers/${id}`,

  },

  BOOKING: {
    BASE: "/api/customer/bookings",
    MY_BOOKINGS: "/api/customer/bookings",
    BY_ID: (id) => `/api/customer/bookings/${id}`,
  },

  REVIEW: {
    BASE: "/api/customer/reviews",
    MY_REVIEWS: "/api/customer/reviews/my-reviews",
  },

  PAYMENT: {
    BASE: "/api/customer/spending",
    HISTORY: "/api/customer/spending/history",
  },
};

export default API_ENDPOINTS;
