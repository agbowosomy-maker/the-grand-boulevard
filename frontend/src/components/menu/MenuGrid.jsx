import FoodCard from "./FoodCard";

function MenuGrid({ foods, loading }) {

    if (loading) {
        return (
            <div className="menu-message">
                Loading our menu...
            </div>
        );
    }

    if (!foods.length) {
        return (
            <div className="menu-empty">
                <h3>No dishes found.</h3>

                <p>
                    Try changing your search or filters.
                </p>
            </div>
        );
    }

    return (
        <div className="menu-grid">

            {foods.map((food) => (
                <FoodCard
                    key={food.id}
                    food={food}
                />
            ))}

        </div>
    );
}

export default MenuGrid;