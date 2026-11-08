

const API_ENDPOINTS = {

  CUSTOMER: {
    PROFILE: "/api/customers/profile",
    ADDRESSES: "/api/customers/addresses",
    PREFERENCES: "/api/customers/preferences",
    FAVORITES: "/api/customers/favorites",
  },

  WORKER: {
    BASE: "/api/workers",
    SEARCH: "/api/workers/search",
  },

  BOOKING: {
    BASE: "/api/bookings",
    MY_BOOKINGS: "/api/bookings/my-bookings",
  },

  REVIEW: {
    BASE: "/api/reviews",
    MY_REVIEWS: "/api/reviews/my-reviews",
  },

  PAYMENT: {
    BASE: "/api/spending",
    HISTORY: "/api/spending/history",
  },
};

export default API_ENDPOINTS;