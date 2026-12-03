import { useEffect, useState } from "react";

export default function useCustomerLocation() {
    const geolocation = globalThis.navigator?.geolocation;
    const [userLocation, setUserLocation] = useState(null);
    const [locationStatus, setLocationStatus] = useState("loading");
    const [attempt, setAttempt] = useState(0);

    useEffect(() => {
        if (!geolocation) return;

        let watching = true;
        const stopWatching = () => {
            if (watching) {
                watching = false;
                geolocation.clearWatch(watchId);
            }
        };

        const watchId = geolocation.watchPosition(
            ({ coords: { latitude, longitude, accuracy } }) => {
                if (!watching) return;
                setUserLocation({ latitude, longitude, accuracy });
                setLocationStatus(accuracy > 5000 ? "low-accuracy" : "success");
            },
            (error) => {
                if (!watching) return;
                stopWatching();

                if (error.code === error.PERMISSION_DENIED) {
                    setLocationStatus("denied");
                } else if (error.code === error.POSITION_UNAVAILABLE) {
                    setLocationStatus("unavailable");
                } else {
                    setLocationStatus("error");
                }
            },
            { enableHighAccuracy: true, timeout: 20000, maximumAge: 0 }
        );

        return stopWatching;
    }, [attempt, geolocation]);

    function retryLocation() {
        setLocationStatus("loading");
        setAttempt((previous) => previous + 1);
    }

    return {
        userLocation,
        locationStatus: geolocation ? locationStatus : "unsupported",
        retryLocation,
    };
}
