import { useState, useEffect } from "react";

export function jobsApi() {

    const [jobsData, setJobsData] = useState(null);

    const year = new Date().getFullYear();

    useEffect(() => {
        fetch(`/api/worker/profile/jobs?year=${year}`, {
            method: "GET",
            credentials: "include"
        })
        .then(response => {
            if (!response.ok)
                throw new Error("Failed to fetch jobs");

            return response.json();
        })
        .then(data => setJobsData(data))
        .catch(err => console.error(err));
    }, [year]);

    return jobsData;

}