import { useState } from "react";
import { APIProvider, Map, AdvancedMarker, useMap } from "@vis.gl/react-google-maps";
import { PageHeader, WorkerMiniCard, Button } from "./DashboardPage";
import { Search, Filter, MapPin, Flag,  } from "lucide-react";


function Field({
  label,
  value,
  onChange,
  type ,
  required,
  error,
}) {
  return (
    <label className="block text-xs font-semibold text-slate-600">
      {label} {required && <span className="text-red-500">*</span>}
      <input
        type={type}
        value={value}
        onChange={(event) => onChange?.(event.target.value)}
        className={`mt-1.5 w-full rounded-xl border bg-slate-50 px-3 py-2.5 text-sm font-normal text-slate-800 outline-none transition focus:bg-white focus:ring-2 focus:ring-teal-500/20 ${
          error ? "border-red-300" : "border-slate-200 focus:border-teal-400"
        }`}
      />
      {error && (
        <span className="mt-1 block text-[10px] text-red-500">{error}</span>
      )}
    </label>
  );
}


function getDistanceKm(lat1, lon1, lat2, lon2) {
  const toRadians = (degrees) => (degrees * Math.PI) / 180;
  const earthRadiusKm = 6371;

  const dLat = toRadians(lat2 - lat1);
  const dLon = toRadians(lon2 - lon1);

  const a =
    Math.sin(dLat / 2) ** 2 +
    Math.cos(toRadians(lat1)) *
      Math.cos(toRadians(lat2)) *
      Math.sin(dLon / 2) ** 2;

  return (
    2 *
    earthRadiusKm *
    Math.atan2(Math.sqrt(a), Math.sqrt(1 - a))
  );
}


function LocateUser({ userLocation }) {
    const map = useMap();

    const handleClick = () => {
        if (!map || !userLocation) return;

        map.panTo({
            lat: Number(userLocation.latitude),
            lng: Number(userLocation.longitude),
        });

        map.setZoom(21);
    };

    return (
        <AdvancedMarker
            position={{
                lat: Number(userLocation.latitude),
                lng: Number(userLocation.longitude),
            }}
            title="Click to locate yourself"
            clickable={true}
            zIndex={50}
            onClick={handleClick}
        >
            <div className="user-location-marker cursor-pointer">
                <div className="user-location-pulse" />
                <div className="user-location-icon">
                    <MapPin size={23} strokeWidth={2.5} />
                </div>
            </div>
        </AdvancedMarker>
    );
}


function hasMatchingSlot(worker, requestedStart, requestEnd) {

    if (!requestEnd || !requestedStart)
        return false;
    
    const bookingStart = new Date(requestedStart).getTime();
    const BookingEnd = new Date(requestEnd).getTime();


    if (!Number.isFinite(bookingStart) || 
        !Number.isFinite(BookingEnd) ||
        BookingEnd <= bookingStart
    ){
        return false;
    }

    return worker.availableSlots?.some((s) => {

        const slotStart = new Date(s.start).getTime();
        const slotEnd = new Date(s.end).getTime();

        return (
            Number.isFinite(slotStart) &&
            Number.isFinite(slotEnd) &&
            bookingStart >= slotStart &&
            BookingEnd <= slotEnd
        );
    }) ?? false;
}



export default function MapPage({onOpenWorker, workers, userLocation , cityName}){

    const [mapType, setMapType] = useState("satellite");
    const [filtersOpen, setFiltersOpen] = useState(false);
    const [profession, setProfession] = useState("All professions");
    const [distance, setDistance] = useState(10);
    const [rating, setRating] = useState(4);
    const [reliability, setReliability] = useState(85);
    const [verified, setVerified] = useState(true);
    const [available, setAvailable] = useState(false);
    const [MapZoom, setMapZoom] = useState(13);
    const [minPrice, setMinPrice] = useState("100");
    const [maxPrice, setMaxPrice] = useState("800");
    const [serviceStart, setServiceStart] = useState("");
    const [serviceEnd, setServiceEnd] = useState("");
    const [Experience, setExperience] = useState(false);



    const filtered = (Array.isArray(workers) ? workers : []).filter(
        (worker) => {

            if (profession != "All professions" && worker.profession?.toLowerCase() != profession?.toLowerCase())
                return false;

            const workerRating = Number(worker.rating ?? 0);

            if (workerRating < rating)
                return false;

            if (userLocation)
            {
                const hasCoordinates = 
                    worker.latitude != null &&
                    worker.longitude != null && 
                    worker.latitude != "" &&
                    worker.longitude != "" &&
                    Number.isFinite(Number(worker.latitude))&&
                    Number.isFinite(Number(worker.longitude));
                
                if (!hasCoordinates)
                    return false;

                const workerDistance = getDistanceKm(
                    Number(userLocation.latitude),
                    Number(userLocation.longitude),
                    Number(worker.latitude),
                    Number(worker.longitude)
                )

                if (workerDistance > distance){
                    return false;
                }

            }

            const price = Number(worker.price);

            if (!Number.isFinite(price) || price < Number(minPrice || 0) || price > (maxPrice === "" ? Infinity : Number(maxPrice))){
                return false;
            }


            if (available && worker.available !== true){
                return false;
            }

            if (Experience && Number(worker.experience ?? 0) < 3){
                return false;
            }

            if (verified && worker.isVerified !== true)
                return false;

            if (serviceStart && serviceEnd){
                if (!hasMatchingSlot(worker, serviceStart, serviceEnd))
                    return false;
            }

            return true;
        }
    );


    console.log( "filteer",  filtered);
    
    // const apiKey = "AIzaSyAhbdoFoWgd3LypwSoFavFkV-T1bHg-SsQ" //import.meta.env.GOOGLE_MAPS;
    const apiKey = "AIzaSyAgIaDFre0LqjOKMK2-6DG7OoNNdTB74os";
    // console.log(apiKey)

    if (!apiKey || !userLocation){
        return( 
            <div className="flex min-h-[430px] items-center justify-center p-6 text-sm text-red-600">
                The map cannot be displayed because no location was provided.
                Please enable or provide your location to view the map.
            </div>
        );
    }
    const defaultCenter = {
        lat: 31.8781073,
        lng: -6.8894012,
    }

    const mapCenter = userLocation 
        ? 
        {
            lat : Number(userLocation.latitude),
            lng : Number(userLocation.longitude),
        } :
        defaultCenter ;
    
        // console.log("2. mapCenter:", mapCenter);

    console.log( "testetst", cityName);

        // get the worker position 
    const getPosition = (worker) => ({
        lat:
        Number.isFinite(Number(worker.latitude)) &&
        worker.latitude !== undefined &&
        worker.latitude !== null ? Number(worker.latitude) : 33.55 + (1 - (worker.mapY ?? 50) / 100) * 0.05,

        lng:
        Number.isFinite(Number(worker.longitude)) &&
        worker.longitude !== undefined &&
        worker.longitude !== null ? Number(worker.longitude) : -7.62 + ((worker.mapX ?? 50) / 100) * 0.07,
    });


  return (
    
    <div className="space-y-5">
            <PageHeader 
                title="Find workers" 
                subtitle={ `Discover trusted professionals around your selected ${cityName?.city || ""} location.`}
            />
            <div className="flex flex-wrap gap-2">
                <div className="relative min-w-64 flex-1">
                    <Search
                        size={15}
                        className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400"
                    />
                    <input
                        className="w-full rounded-xl border border-slate-200 bg-white py-2.5 pl-9 pr-3 text-sm outline-none focus:border-teal-400"
                        placeholder="Search profession or worker"
                    />
                </div>
                <Button
                    onClick={() => setFiltersOpen(!filtersOpen)}
                    primary={filtersOpen}
                >
                    <Filter size={14} /> Filters
                </Button>
                <Button>
                    <MapPin size={14} /> {cityName?.county || " your location"} {" "} , {" "} {cityName?.city || "your location"}
                </Button>
            </div>
            {filtersOpen && (
                <div className="rounded-2xl border border-slate-100 bg-white p-5 shadow-sm">
                    <div className="grid gap-5 md:grid-cols-2 xl:grid-cols-4">
                        <label className="text-xs font-semibold text-slate-600">
                            Profession
                            <select
                                value={profession}
                                onChange={(event) => setProfession(event.target.value)}
                                className="mt-1.5 w-full rounded-xl border border-slate-200 bg-slate-50 p-2.5 font-normal"
                            >
                                {/* fetch from data base */ }
                                {[
                                "All professions",
                                "Electrician",
                                "Plumber",
                                "Painter",
                                "Mason",
                                "Carpenter",
                                "AC Technician",
                                "Welder",
                                "Construction Worker",
                                "Other",
                                ].map((item) => (
                                <option key={item}>{item}</option>
                                ))}
                            </select>
                        </label>

                        <label className="text-xs font-semibold text-slate-600">
                            Distance · {distance} km
                        <input
                            type="range"
                            min="1"
                            max="20"
                            value={distance}
                            onChange={(e) => setDistance(+e.target.value)}
                            className="mt-4 w-full accent-teal-700"
                        />
                        </label>

                        <label className="text-xs font-semibold text-slate-600">
                            Minimum rating · {rating.toFixed(1)}
                        <input
                            type="range"
                            min="1"
                            max="5"
                            step=".5"
                            value={rating}
                            onChange={(event) => setRating(+event.target.value)}
                            className="mt-4 w-full accent-teal-700"
                        />
                        </label>

                        <label className="text-xs font-semibold text-slate-600">
                        Minimum reliability · {reliability}%
                        <input
                            type="range"
                            min="50"
                            max="100"
                            step="5"
                            value={reliability}
                            onChange={(event) => setReliability(+event.target.value)}
                            className="mt-4 w-full accent-teal-700"
                        />
                        </label>
                    </div>
                    <div className="mt-5 grid gap-4 border-t border-slate-100 pt-5 md:grid-cols-3">
                        <Field label="Minimum price" type="number" value={minPrice} onChange={setMinPrice} />
                        <Field label="Maximum price" type="number" value={maxPrice} onChange={setMaxPrice} />
                        <label className="block text-xs font-semibold text-slate-600">
                            Service date & time start
                            <input
                                type="datetime-local"
                                value={serviceStart}
                                onChange={(event) => setServiceStart(event.target.value)}
                                className="mt-1.5 w-full rounded-xl border border-slate-200 bg-slate-50 px-3 py-2.5 text-sm font-normal text-slate-800 outline-none transition focus:border-teal-400 focus:bg-white focus:ring-2 focus:ring-teal-500/20"
                            />
                        </label>
                        <label className="block text-xs font-semibold text-slate-600">
                            Service date & time end
                            <input
                                type="datetime-local"
                                value={serviceEnd}
                                onChange={(event) => setServiceEnd(event.target.value)}
                                className="mt-1.5 w-full rounded-xl border border-slate-200 bg-slate-50 px-3 py-2.5 text-sm font-normal text-slate-800 outline-none transition focus:border-teal-400 focus:bg-white focus:ring-2 focus:ring-teal-500/20"
                            />
                        </label>
                    </div>

                    <div className="mt-4 flex flex-wrap items-center gap-5">
                        <label className="flex items-center gap-2 text-xs text-slate-600">
                            <input
                                type="checkbox"
                                checked={verified}
                                onChange={(event) => setVerified(event.target.checked)}
                                className="accent-teal-700"
                            />
                            Verified workers only
                        </label>
                        <label className="flex items-center gap-2 text-xs text-slate-600">
                            <input
                                type="checkbox"
                                checked={available}
                                onChange={(event) => setAvailable(event.target.checked)}
                                className="accent-teal-700"
                            />
                            Available now
                        </label>
                        <label className="flex items-center gap-2 text-xs text-slate-600">
                            <input 
                                checked={Experience}
                                onChange={(e) => setExperience(e.target.checked)}
                                type="checkbox"
                                className="accent-teal-700" 
                            />
                                At least 3 years experience
                        </label>
                        <div className="ml-auto flex gap-2">
                            <Button
                                onClick={() => {
                                setProfession("All professions");
                                setDistance(10);
                                setRating(4);
                                setReliability(85);
                                setVerified(true);
                                setAvailable(false);
                                setExperience(false)
                                setServiceStart("");
                                setMinPrice("100");
                                setMaxPrice("800");
                                }}
                            >
                                Clear All
                            </Button>
                        </div>
                    </div>
                </div>
            )}

        {/* Real Google Map in the middle */}
        <div className="grid min-h-[590px] overflow-hidden rounded-2xl border border-slate-100 bg-white xl:grid-cols-[1fr_360px]">

            <div className="relative min-h-[930px] overflow-hidden">
                <APIProvider apiKey={apiKey}>
                    <Map
                        className="h-full w-full"
                        defaultCenter={mapCenter}
                        defaultZoom={MapZoom}
                        onZoomChanged={(e) => setMapZoom(e.detail.zoom)}
                        mapId="DEMO_MAP_ID"
                        mapTypeId={mapType}
                        gestureHandling="greedy"
                        style={{ width: "100%", height: "100%", minHeight: "430px" }}
                    >
                        {userLocation && (
                            <LocateUser userLocation={userLocation} />
                        )}

                        {filtered.map((worker) => (
                        <AdvancedMarker
                            key={worker.id}
                            position={getPosition(worker)}
                            title={worker.profession}
                            onClick={() => onOpenWorker(worker)}
                        >
                            <button
                            type="button"
                            onClick={(event) => {
                                event.stopPropagation();
                                onOpenWorker(worker);
                            }}
                            className="rounded-xl border border-white bg-white px-2.5 py-2 shadow-lg transition hover:scale-105"
                            >
                            <div className="flex items-center gap-2">
                                <img
                                src={worker.photo}
                                alt=""
                                className="h-7 w-7 rounded-full object-cover"
                                />
                                <div className="text-left">
                                <div className="text-[10px] font-bold text-slate-800">
                                    {worker.profession}
                                </div>
                                <div className="text-[9px] text-slate-500">
                                    ★ {worker.rating}
                                </div>
                                </div>
                            </div>
                            </button>
                        </AdvancedMarker>
                        ))}
                    </Map>
                </APIProvider>

                {/* Map / Satellite switch */}
                <div className="absolute left-3 top-3 z-10 flex gap-1 rounded-xl bg-white p-1 shadow-md">
                    <button
                        type="button"
                        onClick={() => setMapType("roadmap")}
                        className={`rounded-lg px-3 py-2 text-xs font-semibold ${
                        mapType === "roadmap"
                            ? "bg-teal-700 text-white"
                            : "text-slate-600 hover:bg-slate-100"
                        }`}
                    >
                        Map
                    </button>

                    <button
                        type="button"
                        onClick={() => setMapType("satellite")}
                        className={`rounded-lg px-3 py-2 text-xs font-semibold ${
                        mapType === "satellite"
                            ? "bg-teal-700 text-white"
                            : "text-slate-600 hover:bg-slate-100"
                        }`}
                    >
                        Satellite
                    </button>
                </div>

                {/* Matching workers count */}
                <div className="absolute bottom-4 left-4 z-10 rounded-xl bg-white/95 px-3 py-2 text-xs font-bold text-teal-700 shadow">
                    {filtered.length} matching workers
                </div>
            </div>

            {/* Keep your existing worker sidebar */}
            <div className="overflow-y-auto border-l border-slate-100 p-3">
                <div className="mb-3 px-1 text-sm font-bold">
                Workers near {cityName.city}
                </div>

                <div className="space-y-3">
                    {filtered.map((worker) => (
                        <WorkerMiniCard
                        key={worker.id}
                        worker={worker}
                        onOpen={() => onOpenWorker(worker)}
                        />
                    ))}
                </div>

                {!filtered.length && (
                <div className="py-20 text-center text-sm text-slate-400">
                    No workers match these filters.
                </div>
                )}
            </div>
        </div>
    </div>
    );

}