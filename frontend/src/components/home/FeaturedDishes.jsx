import { Link } from "react-router-dom";

function FeaturedDishes({ dishes = [] }) {
    return (
        <section className="featured-section section-padding">
            <div className="section-heading">
                <span>FROM OUR KITCHEN</span>
                <h2>Something good is cooking.</h2>
                <p>
                    Explore a selection of dishes from our kitchen.
                </p>
            </div>

            {dishes.length ? (
                <div className="featured-grid">
                    {dishes.map((dish) => (
                        <article className="featured-item" key={dish.id}>
                            <img
                                src={dish.image}
                                alt={dish.name}
                                loading="lazy"
                            />

                            <div>
                                <h3>{dish.name}</h3>
                                <p>{dish.description}</p>
                            </div>
                        </article>
                    ))}
                </div>
            ) : (
                <p className="empty-featured">
                    Our featured menu is being prepared.
                </p>
            )}

            <Link to="/menu" className="text-link">
                Explore the full menu →
            </Link>
        </section>
    );
}

export default FeaturedDishes;