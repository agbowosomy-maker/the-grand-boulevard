import { useEffect, useState } from "react";

import {
    getCategories,
    getCuisines,
    createCategory,
    updateCategory,
    createCuisine,
    updateCuisine,
} from "../services/menuService";

import "../styles/admin-menu.css";


function MenuTaxonomyPage() {
    const [categories, setCategories] = useState([]);
    const [cuisines, setCuisines] = useState([]);

    const [categoryName, setCategoryName] = useState("");
    const [categoryDescription, setCategoryDescription] = useState("");
    const [categoryOrder, setCategoryOrder] = useState(0);

    const [cuisineName, setCuisineName] = useState("");
    const [cuisineDescription, setCuisineDescription] = useState("");

    const [categoryImage, setCategoryImage] = useState(null);

    const [editingCategory, setEditingCategory] = useState(null);
    const [editingCuisine, setEditingCuisine] = useState(null);

    const [error, setError] = useState("");
    const [message, setMessage] = useState("");

       const loadData = async () => {
        try {
            const [categoryData, cuisineData] = await Promise.all([
                getCategories(),
                getCuisines(),
            ]);

            setCategories(categoryData.results || categoryData);
            setCuisines(cuisineData.results || cuisineData);
        } catch {
            setError("Unable to load categories and cuisines.");
        }
    };

    useEffect(() => {
        const fetchInitialData = async () => {
            try {
                const [categoryData, cuisineData] = await Promise.all([
                    getCategories(),
                    getCuisines(),
                ]);

                setCategories(categoryData.results || categoryData);
                setCuisines(cuisineData.results || cuisineData);
            } catch {
                setError("Unable to load categories and cuisines.");
            }
        };

        fetchInitialData();
    }, []);


    const saveCategory = async (event) => {
        event.preventDefault();

        setError("");
        setMessage("");

        const data = new FormData();

        data.append("name", categoryName);
        data.append("description", categoryDescription);
        data.append("display_order", categoryOrder);

        if (categoryImage) {
            data.append("image", categoryImage);
        }

        try {
            if (editingCategory) {
                await updateCategory(editingCategory.id, data);
            } else {
                await createCategory(data);
            }

            setCategoryName("");
            setCategoryDescription("");
            setCategoryOrder(0);
            setCategoryImage(null);
            setEditingCategory(null);

            setMessage("Category saved successfully.");

            await loadData();
        } catch (err) {
            setError(
                JSON.stringify(err.response?.data || "Category could not be saved.")
            );
        }
    };

    const saveCuisine = async (event) => {
        event.preventDefault();

        setError("");
        setMessage("");

        const data = {
            name: cuisineName,
            description: cuisineDescription,
        };

        try {
            if (editingCuisine) {
                await updateCuisine(editingCuisine.id, data);
            } else {
                await createCuisine(data);
            }

            setCuisineName("");
            setCuisineDescription("");
            setEditingCuisine(null);

            setMessage("Cuisine saved successfully.");

            await loadData();
        } catch (err) {
            setError(
                JSON.stringify(err.response?.data || "Cuisine could not be saved.")
            );
        }
    };

    const editCategory = (category) => {
        setEditingCategory(category);
        setCategoryName(category.name);
        setCategoryDescription(category.description || "");
        setCategoryOrder(category.display_order);
        setCategoryImage(null);
    };

    const editCuisine = (cuisine) => {
        setEditingCuisine(cuisine);
        setCuisineName(cuisine.name);
        setCuisineDescription(cuisine.description || "");
    };

    const toggleCategory = async (category) => {
        try {
            await updateCategory(category.id, {
                is_active: !category.is_active,
            });

            await loadData();
        } catch {
            setError("Unable to update category status.");
        }
    };

    const toggleCuisine = async (cuisine) => {
        try {
            await updateCuisine(cuisine.id, {
                is_active: !cuisine.is_active,
            });

            await loadData();
        } catch {
            setError("Unable to update cuisine status.");
        }
    };

    return (
        <main className="admin-menu-page">

            <header className="admin-menu-header">
                <div>
                    <span>THE GRAND BOULEVARD / MENU SETTINGS</span>
                    <h1>Categories & cuisines</h1>
                </div>
            </header>

            {error && (
                <p className="admin-error" role="alert">{error}</p>
            )}

            {message && (
                <p role="status">{message}</p>
            )}

            <div className="taxonomy-layout">

                <section className="admin-form-section">
                    <h2>
                        {editingCategory ? "Edit category" : "Add category"}
                    </h2>

                    <form onSubmit={saveCategory}>
                        <label>
                            Category name
                            <input
                                value={categoryName}
                                onChange={(event) =>
                                    setCategoryName(event.target.value)
                                }
                                required
                            />
                        </label>

                        <label>
                            Description
                            <textarea
                                value={categoryDescription}
                                onChange={(event) =>
                                    setCategoryDescription(event.target.value)
                                }
                            />
                        </label>

                        <label>
                            Display order
                            <input
                                type="number"
                                min="0"
                                value={categoryOrder}
                                onChange={(event) =>
                                    setCategoryOrder(event.target.value)
                                }
                            />
                        </label>

                        <label>
                            Category photograph
                            <input
                                type="file"
                                accept="image/jpeg,image/png,image/webp"
                                onChange={(event) =>
                                    setCategoryImage(event.target.files?.[0] || null)
                                }
                            />
                        </label>

                        <button className="admin-primary-button">
                            Save category
                        </button>
                    </form>

                    <h3>Existing categories</h3>

                    {categories.map((category) => (
                        <div className="taxonomy-item" key={category.id}>
                            <span>
                                {category.name}
                                {!category.is_active && " (Inactive)"}
                            </span>

                            <button onClick={() => editCategory(category)}>
                                Edit
                            </button>

                            <button onClick={() => toggleCategory(category)}>
                                {category.is_active ? "Deactivate" : "Activate"}
                            </button>
                        </div>
                    ))}
                </section>

                <section className="admin-form-section">
                    <h2>
                        {editingCuisine ? "Edit cuisine" : "Add cuisine"}
                    </h2>

                    <form onSubmit={saveCuisine}>
                        <label>
                            Cuisine name
                            <input
                                value={cuisineName}
                                onChange={(event) =>
                                    setCuisineName(event.target.value)
                                }
                                required
                            />
                        </label>

                        <label>
                            Description
                            <textarea
                                value={cuisineDescription}
                                onChange={(event) =>
                                    setCuisineDescription(event.target.value)
                                }
                            />
                        </label>

                        <button className="admin-primary-button">
                            Save cuisine
                        </button>
                    </form>

                    <h3>Existing cuisines</h3>

                    {cuisines.map((cuisine) => (
                        <div className="taxonomy-item" key={cuisine.id}>
                            <span>
                                {cuisine.name}
                                {!cuisine.is_active && " (Inactive)"}
                            </span>

                            <button onClick={() => editCuisine(cuisine)}>
                                Edit
                            </button>

                            <button onClick={() => toggleCuisine(cuisine)}>
                                {cuisine.is_active ? "Deactivate" : "Activate"}
                            </button>
                        </div>
                    ))}
                </section>

            </div>

        </main>
    );
}

export default MenuTaxonomyPage;