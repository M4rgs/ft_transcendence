const API_ENDPOINTS = {
  CUSTOMER: {
    DASHBOARD: "/api/customer/dashboard",
    PROFILE: "/api/customer/profile",
    AVATAR: "/api/customer/profile/avatar",
    ADDRESSES: "/api/customer/addresses",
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
};

export default API_ENDPOINTS;
