import React, { useEffect, useState } from "react"
import HomeMap from "./HomeMap";
import Icon from "./Icon";
import TrustBarStat from "./TrustBarStats";
import About from "./About";
import HowItWork from "./HowItWork";
import LocalDiscovery from "./LocalDiscovery";
import Reputation from "./Reputation";
import Audience from "./Audience";

export function Logo({ color = "green", onDark = false, href = "/", onClick, label = "MOQAF home" }) {

    return (
        <a 
            className={onDark ? "logo logo--on-dark" : "logo"}
            data-color={color}
            href={href}
            onClick={onClick}
            aria-label={label}
        >
            <span className="logo-mark">
                <span className="logo-pin">
                    <Icon name="tools" size={17} strokeWidth={2.2} />
                </span>
            </span>
            <span className="logo-type">
                <strong>
                    MOQAF
                </strong>
                <small
                    lang="ar"
                >
                 الموقف
                </small>
            </span>
        </a>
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


export default function App () {
    const [scrolled, setScrolled] = useState(false);
    const [navOpen, setNavOpen] = useState(false);


    useEffect(() =>{
        const onScroll = () => setScrolled(window.scrollY > 24);
        window.addEventListener("scroll", onScroll, {passive: true})
    }, [])

    return (
        <div className="site-shell">
            <header className={`topbar ${scrolled ? "topbar--scrolled" : ""}`}>
            <div className="nav-wrap"><Logo />
                <nav className={navOpen ? "nav-links is-open" : "nav-links"} aria-label="Primary navigation">
                    <a href="#home" onClick={() => setNavOpen(false)}>Home</a><a href="#how" onClick={() => setNavOpen(false)}>How It Works</a><a href="#customers" onClick={() => setNavOpen(false)}>For Customers</a><a href="#workers" onClick={() => setNavOpen(false)}>For Workers</a><a href="#companies" onClick={() => setNavOpen(false)}>For Companies</a><a href="#about" onClick={() => setNavOpen(false)}>About</a>
                    <div className="mobile-actions"><RouteButton route="/AuthPage/login" className="button button--ghost">Log In</RouteButton><RouteButton route="/AuthPage/Welcome">Get Started</RouteButton></div>
                </nav>
                <div className="nav-actions"><RouteButton route="/AuthPage/login" className="login-link">Log In</RouteButton><RouteButton route="/AuthPage/Welcome" className="button button--primary button--small">Get Started</RouteButton></div>
                <button className="menu-button" onClick={() => setNavOpen(!navOpen)} aria-label="Toggle navigation"><Icon name={navOpen ? "close" : "menu"} /></button>
            </div>
            </header>

            <main>
                <section className="hero" id="home">
                    <div className="hero-ambient hero-ambient--one" /><div className="hero-ambient hero-ambient--tow"/>
                    <div className="hero-grid container">
                        <div className="hero-copy">
                            <h1>Find the right worker.<br/><span>Right where you need them.</span></h1>
                            <p className="hero-kicker">Your local skills, <strong>now one click away.</strong></p>
                            <p className="hero-summary">MOQAF connects you with trusted skilled workers near you — electricians, plumbers, masons, painters and more.</p>
                            <div className="hero-actions">
                                    <RouteButton route="/signup/customer" icon="search"> Find a Worker </RouteButton>
                                    <RouteButton route="/signup/worker/" className="button button--outline" icon="tools">I’m a Worker</RouteButton>
                            </div>
                            <div className="trust-points"><span><i><Icon size={12} name="check"/></i> Trusted Workers </span><span><i><Icon size={12} name="check"/></i>Local Discovery</span><span><i><Icon name="check" size={12}/></i> Ratings & Reliability</span><span><i><Icon name="check" size={12}/></i> Easy Booking</span></div>
                        </div>
                        <div className="hero-map-wrap">
                            <HomeMap />
                        </div>
                    </div>
                    <div className="hero-footnote"><span className="signal"><i/><i/><i/></span><span>121 workers available near Casablanca</span><b>Updated just now</b></div>
                </section>
                <TrustBarStat />
                <About />
                <HowItWork />
                <LocalDiscovery />
                <Reputation />
                <Audience />
                <section className="section stories">
                    <div className="container">
                        <div className="section-heading section-heading--split reveal"><div><span className="eyebrow">THE PEOPLE OF MOQAF</span><h2>Real work.<br/><em>Real people.</em></h2></div><p>Every job builds more than a profile. It builds trust between neighbors, professionals, and communities.</p></div><div className="story-track">
                            <article className="story-card reveal"><span className="quote">“</span><p>MOQAF helped me find customers outside my neighborhood and build a reputation based on the quality of my work.</p><div><div className="avatar avatar--amber">AE</div><span><strong>Ahmed El Amrani</strong><small>Electrician · Casablanca</small></span><b>WORKER STORY</b></div></article>
                            <article className="story-card story-card--featured reveal"><span className="quote">“</span><p>I can finally compare workers by rating, reliability, and experience instead of just asking around and hoping for the best.</p><div><div className="avatar avatar--blue">YH</div><span><strong>Youssef H.</strong><small>Customer · Maârif</small></span><b>CUSTOMER STORY</b></div></article>
                            <article className="story-card reveal"><span className="quote">“</span><p>Coordinating trades across our renovation sites is much clearer. We know who is available and who consistently delivers.</p><div><div className="avatar avatar--violet">SB</div><span><strong>Samira Bennis</strong><small>Project manager · Rabat</small></span><b>COMPANY STORY</b></div></article>
                        </div>
                    </div>
                </section>
                <section className="final-cta">
                    <div className="cta-map-lines"/>
                        <div className="container">
                            <div className="cta-heading reveal">
                                <span className="eyebrow eyebrow--light">ONE PLATFORM. THREE WAYS IN.</span><h2>The Moqaf is no longer just a place.<br/><em>It’s a platform.</em></h2><p>Whether you need a worker, offer a skill, or manage a project — MOQAF connects you.</p>
                            </div>
                            <div className="cta-cards">
                                <a href="#/customer-map" className="cta-card reveal"><span><Icon name="search"/></span><small>I NEED A WORKER</small><h3>Find trusted help nearby</h3><b>Find workers <Icon name="arrow" size={17}/></b></a>
                                <a href="#/worker-signup" className="cta-card reveal"><span><Icon name="tools"/></span><small>I OFFER MY SKILLS</small><h3>Turn your work into a reputation</h3><b>Join MOQAF <Icon name="arrow" size={17}/></b></a>
                                <a href="#/company-signup" className="cta-card reveal"><span><Icon name="building"/></span><small>I MANAGE PROJECTS</small><h3>Build your workforce with confidence</h3><b>For companies <Icon name="arrow" size={17}/></b></a>
                            </div>
                        </div>
                </section>
            </main>
            <footer>
                    <div className="container">
                        <div className="footer-top">
                            <div className="footer-brand">
                                <Logo onDark /><p>Connecting Morocco’s skills<br/>with opportunity.</p>
                                <div className="socials"><a href="#linkedin" aria-label="LinkedIn">in</a><a href="#instagram" aria-label="Instagram">◎</a><a href="#facebook" aria-label="Facebook">f</a>
                            </div>
                        </div>
                        {
                            [
                                ["Platform","Home","Find Workers","Map","How It Works"],
                                ["For Workers","Join MOQAF","Worker Dashboard","Jobs","Earnings"],
                                ["For Companies","Find Workers","Projects","Analytics"],
                                ["Company","About","Contact","Privacy","Terms"]
                            ].map( col => 
                                    <div className="footer-col" key={col[0]}>
                                        <strong>{col[0]}</strong>
                                        {col.slice(1).map( item => 
                                            <a
                                                href={
                                                    item === "Privacy"
                                                        ? "/privacy-policy"
                                                        : item === "Terms"
                                                            ? "/terms-of-service"
                                                            : item === "Home"
                                                                ? "#home"
                                                                : "#about"
                                                }
                                                key={item}
                                            >
                                                {item}
                                            </a>
                                        )}
                                    </div>
                        )}
                        </div>
                        <div className="footer-bottom">
                            <span>© 2026 MOQAF. All rights reserved.</span>
                            <span className="made-in">Made with <b>♥</b> in Morocco</span>
                        </div>
                    </div>
            </footer>

        </div>
    );
}
