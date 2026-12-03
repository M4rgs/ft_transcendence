import { Map } from "lucide-react";

export default function LocationButton({ locationStatus, retryLocation, compact = false }) {
    return (
        <button
            type="button"
            onClick={retryLocation}
            disabled={["loading", "success", "low-accuracy", "unsupported"].includes(locationStatus)}
            className={`transition-all duration-300 disabled:cursor-default disabled:opacity-70 ${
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
