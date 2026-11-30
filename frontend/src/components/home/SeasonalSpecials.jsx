function SeasonalSpecials({ specials = [] }) {
    if (!specials.length) {
        return null;
    }

    return (
        <section className="seasonal-section section-padding">
            <div className="section-heading">
                <span>WORTH LOOKING FORWARD TO</span>
                <h2>In season at the Boulevard.</h2>
            </div>

            <div className="seasonal-grid">
                {specials.map((special) => (
                    <article key={special.id} className="seasonal-item">
                        {special.image && (
                            <img
                                src={special.image}
                                alt={special.title}
                                loading="lazy"
                            />
                        )}

                        <div className="seasonal-content">
                            <h3>{special.title}</h3>
                            <p>{special.description}</p>
                        </div>
                    </article>
                ))}
            </div>
        </section>
    );
}

export default SeasonalSpecials;