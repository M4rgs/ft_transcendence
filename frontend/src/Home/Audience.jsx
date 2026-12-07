import { useEffect } from "react";
import Icon from "./Icon"
import React from "react";
import CasablancaMap from "./CasablancaMap";
import { Logo } from "./LandingPage";


function AudienceMockup({ type }){

    if (type === "customer"){
        return (
            <div className="product-window customer-window">
                <div className="window-bar">
                    <span /><span /><span />
                    <b>Find a worker</b>
                </div>
                <div className="customer-window__body">
                    <aside>
                        <Logo />
                        <div className="side-active">
                            <Icon name="map" /> Explore
                        </div>
                        <div>
                            <Icon name="calendar" /> Bookings
                        </div>
                        <div>
                            <Icon name="message" /> Messages
                        </div>
                        <div>
                            <Icon name="heart" /> Saved
                        </div>
                    </aside>
                    <main>
                        <div className="mock-top">
                            <div>
                                <small>GOOD MORNING, YOUSSEF</small>
                                <h4>Who do you need today?</h4>
                            </div>
                            <span className="mock-avatar">YH
                            </span>
                        </div>
                        <div className="mock-search">
                            <Icon name="search" />
                            <span>Search electricians, plumbers...</span>
                            <button>Search</button>
                        </div>
                        <div className="mock-map">
                            <CasablancaMap compact />
                        </div>
                    </main>
                </div>
            </div>  
        );
    }

    if (type === "worker"){
        return (
            <div className="product-window worker-window">
            <div className="window-bar window-bar--dark">
                <span /><span /><span />
                <b>Worker overview</b>
            </div>
            <div className="worker-dash">
                <aside><Logo onDark />
                    <div className="worker-profile">
                    <div className="avatar avatar--amber">AE<span className="avatar-status" /></div><strong>Ahmed El Amrani</strong><small>Electrician · Casablanca</small>
                    </div>
                    <nav>
                        <span className="active"><Icon name="grid" /> Overview
                        </span>
                        <span>
                            <Icon name="briefcase" /> Jobs
                        </span>
                        <span>
                            <Icon name="message" /> Messages
                        </span>
                        <span>
                            <Icon name="star" /> Reviews
                        </span>
                    </nav>
                </aside>
                <main>
                    <div className="dash-heading">
                        <div>
                            <small>WEDNESDAY, 17 SEPTEMBER</small>
                            <h4>Salam, Ahmed 👋</h4>
                        </div>
                        <button className="online-toggle"><i /> Available
                        </button>
                    </div>
                    <div className="dash-stats">
                        <article><span><Icon name="briefcase" /></span>
                            <small>Jobs completed</small>
                            <strong>248</strong>
                            <em>+12 this month</em>
                        </article>
                        <article>
                            <span><Icon name="star" />
                            </span>
                            <small>Average rating</small>
                            <strong>4.8</strong><em>184 reviews</em>
                        </article>
                        <article>
                            <span><Icon name="shield" /></span>
                            <small>Reliability</small>
                            <strong>96%</strong>
                            <em>Excellent</em>
                        </article>
                    </div>
                    <div className="earnings-card">
                        <div><small>MONTHLY EARNINGS</small>
                        <strong>8,420 <em>MAD</em></strong>
                    </div>
                    <div className="mini-chart">{[32,44,36,58,51,72,64,83,78,94].map((h,i)=><i key={i} style={{height:`${h}%`}} />)}</div>
                    </div>
                    <div className="job-row">
                        <span className="job-icon"><Icon name="electric" /></span>
                        <div><strong>Install ceiling lights</strong><small>Maarif · Today, 14:30</small></div>
                        <b>420 MAD</b>
                        <button>View job</button>
                    </div>
                </main>
            </div>
            </div>    
        );
    }

    if (type === "company"){
        return (

            <div className="product-window company-window">
            <div className="window-bar"><span /><span /><span />
                <b>Company workspace</b></div>
                <div className="company-body">
                    <aside>
                        <Logo />
                        <nav>
                            <span className="active">
                                <Icon name="grid" /> Overview</span>
                                <span><Icon name="building" /> Projects</span>
                                <span><Icon name="people" /> Workforce</span>
                                <span><Icon name="trend" /> Analytics</span>
                        </nav>
                    </aside>
                    <main>
                        <div className="company-head">
                            <div><small>PROJECT OVERVIEW</small>
                                <h4>Casa Marina Renovation</h4>
                            </div>
                            <button><Icon name="people" /> Add workers</button>
                        </div>
                        <div className="project-stats">
                            <article><small>Active workers</small>
                                <strong>24</strong><em>5 teams</em>
                            </article>
                            <article>
                                <small>Jobs this week</small><strong>68</strong><em>84% complete</em>
                            </article>
                            <article>
                                <small>Project spend</small><strong>124k</strong><em>MAD this month</em>
                            </article>
                        </div>
                        <div className="project-board">
                            <div><strong>WORKFORCE ALLOCATION</strong>
                            <div className="team-row">
                                <span>Electrical team</span><i><b style={{width:"84%"}} /></i><em>8 workers</em>
                            </div>
                            <div className="team-row">
                                <span>Painting team</span><i><b style={{width:"62%"}} /></i><em>6 workers</em>
                            </div>
                            <div className="team-row"><span>Masonry team</span><i><b style={{width:"92%"}} /></i><em>10 workers</em>
                            </div>
                        </div>
                        <div className="company-map"><span>CASABLANCA</span><i className="cm cm-a"/><i className="cm cm-b"/><i className="cm cm-c"/></div>
                        </div>
                    </main>
                </div>
            </div>
        );

    }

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

const customerFeatures = [
    "Search nearby workers", 
    "Compare trusted profiles", 
    "Check rating & reliability", 
    "Book and chat in one place"
];
const workerFeatures = [
    "Receive nearby job requests", 
    "Set your own availability", 
    "Build a verified reputation", 
    "Track jobs and earnings"
];
const companyFeatures = [
    "Build flexible project teams",
    "Assign and coordinate jobs",
    "Monitor worker performance",
    "Analyze project spending"
];


export default function Audience() {
    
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

        <>
            <section className="section audience audience--customer" id="customers">
                <div className="container audience-grid">
                    <div className="audience-copy reveal">
                        <span className="audience-label">
                            <Icon name="person" /> FOR CUSTOMERS
                        </span>
                        <h2>Need a skilled worker?</h2>
                        <p>From a quick repair to a full renovation, find the right person with the context you need to choose confidently.</p>
                        <div className="feature-list">
                            {customerFeatures.map(
                                f => 
                                    <span key={f}>
                                        <i>
                                            <Icon name="check" size={13} />
                                        </i>
                                        {f}
                                    </span>)}
                        </div>
                        <RouteButton route="/signup/customer" icon="search">Find a Worker</RouteButton>
                    </div>
                    <div className="audience-visual reveal">
                        <AudienceMockup type="customer" />
                    </div>
                </div>
            </section>

            <section className="section audience audience--worker" id="workers">
                <div className="container audience-grid audience-grid--reverse">
                    <div className="audience-visual reveal">
                        <AudienceMockup type="worker"/>
                    </div>
                <div className="audience-copy reveal">
                    <span className="audience-label audience-label--amber">
                        <Icon name="tools"/> FOR WORKERS</span>
                        <h2>Turn your skills into opportunities.</h2>
                        <p>Build your digital reputation, receive nearby jobs, and grow your professional presence — on your terms.</p>
                        <div className="feature-list">
                            {workerFeatures.map(
                                f => 
                                <span key={f}>
                                        <i>
                                            <Icon name="check" size={13}/>
                                        </i>
                                        {f}
                                </span>
                            )}
                        </div>
                        <RouteButton route="/signup/worker/" icon="arrow">Join as a Worker</RouteButton>
                        </div>
                </div>
            </section>

            <section className="section audience audience--company" id="companies">
                <div className="container audience-grid">
                    <div className="audience-copy reveal">
                        <span className="audience-label audience-label--navy">
                            <Icon name="building"/> FOR COMPANIES
                        </span>
                        <h2>Build your workforce faster.</h2><p>Discover, coordinate, and manage skilled workers across every project — without the usual operational friction.</p>
                        <div className="feature-list">
                            {companyFeatures.map(
                                f => 
                                    <span key={f}><i><Icon name="check" size={13}/></i>{f}</span>
                            )}
                        </div>
                        <RouteButton route="/signup/company/" icon="building">For Companies</RouteButton>
                    </div>
                    <div className="audience-visual reveal">
                        <AudienceMockup type="company"/>
                    </div>
                </div>
            </section>
        </>
    )
}
