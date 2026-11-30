import { Link } from "react-router-dom";

function FoodCategories({ categories = [] }) {
    if (!categories.length) {
        return null;
    }

    return (
        <section className="categories-section section-padding">

            <div className="section-heading">
                <span>A LITTLE BIT OF EVERYTHING</span>
                <h2>Find what you're craving.</h2>
            </div>

            <div className="categories-list">

                {categories.map((category) => (
                    <Link
                        to={`/menu?category=${encodeURIComponent(category.slug)}`}
                        key={category.id}
                        className="category-link"
                    >
                        {category.name}
                        <span>↗</span>
                    </Link>
                ))}

            </div>
        </section>
    );
}

export default FoodCategories;