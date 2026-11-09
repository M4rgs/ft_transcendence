
import { useState, useEffect } from "react";

export function meApi () {
    const [profile, setProfile] = useState({firstname: "", lastname: "", phone: "", primarySkills: "", location: "", experience: 0, completedJobs: 0, rating: 0, minimumRate: 0,  maximumRate: 0, emergencyPrice:0, verified:false});
    
    useEffect(() => {
    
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
                setProfile({
                    firstname: data.firstName,
                    lastname: data.lastName,
                    phone: data.phone,
                    profession: data.profession,
                    primarySkills: data.primarySkills,
                    location: data.location,
                    experience: data.experience,
                    completedJobs: data.completedJobs,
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
            });
    }, []);

    return [profile, setProfile];

}
