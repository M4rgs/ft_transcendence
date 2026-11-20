
const API_BASE_URL = "/api/worker";

export const getWorkers = async (page = 0, size = 50) => {
  const response = await fetch(
    `${API_BASE_URL}/getWorkers?page=${page}&size=${size}`,
    {
      method: "GET",
      credentials: "include",
    }
  );

  if (!response.ok) {
    const message = await response.text();
    throw new Error(message || `Failed to fetch workers: ${response.status}`);
  }

  return response.json();
};


export const getWorkerFullProfile = async (workerId) => {
  const response = await fetch(
    `/api/worker/profile/fullinfos/${workerId}`,
    {
      method: "GET",
      credentials: "include",
    }
  );

  if (!response.ok) {
    const message = await response.text();
    throw new Error(
      message || `Failed to fetch worker profile: ${response.status}`
    );
  }

  return response.json();
};
