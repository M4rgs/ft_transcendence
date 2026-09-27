import React, { useEffect, useMemo, useState } from "react";
import Icon from "./Icon";
import CasablancaMap from "./CasablancaMap";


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


function WorkerCard({ worker, compact = true }) {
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
        {!compact && <span className="availability"><i /> Available now</span>}
        </div>
        </div>
    </article>
  );
}



function RouteButton({
    route, 
    children, 
    className="button button--primary",
    icon})
{

    return (
        <a className={className} href={`${route}`} data-route={route}>
            {icon && <Icon name={icon} size={18} />}
            {children}
        </a>
    );
}

export default function LocalDiscovery() {

    const [filter, setFilter] = useState("All skills");

    useEffect(() => {

        const reveal = new IntersectionObserver(
            (entrys) => {
                entrys.forEach(
                    e => e.isIntersecting && e.target.classList.add("is-visible")
                )
            },
            {
                threshold: 0.12
            }
        )
        document.querySelectorAll(".reveal").forEach((element) => {
            reveal.observe(element);
        });

        return () => {
            reveal.disconnect();
        }
    }, [])

    const filterWork = useMemo(
        () => filter == "All skills" ?
            workers.slice(0, 3) :
            workers.filter(w => w.role === filter).concat(workers.filter(w => w.role !== filter).slice(0, 2)), [filter]
    );

    return (
        <section className="section discovery">
            <div className="container">
                <div className="section-heading section-heading--center reveal">
                    <span className="eyebrow">LOCAL DISCOVERY</span>
                    <h2>Your neighborhood.<br/>
                        <em>Your workers.</em>
                    </h2>
                    <p>See who’s nearby, available, and trusted — in real time.</p>
                </div>
                <div className="discovery-ui reveal">
                    <div className="results-panel">
                    <div className="results-head">
                    <span>
                        <b>Workers near you</b><small>Casablanca · 121 available</small>
                    </span>
                    <button><Icon name="grid" size={17}/></button>
                    </div>
                    <div className="filter-row">{["All skills","Electrician","Plumber","Painter"].map(f=><button key={f} className={filter===f?"active":""} onClick={()=>setFilter(f)}>{f}</button>)}</div>
                    <div className="quick-filters">
                        <span><i/> Available now</span>
                        <span><Icon name="shield" size={13}/> Verified</span>
                    </div>
                    <div className="result-list">
                    {filterWork.map((w,i) => 
                        <div className="result-item" key={`${filter}-${w.id}`} style={{animationDelay:`${i*.08}s`}}>
                            <WorkerCard worker={w} compact/>
                        </div>
                    )}
                    </div>
                        <RouteButton route="/signup/customer" className="button button--primary button--wide">Explore the map <Icon name="arrow" size={17}/></RouteButton>
                    </div>
                    <div className="large-map">
                        <CasablancaMap large/>
                        <div className="map-search"><Icon name="search" size={18}/><span>Search this area</span></div>
                    </div>
                </div>
            </div>

        </section>

    );

}