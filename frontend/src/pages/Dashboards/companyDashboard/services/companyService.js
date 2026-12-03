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

    throw new Error(`Failed to fetch project: ${response.status}`);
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

    const errorText = await response.text();
    throw new Error(errorText || `Failed to update project: ${response.status}`);
  }

  return response.json();
};

export const deleteProject = async (projectId) => {
  const response = await fetch(`/api/company/projects/${projectId}`, {
    method: "DELETE",
    credentials: "include",
  });

  if (!response.ok) {
    if (response.status === 401) {
      throw new Error("Your session has expired. Please log in again.");
    }

    if (response.status === 403) {
      throw new Error("You are not authorized to delete this project.");
    }

    if (response.status === 404) {
      throw new Error("Project not found.");
    }

    const errorText = await response.text();
    throw new Error(errorText || `Failed to delete project: ${response.status}`);
  }
};

export const assignWorkerToProject = async (projectId, workerId) => {
  const response = await fetch(`/api/company/projects/${projectId}/workers`, {
    method: "POST", credentials: "include",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ workerId }),
  });
  if (!response.ok) {
    const message = await response.text();
    if (response.status === 409) throw new Error("This worker is already assigned to this project.");
    if (response.status === 404) throw new Error("Project not found.");
    if (response.status === 422) throw new Error(message || "This worker is not eligible for assignment.");
    throw new Error(message || `Failed to assign worker: ${response.status}`);
  }
  return response.json();
};

export const getProjectWorkers = async (projectId) => {
  const response = await fetch(`/api/company/projects/${projectId}/workers`, {
    method: "GET", credentials: "include",
  });
  if (!response.ok) {
    const message = await response.text();
    throw new Error(message || `Failed to fetch project workers: ${response.status}`);
  }
  return response.json();
};

export const removeWorkerFromProject = async (projectId, workerId) => {
  const response = await fetch(`/api/company/projects/${projectId}/workers/${workerId}`, {
    method: "DELETE", credentials: "include",
  });
  if (!response.ok) {
    const message = await response.text();
    throw new Error(message || `Failed to remove worker: ${response.status}`);
  }
};


// Project expenses
const expenseRequest = async (url, options = {}) => {
  const response = await fetch(url, { credentials: "include", ...options });
  if (!response.ok) {
    const message = await response.text();
    throw new Error(message || `Expense request failed: ${response.status}`);
  }
  if (response.status === 204) return null;
  return response.json();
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

// Company booking: assign a worker to a project via the booking service.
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
    console.log("test test" + message);
    if (response.status === 401) throw new Error("Your session has expired. Please log in again.");
    if (response.status === 403) throw new Error("You are not authorized to create this booking.");
    if (response.status === 404) throw new Error("Worker not found.");
    if (response.status === 409) throw new Error(message || "Booking conflict.");
    throw new Error(message || `Failed to create booking: ${response.status}`);
  }

  // endpoint returns a text message on success
  const text = await response.text();
  return text;
};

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

// Analytics
export const getCompanyAnalytics = async () => {
  const response = await fetch("/api/company/analytics", {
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
