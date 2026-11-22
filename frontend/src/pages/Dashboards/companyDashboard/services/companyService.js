
export const getMyCompany = async () => {
  const response = await fetch("/api/company/profile/me", {
    method: "GET",
    credentials: "include",
  });

  if (!response.ok) {
    throw new Error(`Failed to fetch company profile: ${response.status}`);
  }

  return response.json();
};

export const updateMyCompany = async (companyData) => {
  const response = await fetch("/api/company/profile/me", {
    method: "PUT",
    credentials: "include",
    headers: {
      "Content-Type": "application/json",
    },
    body: JSON.stringify(companyData),
  });

  if (!response.ok) {
    const message = await response.text();
    throw new Error(message || `Update failed: ${response.status}`);
  }

  return response.json();
};

export const getDashboardStats = async () => {
  const response = await fetch("/api/company/dashboard/stats", {
    method: "GET",
    credentials: "include",
  });

  if (!response.ok) {
    if (response.status === 401) {
      throw new Error("Your session has expired. Please log in again.");
    }

    if (response.status === 403) {
      throw new Error("You are not authorized to access this dashboard.");
    }

    throw new Error(`Failed to load dashboard statistics: ${response.status}`);
  }

  return response.json();
};

export const getMyProjects = async () => {
  const response = await fetch("/api/company/projects", {
    method: "GET",
    credentials: "include",
  });

  if (!response.ok) {
    if (response.status === 401) {
      throw new Error("Your session has expired. Please log in again.");
    }

    if (response.status === 403) {
      throw new Error("You are not authorized to access these projects.");
    }

    throw new Error(`Failed to fetch projects: ${response.status}`);
  }

  return response.json();
};

export const getPlatformWorkers = async () => {
  const response = await fetch("/api/company/dashboard/platform-workers", {
    method: "GET",
    credentials: "include",
  });

  if (!response.ok) {
    if (response.status === 401) {
      throw new Error("Your session has expired. Please log in again.");
    }

    if (response.status === 403) {
      throw new Error("You are not authorized to access this dashboard.");
    }

    if (response.status === 502) {
      throw new Error("Worker Service is currently unavailable.");
    }

    throw new Error(`Failed to fetch platform workers: ${response.status}`);
  }

  return response.json();
};