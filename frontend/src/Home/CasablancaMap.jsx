import { useState } from "react";
import Icon from "./Icon";


function WorkerCard({ worker, compact = false }) {
  return (
    <article className={`worker-card ${compact ? "worker-card--compact" : ""}`}>
        <div className={`avatar avatar--${worker.tone}`}>
            {worker.initials}
            <span className="avatar-status" />
        </div>
        <div className="worker-card__body">
        <div className="worker-card__head">
            <div>
                <strong>{worker.name}</strong>
                <span>{worker.role}</span>
            </div>
            <span className={`mini-skill mini-skill--${worker.tone}`}>
                <Icon name={worker.icon} size={15} />
            </span>
        </div>
        <div className="worker-meta">
            <span><Icon name="star" size={13} /> {worker.rating}</span>
            <span><Icon name="shield" size={13} /> {worker.reliability}</span>
            <span><Icon name="location" size={13} /> {worker.distance}</span>
        </div>
        {!compact && <span className="availability"><i /> Available now</span>}
        </div>
    </article>
  );
}

const workers = [
  {
    id: "ahmed",
    name: "Ahmed El Amrani",
    role: "Electrician",
    rating: "4.8",
    reliability: "96%",
    distance: "1.2 km",
    icon: "electric",
    tone: "amber",
    initials: "AE",
    x: 34,
    y: 34,
  },
  {
    id: "yassine",
    name: "Yassine B.",
    role: "Plumber",
    rating: "4.9",
    reliability: "98%",
    distance: "2.4 km",
    icon: "plumber",
    tone: "blue",
    initials: "YB",
    x: 74,
    y: 48,
  },
  {
    id: "salma",
    name: "Salma Idrissi",
    role: "Painter",
    rating: "4.7",
    reliability: "94%",
    distance: "3.1 km",
    icon: "paint",
    tone: "violet",
    initials: "SI",
    x: 59,
    y: 70,
  },
  {
    id: "omar",
    name: "Omar Bennani",
    role: "Mason",
    rating: "4.9",
    reliability: "97%",
    distance: "1.8 km",
    icon: "hammer",
    tone: "coral",
    initials: "OB",
    x: 24,
    y: 76,
  },
];


export default function CasablancaMap({ large = false , compact = false }) {
    const [active, setActive] = useState("yassine");

  return (
  <div className={`map-canvas 
    ${large ? "map-canvas--large" : ""}
    ${compact ? "map-canvas--compact" : ""}`}>
    <div className="map-water">
        <span>Atlantic Ocean</span>
    </div>
    <svg className="map-roads" viewBox="0 0 800 520" preserveAspectRatio="none" aria-hidden="true">
      <g className="minor-roads">
        <path d="M40 170C180 110 260 210 420 125S690 70 790 110"/><path d="M0 300c150-70 220 40 360-10s260-120 450-60"/><path d="M50 430c150-150 260-20 380-100s210-10 350-130"/><path d="M180 80c-20 130 60 190 20 420M350 30c-40 120 80 190 20 490M550 15c-70 130 80 250 20 505M700 40c-60 110 40 240 10 450"/><path d="M80 245c170-40 240 120 430 20s230 15 280 80M20 380c150-60 310 100 470 20s200 20 310 0"/>
      </g>
      <g className="major-roads">
        <path d="M20 390C190 290 310 360 460 255S670 150 800 205"/><path d="M160 80c30 130 130 180 160 420"/><path d="M480 40c-20 150 90 240 65 460"/>
      </g>
      <g className="blocks">
        {Array.from({length: 24}).map((_, i) => <rect key={i} x={70 + (i % 6) * 112} y={150 + Math.floor(i / 6) * 82 + (i % 2) * 8} width={48 + (i % 3) * 12} height={24 + (i % 2) * 12} rx="3" />)}
      </g>
    </svg>
    <div className="district district--city">
        Casablanca
    </div>
    <div className="district district--anfa">
        Anfa
    </div>
    <div className="district district--maarif">
        Maârif
    </div>
    <div className="district district--bourgogne">
        Bourgogne
    </div>
    <div className="district district--hay">
        Hay Hassani
    </div>

    <div className="user-location" aria-label="Your location">
        <span /><i /><b>You</b>
    </div>
    {workers.map((worker, index) => 
        <button key={worker.id} className={`map-marker map-marker--${worker.tone} ${active === worker.id ? "is-active" : ""}`} style={{left: `${worker.x}%`, top: `${worker.y}%`, animationDelay: `${.65 + index * .16}s`}} 
            onMouseEnter={() => setActive(worker.id)} 
            onFocus={() => setActive(worker.id)} 
            onClick={() => setActive(worker.id)} 
            aria-label={`${worker.name}, ${worker.role}`}>
            <span>
                <Icon name={worker.icon} size={large ? 20 : 17} />
            </span>
        </button>
    )}
    {!large  && !compact && (<>
        <div className="floating-worker floating-worker--a">
            <WorkerCard worker={workers[0]} />
        </div>
        <div className="floating-worker floating-worker--b">
            <WorkerCard worker={workers[1]} />
            </div>
        </>
    )}

    {large  && !compact &&  
        (<div className="map-popup">
            <WorkerCard worker={workers.find(w => w.id === active) || workers[0]} />
        </div>
    )}

    {!compact && 
        <>
            <div className="map-compass">
                <Icon name="location" size={19} />
            </div>

            <div className="map-legend">
                {workers.map(w => 
                    <button key={w.id} onClick={() => setActive(w.id)} className={active === w.id ? "active" : ""}>
                        <span className={`dot dot--${w.tone}`} />
                        <span>{w.role}</span>
                    </button>
                )}
            </div>
        </>
    }
  </div>
  
);
}
