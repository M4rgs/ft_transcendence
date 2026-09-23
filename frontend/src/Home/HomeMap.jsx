import { useState } from "react";
import Morocco from "@react-map/morocco";

const workers = [
    {
        id: "ahmed",
        name: "Ahmed",
        role: "Electrician",
        city: "Casablanca",
        icon: "⚡",
        tone: "green",
    },
    {
        id: "yassine",
        name: "Yassine",
        role: "Plumber",
        city: "Rabat",
        icon: "💧",
        tone: "mint",
    },
    {
        id: "hamza",
        name: "Hamza",
        role: "Construction",
        city: "Khouribga",
        icon: "🔨",
        tone: "green",
    },
    {
        id: "omar",
        name: "Omar",
        role: "Painter",
        city: "Marrakech",
        icon: "🖌",
        tone: "mint",
    },
    {
        id: "mehdi",
        name: "Mehdi",
        role: "Electrician",
        city: "Tangier",
        icon: "⚡",
        tone: "green",
    },
    {
        id: "said",
        name: "Said",
        role: "Carpenter",
        city: "Agadir",
        icon: "🔨",
        tone: "mint",
    },
];


const cityPosition = {
    Casablanca: {
        x: 58.9,
        y: 13,
    },

    Rabat: {
        x: 64,
        y: 10,
    },

    Khouribga: {
        x: 67,
        y: 18,
    },

    Tangier: {
        x: 70,
        y: -2,
    },

    Marrakech: {
        x: 58,
        y: 26,
    },

    Agadir: {
        x: 47,
        y: 36,
    },
};

function WorkerCard({ worker }) {
    return (
        <div className="worker-card">
            <div
                className={`worker-card__icon worker-card__icon--${worker.tone}`}
            >
                {worker.icon}
            </div>

            <div className="worker-card__info">
                <div className="worker-card__name">
                    {worker.name}
                </div>

                <div className="worker-card__role">
                    {worker.role}
                </div>

                <div className="worker-card__city">
                    {worker.city}
                </div>
            </div>

            <span className="worker-card__status" />
        </div>
    );
}

export default function MoroccoMap() {
    // Worker currently under the mouse
    const [hoveredWorker, setHoveredWorker] = useState(null);

    const [selectedWorker, setSelectedWorker] = useState(null);

    const visibleWorkerId =
        hoveredWorker || selectedWorker;

    const visibleWorker = workers.find(
        (worker) => worker.id === visibleWorkerId
    );

    const handleWorkerClick = (event, worker) => {
        
        event.stopPropagation();

        
        if (selectedWorker === worker.id) {
            setSelectedWorker(null);
            return;
        }

        
        setSelectedWorker(worker.id);
    };

    const handleMapClick = () => {
        
        setSelectedWorker(null);
    };

    return (
        <div
            className="morocco-map"
            onClick={handleMapClick}
        >
            {/* Background glow */}
            <div className="map-glow map-glow--one" />
            <div className="map-glow map-glow--two" />

            {/* Morocco */}
            <div className="morocco-map__shape">
                <Morocco
                    type="select-single"
                    size={600}
                    hoverColor="#8FD694"
                    onSelect={(region) => {
                        console.log(
                            "Selected region:",
                            region
                        );
                    }}
                />
            

            {/* Workers */}
            {workers.map((worker, index) => {
                const workerPosition =
                    cityPosition[worker.city];

                const isHovered =
                    hoveredWorker === worker.id;

                const isSelected =
                    selectedWorker === worker.id;

                const isActive =
                    isHovered || isSelected;

                return (
                    <button
                        key={worker.id}
                        type="button"
                        className={`
                            worker-marker
                            worker-marker--${worker.tone}
                            ${isActive ? "is-active" : ""}
                        `}
                        style={{
                            left: `${workerPosition.x}%`,
                            top: `${workerPosition.y}%`,
                            animationDelay: `${
                                0.6 + index * 0.12
                            }s`,
                        }}
                        onMouseEnter={() => {
                            setHoveredWorker(worker.id);
                        }}
                        onMouseLeave={() => {
                            setHoveredWorker(null);
                        }}
                        onFocus={() => {
                            setHoveredWorker(worker.id);
                        }}
                        onBlur={() => {
                            setHoveredWorker(null);
                        }}
                        onClick={(event) => {
                            handleWorkerClick(
                                event,
                                worker
                            );
                        }}
                        aria-label={`${worker.name}, ${worker.role}`}
                    >
                        {/* Glow */}
                        <span className="worker-marker__pulse" />

                        {/* Marker */}
                        <span className="worker-marker__body">
                            <span className="worker-marker__icon">
                                {worker.icon}
                            </span>
                        </span>

                        {/* Worker card */}
                        {isActive && (
                            <span className="worker-marker__tooltip">
                                <WorkerCard
                                    worker={worker}
                                />
                            </span>
                        )}
                    </button>
                );
            })}
            </div>
            {/* Header */}
            <div className="map-title">
                <span className="map-title__dot" />

                <div>
                    <span className="map-title__label">
                        WORKERS AROUND YOU
                    </span>

                    <strong>
                        Morocco
                    </strong>
                </div>
            </div>

            {/* Worker count */}
            <div className="map-counter">
                <span className="map-counter__dot" />

                <span>
                    2,483 workers available
                </span>
            </div>

            {/* Compass */}
            <div className="map-compass">
                <span>⌖</span>
            </div>

            {/* Legend */}
            <div className="map-legend">
                {workers.slice(0, 6).map((worker) => (
                    <button
                        key={worker.id}
                        type="button"
                        onClick={(event) => {
                            event.stopPropagation();

                            if (
                                selectedWorker ===
                                worker.id
                            ) {
                                setSelectedWorker(null);
                            } else {
                                setSelectedWorker(
                                    worker.id
                                );
                            }
                        }}
                        className={
                            selectedWorker === worker.id
                                ? "active"
                                : ""
                        }
                    >
                        <span
                            className={`
                                legend-dot
                                legend-dot--${worker.tone}
                            `}
                        />
                        <span>
                            {worker.role}
                        </span>
                    </button>
                ))}
            </div>
        </div>
    );
}