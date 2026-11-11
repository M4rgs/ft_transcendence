import { useState, useEffect } from "react";
import customerService from "../services/customerService";

export function useCustomerProfile(initialProfile = {}) {
  const [customerProfile, setCustomerProfile] = useState(initialProfile);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  useEffect(() => {
    let isMounted = true;

    customerService
      .getProfile()
      .then((data) => {
        if (!isMounted || !data) 
          return;
        setCustomerProfile(data);
        setError(null);
      })
      .catch((err) => {
        if (!isMounted) 
          return;
        console.warn("Backend customer profile API not available, using fallback data:", err.message );
        setError(err);
      })
      .finally(() => {
        if (isMounted) setLoading(false);
      });

    return () => {
      isMounted = false;
    };
  }, []);

  return {
    customerProfile,
    loading,
    error,
  };
}

export default useCustomerProfile;
