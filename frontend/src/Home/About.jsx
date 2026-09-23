import React from "react"

import Icon from "./Icon"


export default function About(){

    return (
        <section className="section problem" id="about"><div className="container">
            <div className="section-heading reveal"><span className="eyebrow">THE REALITY TODAY</span><h2>Finding a skilled worker<br/><em>shouldn’t be this difficult.</em></h2><p>For too long, finding reliable local help has depended on who you know, where you look, and a little bit of luck.</p></div>
                <div className="problem-grid">
                <article className="problem-card reveal"><span className="problem-number">01</span><div className="problem-icon"><Icon name="people" /></div><h3>Word of mouth</h3><p>Calling friends and family, hoping somebody knows the right person.</p><small>Limited reach</small></article>
                <article className="problem-card reveal"><span className="problem-number">02</span><div className="problem-icon"><Icon name="message" /></div><h3>WhatsApp & social media</h3><p>Scattered recommendations with little context or verification.</p><small>Hard to compare</small></article>
                <article className="problem-card reveal"><span className="problem-number">03</span><div className="problem-icon"><Icon name="location" /></div><h3>Traditional Moqaf</h3><p>Skilled people wait physically for opportunities to find them.</p><small>Opportunity waits</small></article>
                </div>
                <div className="moqaf-shift reveal"><div><span className="shift-icon shift-icon--old"><Icon name="location" /></span><div><small>BEFORE</small><strong>Traditional Moqaf</strong><p>One physical place. Limited visibility.</p></div></div><span className="shift-line"><i/><Icon name="arrow"/></span><div><span className="shift-icon"><Icon name="phone" /></span><div><small>NOW</small><strong>Digital Moqaf</strong><p>Every neighborhood. One trusted network.</p></div></div><b>MOQAF brings everything together.</b></div>
            </div>
        </section>
    )

}