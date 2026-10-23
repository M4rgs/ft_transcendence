import { useState } from "react";
import { APIProvider, Map, AdvancedMarker, useMap } from "@vis.gl/react-google-maps";
import { PageHeader, WorkerMiniCard, Button } from "./DashboardPage";
import { Search, Filter, MapPin } from "lucide-react";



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

    const filtered = Array.isArray(workers) ? workers : [];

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
                subtitle="Discover trusted professionals around your selected Casablanca location."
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
                    <MapPin size={14} /> Maarif, Casablanca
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
                            onChange={(event) => setDistance(+event.target.value)}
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
                Workers near {cityName}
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