import { useEffect, useState } from "react"
import Icon from "./Icon"


function Stat({value, suffix, label, icon}){

    const [count, setCount] = useState(0);

    useEffect(() =>{
        const id = `stat-${label.replace(/\s/g, "-")}`;
        const element = document.getElementById(id);
        
        if (!element)
            return;
        
        const observer = new IntersectionObserver(
            ([entry]) => {
                if (!entry.isIntersecting) return;
                const start = performance.now();

                const run = (now) => {
                    const p = Math.min((now - start) / 1100, 1);

                    const eased = 1 - Math.pow(1 - p, 3);
    
                    if (value < 10) {
                        setCount(
                            Math.round(value * 10 * eased)
                        );
                    } else {
                        setCount(
                            Math.round(value * eased)
                        );
                    }
    
                    if (p < 1) {
                        requestAnimationFrame(run);
                    }
                };
                requestAnimationFrame(run)
                observer.disconnect();
            },
            {
                threshold: 0.4
            }
        );
        observer.observe(element);
        return () => {
            observer.disconnect();
        }
    }, [label, value])

    return (
        <div className="stat" id={`stat-${label.replace(/\s/g, "-")}`}>
            <span className="stat__icon">
                <Icon name={icon} />
            </span>
            <div>
                <strong>
                    {value <  10 ? (count / 10).toFixed(1) : count.toLocaleString()}{suffix}
                </strong>
                <span>
                        {label}
                </span>
            </div>

        </div>
    )

}

export default function TrustBarStats () {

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

    return (
            <section className="trust-bar reveal" aria-label="Platform statistics">
                <div className="container trust-bar__inner">
                    <div className="trust-statement">
                        <span>
                            <Icon name="electric" />
                        </span>
                        <strong>
                            Built to make<br/>local work easier
                        </strong>
                    </div>
                    <Stat value={1200} suffix="+" label="Skilled workers" icon="people"/>
                    <Stat value={350} suffix="+" label="Happy customers" icon="person"/>
                    <Stat value={2500} suffix="+" label="Jobs completed" icon="briefcase"/>
                    <Stat value={4.8} suffix="/5" label="Average rating" icon="star"/>
                </div>
            </section>
    )
}