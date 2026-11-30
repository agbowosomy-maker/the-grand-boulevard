import { useCallback, useEffect, useState } from "react";
import { Link } from "react-router-dom";

import { getFoods, deleteFood } from "../../services/menuService";

import "../../styles/admin-menu.css";

function AdminFoodsPage() {
    const [foods, setFoods] = useState([]);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState("");
    const [search, setSearch] = useState("");

    const loadFoods = useCallback(async () => {
        setLoading(true);
        setError("");

        try {
            const data = await getFoods({
                search,
                page_size: 48,
            });

            setFoods(data.results || []);
        } catch {
            setError("Unable to load menu items.");
        } finally {
            setLoading(false);
        }
    }, [search]);

    useEffect(() => {
        const fetchFoods = async () => {
            setLoading(true);
            setError("");

            try {
                const data = await getFoods({
                    search,
                    page_size: 48,
                });

                setFoods(data.results || []);
            } catch {
                setError("Unable to load menu items.");
            } finally {
                setLoading(false);
            }
        };

        fetchFoods();
    }, [search]);

    const handleDelete = async (food) => {
        const confirmed = window.confirm(
            `Are you sure you want to deactivate ${food.name}?`
        );

        if (!confirmed) return;

        try {
            // Soft deactivation is safer than deleting a dish
            // that may be referenced by previous orders.
            await deleteFood(food.slug);
            await loadFoods();
        } catch {
            setError("Unable to remove this menu item.");
        }
    };

    return (
        <main className="admin-menu-page">

            <header className="admin-menu-header">
                <div>
                    <span>THE GRAND BOULEVARD / MANAGEMENT</span>
                    <h1>Food menu</h1>
                    <p>
                        Manage dishes, prices, descriptions
                        and availability.
                    </p>
                </div>

                <Link
                    to="/admin/menu/new"
                    className="admin-primary-button"
                >
                    Add new dish
                </Link>
            </header>

            <div className="admin-menu-toolbar">
                <input
                    type="search"
                    placeholder="Search menu items..."
                    value={search}
                    onChange={(event) =>
                        setSearch(event.target.value)
                    }
                />

                <span>{foods.length} displayed items</span>
            </div>

            {error && (
                <p className="admin-error" role="alert">
                    {error}
                </p>
            )}

            {loading ? (
                <p>Loading menu items...</p>
            ) : foods.length === 0 ? (
                <div className="admin-empty">
                    <h3>No menu items found.</h3>
                    <p>Try another search or add a new dish.</p>
                </div>
            ) : (
                <div className="admin-table-wrapper">
                    <table className="admin-menu-table">

                        <thead>
                            <tr>
                                <th>Dish</th>
                                <th>Category</th>
                                <th>Price</th>
                                <th>Availability</th>
                                <th>Featured</th>
                                <th>Actions</th>
                            </tr>
                        </thead>

                        <tbody>
                            {foods.map((food) => (
                                <tr key={food.id}>
                                    <td>
                                        <div className="admin-food-cell">
                                            <img
                                                src={food.image}
                                                alt=""
                                            />

                                            <div>
                                                <strong>{food.name}</strong>
                                                <small>{food.slug}</small>
                                            </div>
                                        </div>
                                    </td>

                                    <td>{food.category?.name}</td>

                                    <td>
                                        ₦{Number(food.price).toLocaleString("en-NG")}
                                    </td>

                                    <td>
                                        <span className={
                                            food.is_available
                                                ? "admin-status active"
                                                : "admin-status inactive"
                                        }>
                                            {food.is_available
                                                ? "Available"
                                                : "Unavailable"}
                                        </span>
                                    </td>

                                    <td>
                                        {food.is_featured ? "Yes" : "No"}
                                    </td>

                                    <td>
                                        <div className="admin-actions">
                                            <Link
                                                to={`/admin/menu/${food.slug}/edit`}
                                            >
                                                Edit
                                            </Link>

                                            <button
                                                onClick={() =>
                                                    handleDelete(food)
                                                }
                                            >
                                                Deactivate
                                            </button>
                                        </div>
                                    </td>
                                </tr>
                            ))}
                        </tbody>

                    </table>
                </div>
            )}

        </main>
    );
}

export default AdminFoodsPage;
