import apiClient from "../Api/apiClient";
import API_ENDPOINTS from "../Api/endpoints";

export const reviewService = {
  
  getMyReviews: async () => {
    const response = await apiClient.get(API_ENDPOINTS.REVIEW.MY_REVIEWS);
    return response.data;
  },

  createReview: async (reviewData) => {
    const response = await apiClient.post(API_ENDPOINTS.REVIEW.BASE, reviewData);
    return response.data;
  },
};

export const ReviewService = reviewService;
export default reviewService;
