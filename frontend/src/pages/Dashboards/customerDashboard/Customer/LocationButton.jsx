import { useState  } from "react";
import { useNavigate } from "react-router-dom";

import { Map } from "lucide-react"



export default function LocationButton(){
    
    const [userLocation, setUserLocation] = useState(null);
    const [locationStatus, setLocationStatus] = useState("idle");
    const [ cityName, setCityName ] = useState("");


    
    const getUserLocation = () => {
        
        if (!navigator.geolocation) {
            setLocationStatus("unsupported");
            return;
        }

        setLocationStatus("loading");

        navigator.geolocation.getCurrentPosition(
            
        (position) => {
            const location = {
                latitude: position.coords.latitude,
                longitude: position.coords.longitude,
            };

        setUserLocation(location);
        setLocationStatus("success");

        console.log("User location:", location.latitude , location.longitude);

        },
            (error) => {
            if (error.code === error.PERMISSION_DENIED) {
                setLocationStatus("denied");
            } else {
                setLocationStatus("error");
            }
            },
            {
                enableHighAccuracy: true,
                timeout: 10000,
                maximumAge: 0,
            }
        );
    };


    return (

        <button
            type="button"
            onClick={getUserLocation}
            disabled={locationStatus === "loading"}
            className={`mx-3 my-3 w-[calc(100%-1.5rem)] rounded-xl border border-teal-200 bg-teal-50 p-3 text-left shadow-sm transition-all duration-300 hover:border-teal-400 hover:bg-teal-100 ${locationStatus === "idle" ? "location-pulse" : ""} disabled:opacity-70`} 
        >
            <div className="flex items-center gap-2 text-xs font-bold text-slate-700">
                <Map size={14} className="text-teal-700" />

                {locationStatus === "loading"
                ? "Finding your location..."
                : locationStatus === "success"
                    ? "Your current location"
                    : "No location shared"}
            </div>

            <p className="mt-1 text-[10px] text-slate-400">
                {locationStatus === "idle" &&
                "Tap to share your location"}
                {locationStatus === "loading" &&
                "Please allow location access"}
                {locationStatus === "success" &&
                "Location detected successfully"}
                {locationStatus === "denied" &&
                "Location blocked. Enable it in browser settings."}
                {locationStatus === "error" &&
                "Couldn't get your location. Try again."}
                {locationStatus === "unsupported" &&
                "Your browser doesn't support geolocation."}
            </p>
        </button>

    );

}