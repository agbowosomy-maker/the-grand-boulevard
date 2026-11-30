import { Link } from "react-router-dom";

const categories = [
    "Nigerian & West African",
    "Pasta & Italian",
    "Grills & Signature Plates",
    "Asian & Oriental",
    "Burgers & Sandwiches",
    "Desserts & Drinks",
];

function FoodCategories() {
    return (
        <section className="categories-section section-padding">
            <div className="section-heading">
                <span>A LITTLE BIT OF EVERYTHING</span>
                <h2>Find what you're craving.</h2>
            </div>

            <div className="categories-list">
                {categories.map((category) => (
                    <Link
                        to={`/menu?category=${encodeURIComponent(category)}`}
                        key={category}
                        className="category-link"
                    >
                        {category}
                        <span>↗</span>
                    </Link>
                ))}
            </div>
        </section>
    );
}

export default FoodCategories;