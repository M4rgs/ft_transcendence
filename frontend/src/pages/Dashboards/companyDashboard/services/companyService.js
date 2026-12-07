import { getApiErrorMessage } from "../../../../services/apiError";

export const MAX_PROJECT_DESCRIPTION_LENGTH = 500;
export const MAX_PROJECT_BUDGET = 9_999_999_999.99;
export const MAX_PROJECT_BUDGET_MESSAGE = "Maximum budget is 9,999,999,999.99 MAD.";

export const getMyCompany = async () => {
  const response = await fetch("/api/company/profile/me", {
    method: "GET",
    credentials: "include",
  });

  if (!response.ok) {
    const error = new Error(`Failed to fetch company profile: ${response.status}`);
    error.status = response.status;
    throw error;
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

    throw new Error(await getApiErrorMessage(response, "Unable to load dashboard statistics."));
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

    throw new Error(await getApiErrorMessage(response, "Unable to load projects."));
  }

  return response.json();
};

export const getProjectById = async (projectId) => {
  const response = await fetch(`/api/company/projects/${projectId}`, {
    method: "GET",
    credentials: "include",
  });

  if (!response.ok) {
    if (response.status === 401) {
      throw new Error("Your session has expired. Please log in again.");
    }

    if (response.status === 403) {
      throw new Error("You are not authorized to access this project.");
    }

    if (response.status === 404) {
      throw new Error("Project not found.");
    }

    throw new Error(await getApiErrorMessage(response, "Unable to load the project."));
  }

  return response.json();
};

export const getPlatformWorkers = async (page = 0, size = 10) => {
  const response = await fetch(`/api/company/dashboard/platform-workers?page=${page}&size=${size}`, {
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

export async function getAllPlatformWorkers(isCurrent) {
  const firstPage = await getPlatformWorkers(0, 100);
  const workers = [...firstPage.content];
  for (let page = 1; page < firstPage.totalPages && isCurrent(); page += 1) {
    const nextPage = await getPlatformWorkers(page, 100);
    workers.push(...nextPage.content);
  }
  return workers;
}

export const createProject = async (projectData) => {
  const response = await fetch("/api/company/projects", {
    method: "POST",
    credentials: "include",
    headers: {
      "Content-Type": "application/json",
    },
    body: JSON.stringify(projectData),
  });

  if (!response.ok) {
    if (response.status === 400) {
      throw new Error(await getApiErrorMessage(response, "Invalid project information. Please check your fields."));
    }

    if (response.status === 401) {
      throw new Error("Your session has expired. Please log in again.");
    }

    if (response.status === 403) {
      throw new Error("You are not authorized to create projects.");
    }

    const errorText = await response.text();
    throw new Error(errorText || `Failed to create project: ${response.status}`);
  }

  return response.json();
};

export const updateProject = async (projectId, projectData) => {
  const response = await fetch(`/api/company/projects/${projectId}`, {
    method: "PUT",
    credentials: "include",
    headers: {
      "Content-Type": "application/json",
    },
    body: JSON.stringify(projectData),
  });

  if (!response.ok) {
    if (response.status === 400) {
      throw new Error(await getApiErrorMessage(response, "Invalid project information. Please check your fields."));
    }

    if (response.status === 401) {
      throw new Error("Your session has expired. Please log in again.");
    }

    if (response.status === 403) {
      throw new Error("You are not authorized to update this project.");
    }

    if (response.status === 404) {
      throw new Error("Project not found.");
    }

    throw new Error(await getApiErrorMessage(response, "Unable to update the project."));
  }

  return response.json();
};

export const archiveProject = async (projectId) => {
  const response = await fetch(`/api/company/projects/${projectId}`, {
    method: "DELETE",
    credentials: "include",
  });

  if (!response.ok) {
    if (response.status === 401) {
      throw new Error("Your session has expired. Please log in again.");
    }

    if (response.status === 403) {
      throw new Error("You are not authorized to archive this project.");
    }

    if (response.status === 404) {
      throw new Error("Project not found.");
    }

    const errorText = await response.text();
    throw new Error(errorText || `Failed to archive project: ${response.status}`);
  }
};

// Project expenses
const expenseRequest = async (url, options = {}) => {
  const response = await fetch(url, { credentials: "include", ...options }).catch(() => {
    throw new Error("Could not reach the expense service. Check your connection and try again.");
  });
  if (!response.ok) {
    throw new Error(await getApiErrorMessage(response, "The expense request could not be completed. Please try again."));
  }
  if (response.status === 204) return null;
  return response.json().catch(() => {
    throw new Error("The expense service returned an unreadable response. Refresh the project to check whether the change was saved.");
  });
};

export const getProjectExpenses = (projectId) =>
  expenseRequest(`/api/company/projects/${projectId}/expenses`);

export const getProjectExpenseTotal = (projectId) =>
  expenseRequest(`/api/company/projects/${projectId}/expenses/total`);

export const createProjectExpense = (projectId, expenseData) =>
  expenseRequest(`/api/company/projects/${projectId}/expenses`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(expenseData),
  });

export const updateProjectExpense = (expenseId, expenseData) =>
  expenseRequest(`/api/company/expenses/${expenseId}`, {
    method: "PUT",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(expenseData),
  });

export const deleteProjectExpense = (expenseId) =>
  expenseRequest(`/api/company/expenses/${expenseId}`, { method: "DELETE" });

// Company bookings are linked to a project.
// Booking status mapping shown in the project: NEW-REQUEST -> PENDING, IN-PROGRESS -> APPROVED
export const createCompanyBooking = async (bookingData) => {
  const response = await fetch("/api/booking/create", {
    method: "POST",
    credentials: "include",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(bookingData),
  });

  if (!response.ok) {
    const message = await response.text();
    if (response.status === 401) throw new Error("Your session has expired. Please log in again.");
    if (response.status === 403) throw new Error("You are not authorized to create this booking.");
    if (response.status === 404) throw new Error(message || "Project or worker not found.");
    if (response.status === 409) throw new Error(message || "Booking conflict.");
    throw new Error(message || `Failed to create booking: ${response.status}`);
  }

  // endpoint returns a text message on success
  const text = await response.text();
  return text;
};

export const cancelCompanyBooking = async (bookingId, reason) => {
  const response = await fetch(`/api/booking/company/${bookingId}/cancel`, {
    method: "PATCH",
    credentials: "include",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ reason }),
  });

  if (!response.ok) {
    throw new Error(await getApiErrorMessage(response, "Unable to cancel this booking."));
  }
};

export const canBookProject = (project) => !project.archivedAt && project.status !== "COMPLETED";

export const getCompanyBookings = async () => {
  const response = await fetch("/api/booking/get/company", {
    method: "GET",
    credentials: "include",
  });

  if (!response.ok) {
    const message = await response.text();
    throw new Error(message || `Failed to fetch company bookings: ${response.status}`);
  }

  return response.json();
};

const bookedWorkerStatuses = new Set(["NEW-REQUEST", "PENDING", "ACCEPTED", "IN-PROGRESS", "COMPLETED"]);

export const getBookedWorkersByProject = async () => {
  const bookings = await getCompanyBookings();
  if (!Array.isArray(bookings)) throw new Error("Unexpected bookings response.");

  const workersByProject = new Map();
  for (const { projectId, workerId, worker, status } of bookings) {
    if (projectId == null || workerId == null || !bookedWorkerStatuses.has(status)) continue;

    const projectKey = String(projectId);
    if (!workersByProject.has(projectKey)) workersByProject.set(projectKey, new Map());

    const projectWorkers = workersByProject.get(projectKey);
    const workerKey = String(workerId);
    if (!projectWorkers.has(workerKey) || worker) {
      projectWorkers.set(workerKey, { ...worker, id: workerId });
    }
  }
  return workersByProject;
};

// Analytics
export const getCompanyAnalytics = async (startDate, endDate) => {
  const params = new URLSearchParams({ startDate, endDate });
  const response = await fetch(`/api/company/analytics?${params}`, {
    method: "GET",
    credentials: "include",
  });

  if (!response.ok) {
    if (response.status === 401) {
      throw new Error("Your session has expired. Please log in again.");
    }

    if (response.status === 403) {
      throw new Error("You are not authorized to access analytics.");
    }

    const message = await response.text();
    throw new Error(message || `Failed to fetch analytics: ${response.status}`);
  }

  return response.json();
};
