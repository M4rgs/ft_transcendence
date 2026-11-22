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
