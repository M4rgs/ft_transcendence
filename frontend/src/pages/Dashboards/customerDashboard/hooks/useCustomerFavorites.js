import { useState, useEffect } from "react";
import customerService from "../services/customerService";

export function useCustomerFavorites() {
  const [favoritesWorkers, setFavoritesWorkers] = useState({
    favorites: [],
    totalFavorites: 0,
  });

  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  useEffect(() => {
    let isMounted = true;

    customerService
      .getFavorites()
      .then((data) => {
        if (!isMounted || !data) return;

        setFavoritesWorkers({
          favorites: data.favorites || [],
          totalFavorites: data.totalFavorites || 0,
        });

        setError(null);
      })
      .catch((err) => {
        if (!isMounted) return;

        // console.error("Failed to load favorites:", err);
        setError(err);

        setFavoritesWorkers({
          favorites: [],
          totalFavorites: 0,
        });
      })
      .finally(() => {
        if (isMounted) 
          setLoading(false);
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