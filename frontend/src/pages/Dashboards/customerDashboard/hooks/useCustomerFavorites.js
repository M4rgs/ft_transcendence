import { useState, useEffect } from "react";
import customerService from "../services/customerService";

export function useCustomerFavorites(
  initialFavorites = { favorites: [], totalFavorites: 0 }
) {
  const [favoritesWorkers, setFavoritesWorkers] = useState(initialFavorites);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  useEffect(() => {
    let isMounted = true;

    customerService
      .getFavorites()
      .then((data) => {
        if (!isMounted || !data) return;
        if (Array.isArray(data)) {
          setFavoritesWorkers({
            favorites: data,
            totalFavorites: data.length,
          });
        } else if (data.favorites) {
          setFavoritesWorkers(data);
        }
        setError(null);
      })
      .catch((err) => {
        if (!isMounted) return;
        console.warn(
          "Backend favorites API not available, using fallback data:",
          err.message
        );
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
    favoritesWorkers,
    loading,
    error,
  };
}

export default useCustomerFavorites;
