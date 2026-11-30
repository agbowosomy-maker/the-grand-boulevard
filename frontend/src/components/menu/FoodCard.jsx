import { Link } from "react-router-dom";

function FoodCard({ food }) {
    return (
        <article className="food-card">

            <Link
                to={`/menu/${food.slug}`}
                className="food-card-image"
            >
                <img
                    src={food.image}
                    alt={food.name}
                    loading="lazy"
                />

                {food.is_featured && (
                    <span className="food-badge">
                        Featured
                    </span>
                )}

                {!food.is_available && (
                    <span className="food-unavailable">
                        Currently unavailable
                    </span>
                )}
            </Link>

            <div className="food-card-content">

                <div className="food-card-category">
                    {food.category?.name}
                </div>

                <Link to={`/menu/${food.slug}`}>
                    <h3>{food.name}</h3>
                </Link>

                <p>{food.description}</p>

                <div className="food-card-bottom">
                    <span className="food-price">
                        ₦{Number(food.price).toLocaleString("en-NG")}
                    </span>

                    <Link
                        to={`/menu/${food.slug}`}
                        className="food-view-link"
                    >
                        View dish →
                    </Link>
                </div>

            </div>
        </article>
    );
}

export default FoodCard;