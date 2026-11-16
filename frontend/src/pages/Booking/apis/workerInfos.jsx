import { useState, useEffect } from "react";

export function useWorkerInfos({ id }) {
    const [profile, setProfile] = useState(null);
    const [isLoading, setIsLoading] = useState(true);

    useEffect(() => {
        let isMounted = true;
        setIsLoading(true);

        fetch(`/api/worker/profile/fullinfos/${id}`, {
            method: "GET",
            credentials: "include"
        })
            .then(response => {
                if (!response.ok)
                    throw new Error("Failed to fetch profile");
                return response.json();
            })
            .then(data => {
                if (!isMounted)
                    return;

                setProfile({
                    id: data.id,
                    firstname: data.firstName,
                    lastname: data.lastName,
                    email: data.email,
                    phone: data.phone,
                    profession: data.profession,
                    primarySkills: data.primarySkills,
                    location: data.location,
                    avaiable: data.avaiable,
                    experience: data.experience,
                    completedJobs: data.completedJobs,
                    rating: data.rating,
                    minimumRate: data.minimumRate,
                    maximumRate: data.maximumRate,
                    emergencyPrice: data.emergencyPrice,
                    verified: data.verified,
                    about: data.about,
                    avatar: data.avatar,
                    latitude: data.latitude,
                    longitude: data.longitude,
                    availableSlots: data.availableSlots ?? [],
                });
            })
            .catch(error => console.error("Request failed:", error))
            .finally(() => {
                if (isMounted)
                    setIsLoading(false);
            });

        return () => {
            isMounted = false;
        };
    }, [id]);

    return [profile, setProfile, isLoading];
}