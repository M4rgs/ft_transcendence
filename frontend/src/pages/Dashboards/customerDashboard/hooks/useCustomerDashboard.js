import { useState, useEffect } from "react";
import customerService from "../services/customerService";

export function useCustomerDashboard(
  initialWorkers = [],
  initialBookings = [],
  initialDemoBookings = []
) {
  const [workers, setWorkers] = useState(initialWorkers);
  const [bookings, setBookings] = useState(initialBookings);
  const [demoBookings, setDemoBookings] = useState(initialDemoBookings);
  const [dashboardData, setDashboardData] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  useEffect(() => {
    let isMounted = true;

    customerService
      .getDashboardData()
      .then((data) => {
        if (!isMounted || !data) 
          return;
        setDashboardData(data);
        if (data.workers) 
          setWorkers(data.workers);
        if (data.bookings) 
          setBookings(data.bookings);
        if (data.demoBookings) 
          setDemoBookings(data.demoBookings);
        setError(null);
      })
      .catch((err) => {
        if (!isMounted) return;
        console.warn(
          "Backend dashboard API not available, using fallback data:",
          err.message
        );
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
    workers,
    bookings,
    demoBookings,
    dashboardData,
    loading,
    error,
  };
}

export default useCustomerDashboard;
