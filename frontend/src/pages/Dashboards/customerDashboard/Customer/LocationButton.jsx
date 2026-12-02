
import { useState, useEffect, useRef } from "react";
import { Map } from "lucide-react";

export default function LocationButton({ onUserLocation, onCityName, compact = false }) {
    const [locationStatus, setLocationStatus] = useState("idle");
    
    const watchIdRef = useRef(null);



    const getCityName = async (latitude, longitude) => {
        try {
            const response = await fetch(
            `https://nominatim.openstreetmap.org/reverse?format=jsonv2&lat=${latitude}&lon=${longitude}&zoom=10&addressdetails=1`
            );

            if (!response.ok) {
            throw new Error(`HTTP error: ${response.status}`);
            }

            const data = await response.json();
            const address = data.address || {};

            // const city =
            // address.city ||
            // address.town ||
            // address.village ||
            // address.municipality ||
            // address.county ||
            // address.state;

            onCityName(address || " ");
        } catch (error) {
            console.error("Reverse geocoding failed:", error);
            onCityName("your location");
        }
    };

    
    const getUserLocation = () => {

        if (!navigator.geolocation) {
            setLocationStatus("unsupported");
            return;
        }

        // Avoid starting multiple watchers.
        if (watchIdRef.current !== null) return;

        setLocationStatus("loading");

        watchIdRef.current = navigator.geolocation.watchPosition(
            (position) => {
                const { latitude, longitude, accuracy } = position.coords;

                console.log("Latitude:", latitude);
                console.log("Longitude:", longitude);
                console.log("Accuracy:", accuracy, "meters");

                const location = {
                    latitude,
                    longitude,
                    accuracy,
                };

                // Always share the latest coordinates.
                onUserLocation(location);
                getCityName(latitude, longitude);
                setLocationStatus(
                    accuracy > 5000 ? "low-accuracy" : "success"
                );
            },
            (error) => {
                console.error("Geolocation error:", error.message);

                if (error.code === error.PERMISSION_DENIED) {
                    setLocationStatus("denied");
                } else if (error.code === error.POSITION_UNAVAILABLE) {
                    setLocationStatus("unavailable");
                } else {
                    setLocationStatus("error");
                }

                // Stop watching after an error.
                if (watchIdRef.current !== null) {
                    navigator.geolocation.clearWatch(watchIdRef.current);
                    watchIdRef.current = null;
                }
            },
            {
                enableHighAccuracy: true,
                timeout: 20000,
                maximumAge: 0,
            }
        );
    };

    // Automatically request location when the component first mounts.
    useEffect(() => {
        getUserLocation();

        return () => {
            if (watchIdRef.current !== null) {
                navigator.geolocation.clearWatch(watchIdRef.current);
                watchIdRef.current = null;
            }
        };
    }, []);

    return (
        <button
            type="button"
            onClick={getUserLocation}
            disabled={locationStatus === "loading"}
            className={`transition-all duration-300 disabled:opacity-70 ${
            compact
                ? "flex w-full min-w-0 items-center justify-center gap-2 rounded-lg border border-teal-200 bg-teal-50 px-3 py-2.5 hover:bg-teal-100"
                : `mx-3 my-3 w-[calc(100%-1.5rem)] rounded-xl border border-teal-200 bg-teal-50 p-3 text-left shadow-sm hover:border-teal-400 hover:bg-teal-100 ${
                    locationStatus === "idle" ? "location-pulse" : ""
                }`
            }`}
        >
            <div className="flex items-center gap-2 text-xs font-bold text-slate-700">
                <Map size={14} className="text-teal-700" />

                {locationStatus === "loading"
                    ? "Finding your location..."
                    : locationStatus === "success"
                    ? "Your current location"
                    : locationStatus === "low-accuracy"
                    ? "Location detected (low accuracy)"
                    : "No location shared"}
            </div>

            <p className="mt-1 text-[10px] text-slate-400">
                {locationStatus === "idle" &&
                    "Tap to share your location"}
                {locationStatus === "loading" &&
                    "Please allow location access"}
                {locationStatus === "success" &&
                    "Your location is updating automatically"}
                {locationStatus === "low-accuracy" &&
                    "Location is approximate; trying to improve it"}
                {locationStatus === "denied" &&
                    "Location blocked. Enable it in browser settings."}
                {locationStatus === "error" &&
                    "Couldn't get your location. Tap to try again."}
                {locationStatus === "unavailable" &&
                    "Location unavailable. Check your device settings."}
                {locationStatus === "unsupported" &&
                    "Your browser doesn't support geolocation."}
            </p>
        </button>
    );
}
