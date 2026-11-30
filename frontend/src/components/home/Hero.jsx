import { Link } from "react-router-dom";

function Hero() {
    return (
        <section className="hero">
            <div className="hero-image" aria-hidden="true" />

            <div className="hero-content">
                <span className="hero-eyebrow">
                    A PLACE FOR GOOD FOOD AND GOOD COMPANY
                </span>

                <h1>
                    Good food.
                    <br />
                    Good company.
                    <br />
                    <em>Good times.</em>
                </h1>

                <p>
                    A world of flavour, brought to your table.
                    Discover familiar favourites and dishes
                    inspired by kitchens around the world.
                </p>

                <div className="hero-actions">
                    <Link to="/menu" className="button button-primary">
                        Explore our menu
                    </Link>

                    <Link to="/reservations" className="button button-outline">
                        Book a table
                    </Link>
                </div>
            </div>

            <div className="hero-bottom-label">
                THE GRAND BOULEVARD
            </div>
        </section>
    );
}

export default Hero;