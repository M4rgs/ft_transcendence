import { useState, useEffect } from "react";
import customerService from "../services/customerService";
import { workerService, normalizeWorker } from "../services/workerService";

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

    Promise.allSettled([
      customerService.getDashboardData(),
      workerService.getWorkersPage({ page: 0, size: 6, status: "VERIFIED" })
    ])
      .then(([dashResult, workersResult]) => {
        if (!isMounted) return;

        if (dashResult.status === "fulfilled" && dashResult.value) {
          const data = dashResult.value;
          setDashboardData(data);
          if (data.workers) {
            const raw = Array.isArray(data.workers)
              ? data.workers
              : (data.workers.content || []);
            setWorkers(raw.map(normalizeWorker).filter(Boolean));
          }
          if (data.bookings) setBookings(data.bookings);
          if (data.demoBookings) setDemoBookings(data.demoBookings);
        }

        if (
          workersResult.status === "fulfilled" &&
          workersResult.value?.workers?.length > 0
        ) {
          setWorkers(workersResult.value.workers);
        }
      })
      .catch((err) => {
        if (isMounted) {
          console.warn("Dashboard data error, fallback active:", err.message);
          setError(err);
        }
      })
      .finally(() => {
        if (isMounted) setLoading(false);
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
