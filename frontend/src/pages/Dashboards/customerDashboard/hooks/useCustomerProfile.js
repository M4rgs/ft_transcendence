import { useState, useEffect, useCallback } from "react";
import customerService from "../services/customerService";

export function useCustomerProfile() {
  const [customerProfile, setCustomerProfile] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  const fetchProfile = useCallback(async () => {
    setLoading(true);
    try {
        const data = await customerService.getProfile();
        setCustomerProfile(data);
        setError(null);
      return data;
    } catch (err) {
        console.error("Failed to load customer profile from backend:", err);
        setError(err);
        return null;
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    fetchProfile();
  }, [fetchProfile]);

  return {
    customerProfile,
    loading,
    error,
    refetch: fetchProfile,
    setCustomerProfile,
  };
}

export default useCustomerProfile;
