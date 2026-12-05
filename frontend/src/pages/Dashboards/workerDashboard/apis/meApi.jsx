
import { useState, useEffect } from "react";

export async function changePassword(oldPassword, newPassword) {
    const response = await fetch("/api/auth/changepass", {
        method: "POST",
        credentials: "include",
        headers: {
            "Content-Type": "application/json",
        },
        body: JSON.stringify({ oldPassword, newPassword }),
    });

    if (!response.ok) {
        const message = await response.text();
        throw new Error(message || `Failed to change password: ${response.status}`);
    }
}

export function meApi () {
    const [profile, setProfile] = useState(null);
    const [isLoading, setIsLoading] = useState(true);
    
    useEffect(() => {
        let isMounted = true;

        fetch("/api/worker/profile/me", {
            method: "GET",
            credentials: "include"
        })
            .then(response => {
                if (!response.ok) {
                    throw new Error("Failed to fetch profile");
                }
                return response.json();
            })
            .then(data => {
                if (!isMounted) 
                    return;

                setProfile({
                    firstname: data.firstName,
                    lastname: data.lastName,
                    phone: data.phone,
                    email: data.email,
                    profession: data.profession,
                    primarySkills: data.primarySkills,
                    location: data.location,
                    available: data.avaiable === true,
                    experience: data.experience,
                    completedJobs: data.completedJobs,
                    reliability: data.reliability,
                    rating: data.rating,
                    minimumRate: data.minimumRate,
                    maximumRate: data.maximumRate,
                    emergencyPrice: data.emergencyPrice,
                    verified: data.verified,
                    about: data.about,
                    avatar: data.avatar
                });
            })
            .catch(error => {
                console.error("Request failed:", error);
            })
            .finally(() => {
                if (isMounted) {
                    setIsLoading(false);
                }
            });

        return () => {
            isMounted = false;
        };
    }, []);

    return [profile, setProfile, isLoading];

}
