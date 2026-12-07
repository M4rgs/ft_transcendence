import apiClient from "../Api/apiClient";
import API_ENDPOINTS from "../Api/endpoints";
import defaultAvatar from "../../../../assets/images/default.jpg";


export const normalizeWorker = (w) => {
    if (!w) 
      return null;

    const fullName = [w.firstName, w.lastName].filter(Boolean).join(" ").trim();
    const name = fullName || w.name || `Worker #${w.id}`;

    // remove if not provided fron taha
    const skills = typeof w.primarySkills === "string"
      ? w.primarySkills.split(",").map((s, idx) => ({ id: idx, skill: s.trim() }))
      : Array.isArray(w.skills)
      ? w.skills
      : [];

  return {
    id: w.id,
    name,
    firstName: w.firstName || "",
    lastName: w.lastName || "",
    phone: w.phone || "—",
    email: w.email || "",
    profession: w.profession || "Specialist",
    rating: Number(w.rating || 0),
    reviews: w.reviews == null ? null : Number(w.reviews),
    photo: w.photo || defaultAvatar ,
    avatar: w.avatar || defaultAvatar ,
    price: Number(w.price ?? w.minimumRate ?? 0),
    Minimumprice: Number(w.Minimumprice ?? w.minimumRate ?? 0),
    Maximumprice: Number(w.Maximumprice ?? w.maximumRate ?? 0),
    EmergencyService: Number(w.EmergencyService ?? w.emergencyPrice ?? 0),
    Calloutestimate: Number(w.Calloutestimate ?? w.minimumRate ?? 0),
    experience: Number(w.experience || 0),
    available: Boolean(w.avaiable ?? w.available),
    isVerified: w.isVerified ?? (w.verified === "VERIFIED"),
    verification: w.verified || (w.isVerified ? "VERIFIED" : "PENDING"),
    location: w.location || "Morocco",
    latitude: Number(w.latitude),
    longitude: Number(w.longitude),
    about: w.about || "Experienced service provider.",
    jobsCompleted: Number(w.jobsCompleted ?? w.completedJobs ?? 0),
    completedJobs: Number(w.completedJobs ?? w.jobsCompleted ?? 0),
    skills,
    reliability: w.reliability == null ? null : Number(w.reliability),
    portfolio: (w.portfolio ?? []).filter(({ imagePath }) => imagePath).map((item, index) => ({
      id: item.id,
      image: item.imagePath,
      title: `Portfolio photo ${index + 1}`,
    })),
    availableSlots: Array.isArray(w.slots)
      ? w.slots
      : Array.isArray(w.availableSlots)
      ? w.availableSlots
      : []
  };
};

export const workerService = {
  /**
   * Fetches a paginated slice of workers from backend.
   */
  getWorkersPage: async ({ page = 0, size = 50, status = "VERIFIED", signal } = {}) => {
    const params = { page, size };


    if (status) 
      params.status = status;

    const response = await apiClient.get(API_ENDPOINTS.WORKER.GET_WORKERS, { params, signal });
    const data = response.data;

    // Handle both Spring Data Page object { content: [...] } and raw array [...]
    const rawList = Array.isArray(data) ? data : (data?.content || []);

    return {
      workers: rawList.map(normalizeWorker).filter(Boolean),
      totalElements: data?.totalElements ?? rawList.length,
      totalPages: data?.totalPages ?? 1,
      page: data?.number ?? page,
      hasMore: data?.totalPages
        ? (data.number + 1 < data.totalPages)
        : rawList.length >= size // Fallback: if we got a full page, there's likely more
    };
  },

  /**
   * Safe fallback returning the first batch of workers.
   */
  getAllWorkers: async (status = "VERIFIED") => {
    const result = await workerService.getWorkersPage({ page: 0, size: 50, status });
    return result.workers;
  },

  /**
   * Fetches single worker details and normalizes.
   */
  getWorkerById: async (id) => {
    const response = await apiClient.get(API_ENDPOINTS.WORKER.BY_ID(id));
    return normalizeWorker(response.data);
  },

  getWorkerReviews: async (id, signal) => {
    const response = await apiClient.get(`/api/booking/workers/${encodeURIComponent(id)}/reviews`, { signal });
    return response.data;
  },

  searchWorkers: async (query) => {

    const response = await apiClient.get(API_ENDPOINTS.WORKER.SEARCH, {
      params: { q: query },
    });
    
    const rawList = Array.isArray(response.data)
      ? response.data
      : (response.data?.content || []);
    return (rawList.map(normalizeWorker).filter(Boolean));
  },
};

export const WorkerService = workerService;
export default workerService;
