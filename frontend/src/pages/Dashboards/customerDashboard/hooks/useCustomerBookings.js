
import { useEffect, useState } from "react";
import bookingService from "../services/bookingService";

export function useCustomerBookings(
  initialWorker = [],
  initialDemoBookings = []
) {
  const [worker, setWorker] = useState(initialWorker);
  const [demoBookings, setDemoBookings] = useState(initialDemoBookings);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  useEffect(() => {

    let isMounted = true;

    const fetchBookings = async () => {

      try {
          const data = await bookingService.getMyBookings();

          if (!isMounted) 
            return;

          if (!Array.isArray(data)) {
            throw new Error("Invalid bookings response from server");
          }

          setDemoBookings(data);
          setError(null);
      } catch (err) {

          if (!isMounted) 
            return;

          console.error("Failed to fetch customer bookings:", err);
          setError(err);

      } finally {
        
        if (isMounted) {
          setLoading(false);
        }
      }
    };

      fetchBookings();

      return () => {
        isMounted = false;
      };
  }, []);

  return {
    worker,
    demoBookings,
    loading,
    error,
  };
}

export default useCustomerBookings;
