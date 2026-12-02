import { useState, useEffect,useRef } from "react";
import { MapContainer, TileLayer, Marker, Popup, useMap } from "react-leaflet";
import L from "leaflet";
import MarkerClusterGroup from "react-leaflet-cluster";
import "react-leaflet-cluster/dist/assets/MarkerCluster.css";
import "react-leaflet-cluster/dist/assets/MarkerCluster.Default.css";
import "leaflet/dist/leaflet.css";
import PageHeader from "../../../../components/common/PageHeader";
import WorkerMiniCard from "../../../../components/common/WorkerMiniCard";
import Button from "../../../../components/common/Button";
import { Search, Filter, MapPin, ArrowLeft } from "lucide-react";


export function Field({ label, value, onChange, type, required, error }) {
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


const userLocationIcon = L.divIcon({

  className: "user-location-marker-container",
  html: `
    <div class="user-location-marker">
      <div class="user-location-pulse"></div>
      <div class="user-location-icon">
        <svg
          xmlns="http://www.w3.org/2000/svg"
          width="23"
          height="23"
          viewBox="0 0 24 24"
          fill="none"
          stroke="currentColor"
          stroke-width="2.5"
          stroke-linecap="round"
          stroke-linejoin="round"
        >
          <path d="M20 10c0 5-8 12-8 12S4 15 4 10a8 8 0 1 1 16 0Z"/>
          <circle cx="12" cy="10" r="2.5"/>
        </svg>
      </div>
    </div>
  `,

  iconSize: [46, 46],
  iconAnchor: [23, 23],
});


function LocateUser({ userLocation }) {

    const map = useMap();
    const popupRef = useRef(null);
    const timerRef = useRef(null);
    useEffect(() => {
        return () => clearTimeout(timerRef.current);
    }, []);

    if (!userLocation) return null;


    const lat = Number(userLocation.latitude);

    const lng = Number(userLocation.longitude);


    if (!Number.isFinite(lat) || !Number.isFinite(lng)) {

        return null;

    }


    const position = [lat, lng];


    const handleClick = () => {

        map.flyTo(position, 17, { duration: 1.2 });


        popupRef.current?.openOn(map);


        clearTimeout(timerRef.current);


        timerRef.current = setTimeout(() => {

        popupRef.current?.close();

        }, 5000);

    };


  return (

    <Marker

      position={position}

      icon={userLocationIcon}

      zIndexOffset={1000}

      eventHandlers={{ click: handleClick }}

    >

      <Popup

        autoClose={false}

        closeOnClick={false}

        ref={popupRef}

        className="moqaf-location-popup"

      >

        <div className="location-popup-content">

          <div className="location-popup-icon">

            <MapPin size={20} strokeWidth={2.5} />

          </div>


          <div className="location-popup-text">

            <h3>Your location</h3>

            <p>You're exploring nearby workers</p>

            <span className="location-popup-status">

              <span className="location-status-dot" />

              Location active

            </span>

          </div>

        </div>

      </Popup>

    </Marker>

  );

}


function escapeHtml(value) {

  return String(value ?? "").replace(/[&<>"']/g, (char) => ({
    "&": "&amp;",
    "<": "&lt;",
    ">": "&gt;",
    '"': "&quot;",
    "'": "&#39;",
  })[char]);

}


function createWorkerIcon(worker) {

  const profession = escapeHtml(worker.profession);

  const rating = escapeHtml(worker.rating ?? "N/A");


//   const photo =

//     typeof worker.avatar === "string" &&

//     /^https?:\/\//i.test(worker.avatar)

//       ? escapeHtml(worker.avatar)

//       : "";

    const photo = worker?.avatar ? escapeHtml(worker.avatar) : "";


  return L.divIcon({

    className: "worker-marker-icon",

    html: `

      <div class="worker-map-label">

        ${

          photo

            ? `<img src="${photo}" alt="" class="worker-map-photo" />`

            : `<div class="worker-map-photo worker-map-placeholder">👷</div>`

        }

        <div class="worker-map-info">

          <div class="worker-map-profession">${profession}</div>

          <div class="worker-map-rating yellow">★ ${rating}</div>

        </div>

      </div>

    `,

    iconSize: [150, 46],

    iconAnchor: [75, 23],

  });

}


function hasMatchingSlot(worker, requestedStart, requestedEnd) {


    if (!requestedStart || !requestedEnd) {

        return false;

    }


    const bookingStart = new Date(requestedStart).getTime();

    const bookingEnd = new Date(requestedEnd).getTime();


    if (

        !Number.isFinite(bookingStart) ||

        !Number.isFinite(bookingEnd) ||

        bookingEnd <= bookingStart

    ) {

        return false;

    }


    return worker.availableSlots?.some((slot) => {

        const slotStart = new Date(slot.start).getTime();

        const slotEnd = new Date(slot.end).getTime();


        return (

            Number.isFinite(slotStart) &&

            Number.isFinite(slotEnd) &&

            slotEnd > slotStart &&

            bookingStart >= slotStart &&

            bookingEnd <= slotEnd

        );

    }) ?? false;

}


export default function MapPage({
  onOpenWorker,
  workers,
  userLocation,
  cityName,
  onLoadMore,
  hasMore,
  loadingMore,
}) {

    const [filtersOpen, setFiltersOpen] = useState(false);

    const [profession, setProfession] = useState("All professions");

    const [distance, setDistance] = useState(0);

    const [rating, setRating] = useState(0);

    const [reliability, setReliability] = useState(0);

    const [verified, setVerified] = useState(false);

    const [available, setAvailable] = useState(false);

    const [searchQuery, setSearchQuery] = useState("");

    const [minPrice, setMinPrice] = useState("");

    const [maxPrice, setMaxPrice] = useState("");

    const [serviceStart, setServiceStart] = useState("");

    const [serviceEnd, setServiceEnd] = useState("");

    const [Experience, setExperience] = useState(false);


    const hasValidUserLocation =
        userLocation &&
        userLocation.latitude !== null &&
        userLocation.latitude !== undefined &&
        userLocation.longitude !== null &&
        userLocation.longitude !== undefined &&
        userLocation.latitude !== "" &&
        userLocation.longitude !== "" &&
        Number.isFinite(Number(userLocation.latitude)) &&
        Number.isFinite(Number(userLocation.longitude));

    const filtered = (Array.isArray(workers) ? workers : []).filter((worker) => {
        // The map is a verified-worker marketplace by default.
        if (verified && worker.isVerified !== true) return false;

        const query = searchQuery.trim().toLowerCase();
        const workerName = String(worker.name ?? "").toLowerCase();
        const workerProfession = String(worker.profession ?? "").toLowerCase();

        if (query && !workerName.includes(query) && !workerProfession.includes(query)) {
            return false;
        }

        if (
            profession !== "All professions" &&
            workerProfession !== profession.toLowerCase()
        ) {
            return false;
        }

        // Only apply distance when the customer selected it and has a usable location.
        if (distance > 0 && hasValidUserLocation) {
            const workerHasCoordinates =
                worker.latitude !== null &&
                worker.latitude !== undefined &&
                worker.longitude !== null &&
                worker.longitude !== undefined &&
                worker.latitude !== "" &&
                worker.longitude !== "" &&
                Number.isFinite(Number(worker.latitude)) &&
                Number.isFinite(Number(worker.longitude));

            if (!workerHasCoordinates) return false;

            const workerDistance = getDistanceKm(
                Number(userLocation.latitude),
                Number(userLocation.longitude),
                Number(worker.latitude),
                Number(worker.longitude)
            );

            if (workerDistance > distance) return false;
        }

        // Missing optional data is tolerated until the customer activates that filter.
        if (rating > 0) {
            const workerRating = Number(worker.rating);
            if (!Number.isFinite(workerRating) || workerRating < rating) return false;
        }

        if (reliability > 0) {
            const workerReliability = Number(worker.reliability);
            if (
                !Number.isFinite(workerReliability) ||
                workerReliability < reliability
            ) return false;
        }

        if (minPrice !== "" || maxPrice !== "") {
            const workerMinPrice = Number(worker.Minimumprice);
            const workerMaxPrice = Number(worker.Maximumprice);
            const hasValidPrice =
                worker.Minimumprice !== null &&
                worker.Minimumprice !== undefined &&
                worker.Minimumprice !== "" &&
                worker.Maximumprice !== null &&
                worker.Maximumprice !== undefined &&
                worker.Maximumprice !== "" &&
                Number.isFinite(workerMinPrice) &&
                Number.isFinite(workerMaxPrice);

            if (!hasValidPrice) return false;

            const customerMinPrice = minPrice === "" ? 0 : Number(minPrice);
            const customerMaxPrice = maxPrice === "" ? Infinity : Number(maxPrice);

            // Keep workers whose price range overlaps the customer's budget.
            if (
                workerMaxPrice < customerMinPrice ||
                workerMinPrice > customerMaxPrice
            ) return false;
        }

        if (available && worker.available !== true) return false;

        if (Experience) {
            const years = Number(worker.experience);
            if (!Number.isFinite(years) || years < 3) return false;
        }

        if (serviceStart && serviceEnd) {
            if (!hasMatchingSlot(worker, serviceStart, serviceEnd)) return false;
        }

        return true;
    });

    // Workers without coordinates can remain in the list, but cannot be pinned
    // accurately on a geographic map. Do not fabricate their positions.
    const workersWithCoordinates = filtered.filter((worker) =>
        worker.latitude !== null &&
        worker.latitude !== undefined &&
        worker.latitude !== "" &&
        worker.longitude !== null &&
        worker.longitude !== undefined &&
        worker.longitude !== "" &&
        Number.isFinite(Number(worker.latitude)) &&
        Number.isFinite(Number(worker.longitude))
    );


    // Geographic center of Morocco; independent of the customer's location.
    const mapCenter = [31.7917, -7.0926];

    const getPosition = (worker) => [
        Number(worker.latitude),
        Number(worker.longitude),
    ];


  return (

    <div className="space-y-5">

            <PageHeader 

                title="Find workers" 

                subtitle="Discover verified professionals across Morocco and narrow the results with filters."

            />

            <div className="flex flex-wrap gap-2">

                <div className="relative min-w-64 flex-1">

                    <Search

                        size={15}

                        className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400"

                    />


                    <input

                        type="text"

                        value={searchQuery}

                        onChange={(e) => setSearchQuery(e.target.value)}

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

                    <MapPin size={14} /> All Morocco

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

                                {/* fetch from database */}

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

                            Distance · {distance === 0 ? "Any distance" : `${distance} km`}

                        <input

                            type="range"

                            min="0"

                            max="20"

                            value={distance}

                            onChange={(e) => setDistance(+e.target.value)}

                            disabled={!hasValidUserLocation}

                            className="mt-4 w-full accent-teal-700 disabled:opacity-40"

                        />

                        </label>


                        <label className="text-xs font-semibold text-slate-600">

                            Minimum rating · {rating === 0 ? "Any rating" : rating.toFixed(1)}

                        <input

                            type="range"

                            min="0"

                            max="5"

                            step=".5"

                            value={rating}

                            onChange={(event) => setRating(+event.target.value)}

                            className="mt-4 w-full accent-teal-700"

                        />

                        </label>


                        <label className="text-xs font-semibold text-slate-600">

                            Minimum reliability · {reliability === 0 ? "Any" : `${reliability}%`}

                        <input

                            type="range"

                            min="0"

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

                                    setDistance(0);

                                    setRating(0);

                                    setReliability(0);

                                    setVerified(true);

                                    setAvailable(false);

                                    setExperience(false);

                                    setServiceStart("");

                                    setServiceEnd("");

                                    setMinPrice("");

                                    setMaxPrice("");

                                    setSearchQuery("");

                                }}

                            >

                                Clear All

                            </Button>

                        </div>

                    </div>

                </div>

            )}


        <div className="grid h-[950px] min-h-0 overflow-hidden rounded-2xl border border-slate-100 bg-white xl:grid-cols-[1fr_360px]">


            <div className="relative h-full min-h-0 overflow-hidden">

                <MapContainer

                    center={mapCenter}

                    zoom={6}

                    scrollWheelZoom={true}

                    className="h-full w-full"

                    style={{ width: "100%", height: "100%", minHeight: "430px" }}

                >

                        <TileLayer

                            attribution='© <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> contributors'

                            url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png"

                        />


                        {userLocation && (

                            <LocateUser userLocation={userLocation} />

                        )}


                        <MarkerClusterGroup

                            chunkedLoading

                            showCoverageOnHover={false}

                            spiderfyOnMaxZoom

                            maxClusterRadius={50}

                            iconCreateFunction={(cluster) => {

                                const count = cluster.getChildCount();


                                return L.divIcon({

                                html: `

                                    <div class="moqaf-cluster">

                                        <span>${count}</span>

                                    </div>

                                `,

                                className: "moqaf-cluster-wrapper",

                                iconSize: L.point(48, 48, true),

                                });

                            }}

                        >

                            {workersWithCoordinates.map((worker) => (

                                <Marker

                                    key={worker.id}

                                    position={getPosition(worker)}

                                    icon={createWorkerIcon(worker)}

                                    title={worker.profession}

                                    eventHandlers={{ 

                                        click: () => onOpenWorker(worker)

                                    }}

                                >

                                    <Popup className="moqaf-worker-popup">

                                        <div className="worker-popup-card">

                                            <div className="worker-popup-header">

                                            <div className="worker-popup-avatar">

                                                {worker.name?.charAt(0)?.toUpperCase() ?? "W"}

                                            </div>


                                            <div className="worker-popup-info">

                                                <h3>{worker.name}</h3>

                                                <p>{worker.profession}</p>

                                            </div>

                                            </div>


                                            <div className="worker-popup-rating">

                                                <span className="worker-popup-star">★</span>

                                                <strong>{worker.rating ?? "N/A"}</strong>

                                                <span className="worker-popup-rating-label">Worker rating</span>

                                            </div>


                                            <button

                                                type="button"

                                                className="worker-popup-button"

                                                onClick={(event) => {

                                                    event.stopPropagation();

                                                    onOpenWorker(worker);

                                                }}

                                            >

                                                View Profile

                                                <span aria-hidden="true"><ArrowLeft size={16} /></span>

                                            </button>

                                        </div>

                                    </Popup>

                                </Marker>

                            ))}

                        </MarkerClusterGroup>

                    </MapContainer>


                <div className="absolute bottom-4 left-4 z-10 rounded-xl bg-white/95 px-3 py-2 text-xs font-bold text-teal-700 shadow">

                    {filtered.length} matching workers

                </div>

            </div>


            <div className="flex h-full min-h-0 flex-col overflow-hidden border-l border-slate-100">

                <div className="shrink-0 border-b border-slate-100 bg-white p-3">

                    <div className="px-1 text-sm font-bold">

                        Verified workers across Morocco

                    </div>

                </div>

                <div className="min-h-0 flex-1 overflow-y-auto overscroll-contain p-3">

                    {filtered.length > 0 ? (

                        <div className="space-y-3">

                            {filtered.map((worker) => (

                                <WorkerMiniCard

                                    key={worker.id}

                                    worker={worker}

                                    onOpen={() => onOpenWorker(worker)}

                                />

                            ))}

                        </div>

                    ) : (

                        <div className="flex h-full flex-col items-center justify-center p-6 text-center">

                            <div className="mb-2 text-2xl">👷</div>

                            <div className="text-sm font-semibold text-slate-700">

                                {(!workers || workers.length === 0)

                                    ? "No workers available right now"

                                    : "No workers match these filters"}

                            </div>

                            <div className="mt-1 text-xs text-slate-400">

                                {(!workers || workers.length === 0)

                                    ? "Please try again later."

                                    : "Try adjusting your filters or search criteria."}

                            </div>

                        </div>

                    )}


                    {hasMore && (

                        <div className="pt-4 pb-2 text-center">

                            <button

                                type="button"

                                onClick={onLoadMore}

                                disabled={loadingMore}

                                className="w-full rounded-xl border border-teal-200 bg-teal-50 px-4 py-2.5 text-xs font-semibold text-teal-700 transition hover:bg-teal-100 disabled:opacity-50"

                            >

                                {loadingMore ? "Loading more workers..." : "Load more workers"}

                            </button>

                        </div>

                    )}

                </div>

            </div>

        </div>

    </div>

    );


}