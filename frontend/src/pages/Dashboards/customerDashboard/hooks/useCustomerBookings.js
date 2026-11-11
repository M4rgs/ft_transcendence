import { useState, useEffect } from "react";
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

    bookingService
      .getMyBookings()
      .then((data) => {
        if (!isMounted || !data) 
          return;
        if (Array.isArray(data)) {
          setDemoBookings(data);
        } 
        else if (data.demoBookings || data.bookings) {
          setDemoBookings(data.demoBookings || data.bookings);
          if (data.worker) setWorker(data.worker);
        }
        setError(null);
      })
      .catch((err) => {
        if (!isMounted) 
          return;
        console.warn( "Backend bookings API not available, using fallback data:", err.message);
        setError(err);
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
    worker,
    demoBookings,
    loading,
    error,
  };
}

export default useCustomerBookings;
