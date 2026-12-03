import apiClient from "../Api/apiClient";
import API_ENDPOINTS from "../Api/endpoints";

export const customerService = {
  
  getDashboardData: async () => {
    const response = await apiClient.get(API_ENDPOINTS.CUSTOMER.DASHBOARD);
    return response.data;
  },

  getProfile: async () => {
    const response = await apiClient.get(API_ENDPOINTS.CUSTOMER.PROFILE);
    return response.data;
  },

  getProfileSummary: async (signal) => {
    const response = await apiClient.get(API_ENDPOINTS.CUSTOMER.PROFILE_SUMMARY, { signal });
    return response.data;
  },

  saveFirstGpsAddress: (latitude, longitude) =>
    apiClient.post(API_ENDPOINTS.CUSTOMER.FIRST_GPS_ADDRESS, { latitude, longitude }),

  updateProfile: async (data) => {
    const response = await apiClient.put(API_ENDPOINTS.CUSTOMER.PROFILE, data);
    return response.data;
  },

  uploadAvatar: async (formData) => {
    const response = await apiClient.post(API_ENDPOINTS.CUSTOMER.AVATAR,
      formData
    );

    return response.data;
  },

  getFavorites: async () => {
    const response = await apiClient.get(API_ENDPOINTS.CUSTOMER.FAVORITES);
    return response.data;
  },

  addFavorite: async (workerId) => {
    const response = await apiClient.post(
      API_ENDPOINTS.CUSTOMER.FAVORITE_BY_WORKER_ID(workerId)
    );
    return response.data;
  },

  removeFavorite: async (workerId) => {
    const response = await apiClient.delete(
      API_ENDPOINTS.CUSTOMER.FAVORITE_BY_WORKER_ID(workerId)
    );
    return response.data;
  },

};

export const CustomerService = customerService;
export default customerService;
