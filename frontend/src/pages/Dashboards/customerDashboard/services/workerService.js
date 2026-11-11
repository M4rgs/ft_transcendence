import apiClient from "../Api/apiClient";
import API_ENDPOINTS from "../Api/endpoints";

export const workerService = {
  getAllWorkers: async () => {
    const response = await apiClient.get(API_ENDPOINTS.WORKER.BASE);
    return response.data;
  },

  getWorkerById: async (id) => {
    const response = await apiClient.get(API_ENDPOINTS.WORKER.BY_ID(id));
    return response.data;
  },

  searchWorkers: async (query) => {
    const response = await apiClient.get(API_ENDPOINTS.WORKER.SEARCH, {
      params: { q: query },
    });
    return response.data;
  },
};

export const WorkerService = workerService;
export default workerService;
