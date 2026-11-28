
import { useState, useEffect } from "react";
import customerService from "../services/customerService";
import { workerService } from "../services/workerService";

export function useCustomerDashboard() {
  const [workers, setWorkers] = useState([]);
  const [bookings, setBookings] = useState([]);
  const [dashboardData, setDashboardData] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  useEffect(() => {
    
    let isMounted = true;

    const fetchDashboard = async () => {
      setLoading(true);
      setError(null);

      const [dashResult, workersResult] = await Promise.allSettled([
        customerService.getDashboardData(),
        workerService.getWorkersPage({
          page: 0,
          size: 3,
          status: "VERIFIED",
        }),
      ]);

      if (!isMounted) return;

      if (dashResult.status === "fulfilled") {
        const data = dashResult.value;

        setDashboardData(data || null);
        setBookings(
          Array.isArray(data?.recentBookings)
            ? data.recentBookings
            : []
        );
      } else {
        setDashboardData(null);
        setBookings([]);
        setError(dashResult.reason);
      }

      if (workersResult.status === "fulfilled") {
        setWorkers(workersResult.value?.workers || []);
      } else {
        setWorkers([]);

        if (dashResult.status === "fulfilled") {
          setError(workersResult.reason);
        }
      }

      setLoading(false);
    };

    fetchDashboard();

    return () => {
      isMounted = false;
    };
  }, []);

  return {
    workers,
    bookings,
    dashboardData,
    loading,
    error,
  };
}

export default useCustomerDashboard;
