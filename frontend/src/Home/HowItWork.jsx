import { useEffect } from "react";
import Icon from "./Icon";



export default function HowItWork (){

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

        <section className="section how" id="how">
            <div className="container">
                <div className="section-heading section-heading--split reveal">
                    <span className="eyebrow">
                        HOW MOQAF WORKS 
                    </span>
                    <h2>From search to <br/> <em>completed job</em></h2>
                </div>
                <p>Four clear steps. No endless phone calls. No guesswork. Just the right local professional for the job.</p>
            </div>
            <div className="steps">
                {[
                    {
                        n: "01",
                        i: "search",
                        t: "Search",
                        p: "Tell us what service you need."

                    },
                    {
                        n: "02",
                        i: "map",
                        t: "Discover",
                        p: "Find trusted workers near your location.",
                    },
                    {
                        n: "03",
                        i: "calendar",
                        t: "Book",
                        p: "Choose a time and send a request.",
                    },
                    {
                        n: "04",
                        i: "check",
                        t: "Complete",
                        p: "Get it done and leave a review.",
                    },
                ].map((s, i) => (
                    <article 
                        key={s.n}
                        className="step reveal"
                    >
                        <span className="step__number" >
                            {s.n}
                        </span>
                        <div className="step__icon" >
                            <Icon name={s.i}  size={25}/>
                        </div>
                        <h3 className=" " > {s.t} </h3>
                        <p className=" "> {s.p} </p>
                        {i < 3 && (<span className="step__connector"><i/></span>)}
                    </article>
                ))}
            </div>

        </section>
    );

}