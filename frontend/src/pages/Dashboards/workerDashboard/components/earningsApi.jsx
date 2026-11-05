
import { useState, useEffect } from "react";

export function earningsApi() {

    const [dataEarning, setDataEarning] = useState(null);
    
    useEffect(() => {
        fetch("/api/worker/profile/earnings?year=2026", {
            method: "GET",
            credentials: "include"
        })
            .then(response => {
                if (!response.ok) {
                    throw new Error("Failed to fetch earnings");
                }
                return response.json();
            })
            .then(data => {
                setDataEarning(data);
            })
            .catch(error => {
                console.error("Request failed:", error);
            });
    }, []);
    
    return dataEarning;

}