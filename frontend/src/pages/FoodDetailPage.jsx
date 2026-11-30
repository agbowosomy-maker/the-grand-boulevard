import { useEffect, useState } from "react";
import { Link, useParams } from "react-router-dom";

import {
    getFoodDetail,
} from "../services/menuService";

import { useCart } from "../context/CartContext";

import "../styles/food-detail.css";

function FoodDetailPage() {
    const { slug } = useParams();

    const [food, setFood] = useState(null);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState("");
    const [added, setAdded] = useState(false);

    const { addItem } = useCart();

    useEffect(() => {
        let active = true;

        const loadFood = async () => {
            setLoading(true);
            setError("");
            setAdded(false);

            try {
                const data = await getFoodDetail(slug);

                if (active) {
                    setFood(data);
                }
            } catch (err) {
                if (active) {
                    setError(
                        err.response?.status === 404
                            ? "This dish could not be found."
                            : "We couldn't load this dish. Please try again."
                    );
                }
            } finally {
                if (active) {
                    setLoading(false);
                }
            }
        };

        loadFood();

        return () => {
            active = false;
        };
    }, [slug]);

    if (loading) {
        return (
            <main className="food-detail-state">
                Loading dish information...
            </main>
        );
    }

    if (error || !food) {
        return (
            <main className="food-detail-state">
                <h2>Something went wrong.</h2>

                <p>{error || "Food item unavailable."}</p>

                <Link to="/menu">
                    Return to the menu
                </Link>
            </main>
        );
    }

    const price = Number(food.price);

    const handleAddToCart = () => {
        try {
            addItem(food);
            setAdded(true);
        } catch (err) {
            setError(err.message);
        }
    };

    return (
        <main className="food-detail-page">

            <div className="food-detail-breadcrumb">
                <Link to="/">Home</Link>
                <span>/</span>
                <Link to="/menu">Menu</Link>
                <span>/</span>
                <span>{food.name}</span>
            </div>

            <section className="food-detail-layout">

                <div className="food-detail-image">
                    <img
                        src={food.image}
                        alt={food.name}
                    />

                    {food.is_featured && (
                        <span className="detail-featured">
                            Featured dish
                        </span>
                    )}
                </div>

                <div className="food-detail-information">

                    <span className="detail-category">
                        {food.category?.name}
                    </span>

                    <h1>{food.name}</h1>

                    <p className="detail-description">
                        {food.description}
                    </p>

                    <div className="detail-price">
                        ₦{price.toLocaleString("en-NG")}
                    </div>

                    <div className="detail-availability">
                        {food.is_available && food.is_active ? (
                            <span className="available">
                                Available to order
                            </span>
                        ) : (
                            <span className="unavailable">
                                Currently unavailable
                            </span>
                        )}
                    </div>

                    <div className="detail-divider" />

                    <div className="detail-meta">

                        <div>
                            <span>Preparation time</span>
                            <strong>
                                {food.preparation_time} minutes
                            </strong>
                        </div>

                        <div>
                            <span>Spice level</span>
                            <strong>
                                {food.spice_level.replace("_", " ")}
                            </strong>
                        </div>

                        <div>
                            <span>Category</span>
                            <strong>
                                {food.category?.name}
                            </strong>
                        </div>

                    </div>

                    <div className="detail-divider" />

                    <div className="detail-cuisines">
                        <h3>Cuisine</h3>

                        <div className="detail-tags">
                            {food.cuisines?.map((cuisine) => (
                                <span key={cuisine.id}>
                                    {cuisine.name}
                                </span>
                            ))}
                        </div>
                    </div>

                    <div className="detail-dietary">
                        <h3>Dietary information</h3>

                        <div className="detail-tags">
                            {food.is_vegetarian && (
                                <span>Vegetarian</span>
                            )}

                            {food.is_vegan && (
                                <span>Vegan</span>
                            )}

                            {food.is_gluten_free && (
                                <span>Gluten-free</span>
                            )}

                            {food.contains_nuts && (
                                <span>Contains nuts</span>
                            )}

                            {!food.is_vegetarian &&
                             !food.is_vegan &&
                             !food.is_gluten_free &&
                             !food.contains_nuts && (
                                <span>No dietary labels provided</span>
                            )}
                        </div>
                    </div>

                    <div className="detail-ingredients">
                        <h3>Ingredients</h3>
                        <p>
                            {food.ingredients ||
                                "Ingredient information is not currently available."}
                        </p>
                    </div>

                    <button
                        type="button"
                        className="detail-add-button"
                        onClick={handleAddToCart}
                        disabled={
                            !food ||
                            food.is_available === false ||
                            food.is_active === false
                        }
                    >
                        {food.is_available && food.is_active
                            ? added
                                ? "Added to basket ✓"
                                : "Add to Basket"
                            : "Currently unavailable"}
                    </button>

                    <p className="detail-note">
                        Prices are displayed in Nigerian Naira.
                        Please inform the restaurant of any food
                        allergies before ordering.
                    </p>

                </div>

            </section>

        </main>
    );
}

export default FoodDetailPage;
