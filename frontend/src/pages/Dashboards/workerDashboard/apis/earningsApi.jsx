
import { useState, useEffect } from "react";

export function earningsApi(year) {

    const [earnings, setEarnings] = useState(null);
    
    useEffect(() => {
        const controller = new AbortController();

        fetch(`/api/worker/profile/earnings?year=${year}`, {
            method: "GET",
            credentials: "include",
            signal: controller.signal
        })
            .then(response => {
                if (!response.ok) {
                    throw new Error("Failed to fetch earnings");
                }
                return response.json();
            })
            .then(data => {
                setEarnings({ year, data });
            })
            .catch(error => {
                if (error.name !== "AbortError") {
                    console.error("Request failed:", error);
                }
            });

        return () => controller.abort();
    }, [year]);
    
    return earnings?.year === year ? earnings.data : null;

}