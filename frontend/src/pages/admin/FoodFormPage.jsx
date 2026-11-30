import { useEffect, useState } from "react";
import { Link, useNavigate, useParams } from "react-router-dom";

import {
    getCategories,
    getCuisines,
    getFoodDetail,
    createFood,
    updateFood,
} from "../../services/menuService";

import "../../styles/admin-menu.css";

const initialForm = {
    name: "",
    description: "",
    category_id: "",
    cuisine_ids: [],
    price: "",
    ingredients: "",
    preparation_time: 20,
    spice_level: "mild",
    is_vegetarian: false,
    is_vegan: false,
    is_gluten_free: false,
    contains_nuts: false,
    is_available: true,
    is_featured: false,
    is_active: true,
};

function FoodFormPage() {
    const { slug } = useParams();
    const navigate = useNavigate();

    const editing = Boolean(slug);

    const [form, setForm] = useState(initialForm);
    const [categories, setCategories] = useState([]);
    const [cuisines, setCuisines] = useState([]);
    const [image, setImage] = useState(null);
    const [preview, setPreview] = useState("");
    const [loading, setLoading] = useState(editing);
    const [saving, setSaving] = useState(false);
    const [error, setError] = useState("");
    const [fieldErrors, setFieldErrors] = useState({});

    useEffect(() => {
        let active = true;

        const loadFormData = async () => {
            try {
                const [categoryData, cuisineData] = await Promise.all([
                    getCategories(),
                    getCuisines(),
                ]);

                if (!active) return;

                setCategories(categoryData.results || categoryData);
                setCuisines(cuisineData.results || cuisineData);

                if (editing) {
                    const food = await getFoodDetail(slug);

                    if (!active) return;

                    setForm({
                        name: food.name,
                        description: food.description,
                        category_id: food.category.id,
                        cuisine_ids: food.cuisines.map(
                            (cuisine) => cuisine.id
                        ),
                        price: food.price,
                        ingredients: food.ingredients || "",
                        preparation_time: food.preparation_time,
                        spice_level: food.spice_level,
                        is_vegetarian: food.is_vegetarian,
                        is_vegan: food.is_vegan,
                        is_gluten_free: food.is_gluten_free,
                        contains_nuts: food.contains_nuts,
                        is_available: food.is_available,
                        is_featured: food.is_featured,
                        is_active: food.is_active,
                    });

                    setPreview(food.image || "");
                }
            } catch {
                if (active) {
                    setError("Unable to load the form information.");
                }
            } finally {
                if (active) setLoading(false);
            }
        };

        loadFormData();

        return () => {
            active = false;
        };
    }, [editing, slug]);

    const handleChange = (event) => {
        const { name, value, type, checked } = event.target;

        setForm((previous) => ({
            ...previous,
            [name]: type === "checkbox" ? checked : value,
        }));
    };

    const handleCuisineChange = (event) => {
        const id = Number(event.target.value);

        setForm((previous) => {
            const exists = previous.cuisine_ids.includes(id);

            return {
                ...previous,
                cuisine_ids: exists
                    ? previous.cuisine_ids.filter(
                        (item) => item !== id
                    )
                    : [...previous.cuisine_ids, id],
            };
        });
    };

    const handleImageChange = (event) => {
        const file = event.target.files?.[0];

        if (!file) return;

        const allowedTypes = [
            "image/jpeg",
            "image/png",
            "image/webp",
        ];

        if (!allowedTypes.includes(file.type)) {
            setError("Choose a JPG, PNG or WEBP image.");
            return;
        }

        if (file.size > 5 * 1024 * 1024) {
            setError("The image must not exceed 5 MB.");
            return;
        }

        setError("");
        setImage(file);
        setPreview(URL.createObjectURL(file));
    };

    useEffect(() => {
        return () => {
            if (preview.startsWith("blob:")) {
                URL.revokeObjectURL(preview);
            }
        };
    }, [preview]);

    const handleSubmit = async (event) => {
        event.preventDefault();

        setSaving(true);
        setError("");
        setFieldErrors({});

        const formData = new FormData();

        Object.entries(form).forEach(([key, value]) => {
            if (key === "cuisine_ids") {
                value.forEach((id) => {
                    formData.append("cuisine_ids", id);
                });
            } else {
                formData.append(key, value);
            }
        });

        if (image) {
            formData.append("image", image);
        }

        try {
            if (editing) {
                await updateFood(slug, formData);
            } else {
                if (!image) {
                    setError("Please upload a food image.");
                    setSaving(false);
                    return;
                }

                await createFood(formData);
            }

            navigate("/admin/menu");
        } catch (err) {
            const responseData = err.response?.data;

            if (responseData && typeof responseData === "object") {
                setFieldErrors(responseData);
            }

            setError(
                "The food item could not be saved. Check the form and try again."
            );
        } finally {
            setSaving(false);
        }
    };

    if (loading) {
        return <p className="admin-loading">Loading form...</p>;
    }

    return (
        <main className="admin-menu-page">

            <header className="admin-menu-header">
                <div>
                    <span>THE GRAND BOULEVARD / MENU</span>

                    <h1>
                        {editing ? "Edit dish" : "Add a new dish"}
                    </h1>
                </div>

                <Link to="/admin/menu">
                    Back to food menu
                </Link>
            </header>

            {error && (
                <p className="admin-error" role="alert">
                    {error}
                </p>
            )}

            <form
                className="admin-food-form"
                onSubmit={handleSubmit}
            >

                <div className="admin-form-section">
                    <h2>Dish information</h2>

                    <label>
                        Food name
                        <input
                            name="name"
                            value={form.name}
                            onChange={handleChange}
                            required
                        />
                        {fieldErrors.name && (
                            <small>{fieldErrors.name}</small>
                        )}
                    </label>

                    <label>
                        Description
                        <textarea
                            name="description"
                            value={form.description}
                            onChange={handleChange}
                            rows="5"
                            required
                        />
                        {fieldErrors.description && (
                            <small>{fieldErrors.description}</small>
                        )}
                    </label>

                    <label>
                        Ingredients
                        <textarea
                            name="ingredients"
                            value={form.ingredients}
                            onChange={handleChange}
                            rows="4"
                        />
                    </label>
                </div>

                <div className="admin-form-section">
                    <h2>Category and cuisine</h2>

                    <label>
                        Category
                        <select
                            name="category_id"
                            value={form.category_id}
                            onChange={handleChange}
                            required
                        >
                            <option value="">Select category</option>

                            {categories.map((category) => (
                                <option
                                    key={category.id}
                                    value={category.id}
                                >
                                    {category.name}
                                </option>
                            ))}
                        </select>
                    </label>

                    <fieldset>
                        <legend>Cuisines</legend>

                        {cuisines.map((cuisine) => (
                            <label key={cuisine.id}>
                                <input
                                    type="checkbox"
                                    value={cuisine.id}
                                    checked={form.cuisine_ids.includes(
                                        cuisine.id
                                    )}
                                    onChange={handleCuisineChange}
                                />

                                {cuisine.name}
                            </label>
                        ))}
                    </fieldset>
                </div>

                <div className="admin-form-section">
                    <h2>Pricing and preparation</h2>

                    <label>
                        Price (NGN)
                        <input
                            type="number"
                            name="price"
                            min="0.01"
                            step="0.01"
                            value={form.price}
                            onChange={handleChange}
                            required
                        />
                    </label>

                    <label>
                        Preparation time (minutes)
                        <input
                            type="number"
                            name="preparation_time"
                            min="1"
                            max="600"
                            value={form.preparation_time}
                            onChange={handleChange}
                            required
                        />
                    </label>

                    <label>
                        Spice level
                        <select
                            name="spice_level"
                            value={form.spice_level}
                            onChange={handleChange}
                        >
                            <option value="mild">Mild</option>
                            <option value="medium">Medium</option>
                            <option value="hot">Hot</option>
                            <option value="extra_hot">Extra hot</option>
                        </select>
                    </label>
                </div>

                <div className="admin-form-section">
                    <h2>Food photograph</h2>

                    {preview && (
                        <img
                            src={preview}
                            alt="Food preview"
                            className="admin-image-preview"
                        />
                    )}

                    <label>
                        {editing ? "Replace image" : "Upload image"}
                        <input
                            type="file"
                            accept="image/jpeg,image/png,image/webp"
                            onChange={handleImageChange}
                            required={!editing}
                        />
                    </label>
                </div>

                <div className="admin-form-section">
                    <h2>Dietary information</h2>

                    {[
                        ["is_vegetarian", "Vegetarian"],
                        ["is_vegan", "Vegan"],
                        ["is_gluten_free", "Gluten-free"],
                        ["contains_nuts", "Contains nuts"],
                    ].map(([name, label]) => (
                        <label key={name} className="admin-checkbox">
                            <input
                                type="checkbox"
                                name={name}
                                checked={form[name]}
                                onChange={handleChange}
                            />

                            {label}
                        </label>
                    ))}
                </div>

                <div className="admin-form-section">
                    <h2>Menu visibility</h2>

                    {[
                        ["is_available", "Available for ordering"],
                        ["is_featured", "Featured dish"],
                        ["is_active", "Visible on the public menu"],
                    ].map(([name, label]) => (
                        <label key={name} className="admin-checkbox">
                            <input
                                type="checkbox"
                                name={name}
                                checked={form[name]}
                                onChange={handleChange}
                            />

                            {label}
                        </label>
                    ))}
                </div>

                <button
                    type="submit"
                    disabled={saving}
                    className="admin-primary-button"
                >
                    {saving
                        ? "Saving..."
                        : editing
                            ? "Save changes"
                            : "Create food item"}
                </button>

            </form>

        </main>
    );
}

export default FoodFormPage;