import { useEffect, useMemo, useState } from "react";
import { latLng } from "leaflet";
import customerService from "../services/customerService";
import { workerService } from "../services/workerService";

function normalizeCity(city) {
  return (city ?? "").normalize("NFD").replace(/\p{M}/gu, "").trim().toLowerCase();
}

// Geocoded Moroccan city names can include Latin, Tifinagh, and Arabic labels.
const cityScriptBoundary = /(?<=\p{Script=Latin})\s+(?=[\p{Script=Tifinagh}\p{Script=Arabic}])|(?<=\p{Script=Tifinagh})\s+(?=[\p{Script=Latin}\p{Script=Arabic}])|(?<=\p{Script=Arabic})\s+(?=[\p{Script=Latin}\p{Script=Tifinagh}])/u;

function getCityNames(location) {
  return normalizeCity(location)
    .split(",")
    .flatMap((part) => part.trim().split(cityScriptBoundary))
    .filter(Boolean);
}

function hasCoordinates(point) {
  return Number.isFinite(point?.latitude) && Math.abs(point.latitude) <= 90
    && Number.isFinite(point?.longitude) && Math.abs(point.longitude) <= 180
    && (point.latitude !== 0 || point.longitude !== 0);
}

export function useCustomerDashboard(customerCity, userLocation, bookingUpdates) {
  const [recommendations, setRecommendations] = useState(null);
  const [dashboardData, setDashboardData] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const city = normalizeCity(customerCity);

  useEffect(() => {
    let active = true;
    customerService.getDashboardData()
      .then((data) => {
        if (active) {
          setDashboardData(data ?? null);
          setError(null);
        }
      })
      .catch((requestError) => {
        if (active) setError(requestError);
      })
      .finally(() => {
        if (active) setLoading(false);
      });

    return () => { active = false; };
  }, [bookingUpdates]);

  useEffect(() => {
    if (!city) return;

    const controller = new AbortController();
    const customerCityNames = new Set(getCityNames(city));

    async function fetchRecommendations() {
      const matchingWorkers = new Map();
      try {
        let page = 0;
        let hasMore;
        do {
          const result = await workerService.getWorkersPage({
            page, size: 100, status: "VERIFIED", signal: controller.signal,
          });
          if (controller.signal.aborted) return;

          for (const worker of result.workers) {
            if (worker.available && getCityNames(worker.location).some((name) => customerCityNames.has(name))) {
              matchingWorkers.set(worker.id, worker);
            }
          }

          page += 1;
          hasMore = result.hasMore;
        } while (hasMore);

        setRecommendations({ city, workers: [...matchingWorkers.values()], status: "ready" });
      } catch {
        if (!controller.signal.aborted) {
          setRecommendations({ city, workers: [], status: "error" });
        }
      }
    }

    fetchRecommendations();
    return () => controller.abort();
  }, [city]);

  const cityRecommendations = recommendations?.city === city ? recommendations : null;
  const workers = useMemo(() => {
    const matches = cityRecommendations?.workers ?? [];
    if (!hasCoordinates(userLocation) || userLocation.accuracy > 5000) return matches;

    const origin = latLng(userLocation.latitude, userLocation.longitude);
    return matches
      .map((worker) => ({
        worker,
        distance: hasCoordinates(worker) ? origin.distanceTo([worker.latitude, worker.longitude]) : Infinity,
      }))
      .sort((a, b) => a.distance - b.distance)
      .map(({ worker, distance }) => (
        Number.isFinite(distance) ? { ...worker, distance: Math.round(distance / 100) / 10 } : worker
      ));
  }, [cityRecommendations, userLocation]);

  return {
    workers,
    recommendationsStatus: city ? cityRecommendations?.status ?? "loading" : "no-city",
    bookings: dashboardData?.recentBookings ?? [],
    dashboardData,
    loading,
    error,
  };
}

export default useCustomerDashboard;
