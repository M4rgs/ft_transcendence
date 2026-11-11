import apiClient from "../Api/apiClient";
import API_ENDPOINTS from "../Api/endpoints";

export const paymentService = {
  getSpendingData: async () => {
    const response = await apiClient.get(API_ENDPOINTS.PAYMENT.BASE);
    return response.data;
  },

  getTransactionHistory: async () => {
    const response = await apiClient.get(API_ENDPOINTS.PAYMENT.HISTORY);
    return response.data;
  },
};

export const PaymentService = paymentService;
export default paymentService;
