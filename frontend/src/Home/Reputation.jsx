import Icon from "./Icon"


export default function reputation () {

    return(
        <section className="section reputation">
            <div className="container reputation-grid">
                <div className="reputation-copy reveal">
                    <span className="eyebrow eyebrow--light">
                        TRUST, MADE VISIBLE
                    </span>
                    <h2>More than a rating.<br/><em>A reputation you can trust.</em></h2>
                    <p>Reviews tell you how customers felt. Reliability tells you how consistently the worker delivers.</p>
                    <div className="trust-explain">
                        <article>
                            <span className="rating-icon">
                                <Icon name="star"/>
                            </span>
                            <div>
                                <h3>Rating</h3>
                                <p>
                                    Customer satisfaction based on verified reviews after completed work.
                                </p>
                            </div>
                        </article>
                        <article>
                            <span className="reliability-icon">
                                <Icon name="shield"/>
                            </span>
                            <div>
                                <h3>Reliability</h3>
                                <p>Calculated from accepted jobs, cancellations, punctuality and no-shows.</p>
                            </div>
                        </article>
                    </div>
                <div className="formula">
                    <span>Completed jobs</span>
                    <i>+</i>
                    <span>Punctuality</span>
                    <i>−</i>
                    <span>Cancellations</span>
                    <b>=</b><span><b>Reliability</b></span>
                </div>
            </div>
            <div className="reputation-card reveal">
                <div className="rep-profile">
                    <div className="avatar avatar--amber avatar--large">
                        AE<span className="avatar-status" /></div>
                    <div>
                        <small>VERIFIED ELECTRICIAN</small>
                        <h3>Ahmed El Amrani</h3>
                        <p>Casablanca · Member since 2024</p>
                    </div>
                    <span className="verified-badge">
                        <Icon name="shield" size={14}/> 
                            Verified</span>
                </div>
                <div className="rep-score">
                    <div>
                        <span><Icon name="star"/></span>
                        <strong>4.8</strong>
                        <small>184 reviews</small>
                    </div>
                    <i/>
                    <div>
                        <span>
                            <Icon name="shield"/>
                        </span>
                        <strong>96%</strong>
                        <small>Reliability score</small>
                    </div>
                </div>
                <div className="rep-bars">
                    <div>
                        <p>
                            <span>Jobs completed</span><b>248</b>
                        </p>
                        <i>
                            <b style={{width:"92%"}}/>
                        </i>
                    </div>
                <div>
                    <p><span>Completion rate</span><b>97%</b>
                    </p>
                    <i>
                        <b style={{width:"97%"}}/>
                    </i>
                </div>
                <div>
                    <p><span>On-time arrival</span><b>94%</b>
                    </p>
                    <i>
                        <b style={{width:"94%"}}/>
                    </i>
                </div>
                <div>
                    <p>
                        <span>No-show rate</span><b>2%</b>
                    </p>
                    <i className="negative">
                        <b style={{width:"2%"}}/>
                    </i>
                </div>
            </div>
            <div className="rep-footer">
                <span><Icon name="check" size={14}/> Identity checked</span>
                <span><Icon name="check" size={14}/> Skills verified</span>
                <span><Icon name="check" size={14}/> Work history</span>
            </div>
        </div>
        </div>
    </section>

    )

}