import { useEffect, useState } from "react";
import { useSearchParams } from "react-router-dom";

import {
    getCategories,
    getCuisines,
    getFoods,
} from "../services/menuService";

import MenuFilters from "../components/menu/MenuFilters";
import MenuGrid from "../components/menu/MenuGrid";
import MenuPagination from "../components/menu/MenuPagination";

import "../styles/menu.css";

function MenuPage() {
    const [searchParams] = useSearchParams();

    const initialFilters = {
        search: "",
        category: searchParams.get("category") || "",
        cuisine: "",
        min_price: "",
        max_price: "",
        ordering: "",
        is_vegetarian: false,
        is_vegan: false,
        is_gluten_free: false,
    };

    const [foods, setFoods] = useState([]);
    const [categories, setCategories] = useState([]);
    const [cuisines, setCuisines] = useState([]);

    const [filters, setFilters] = useState(initialFilters);
    const [searchInput, setSearchInput] = useState("");

    const [currentPage, setCurrentPage] = useState(1);
    const [count, setCount] = useState(0);

    const [loading, setLoading] = useState(true);
    const [error, setError] = useState("");

    const pageSize = 12;

    useEffect(() => {
        const loadMenuOptions = async () => {
            try {
                const [categoryData, cuisineData] = await Promise.all([
                    getCategories(),
                    getCuisines(),
                ]);

                setCategories(categoryData.results || categoryData);
                setCuisines(cuisineData.results || cuisineData);
            } catch {
                setError("We couldn't load the menu categories.");
            }
        };

        loadMenuOptions();
    }, []);

    useEffect(() => {
        const loadFoods = async () => {
            setLoading(true);
            setError("");

            try {
                const params = {
                    page: currentPage,
                    page_size: pageSize,
                };

                Object.entries(filters).forEach(([key, value]) => {
                    if (value !== "" && value !== false) {
                        params[key] = value;
                    }
                });

                const data = await getFoods(params);

                setFoods(data.results || []);
                setCount(data.count ?? data.length ?? 0);
            } catch {
                setError("We couldn't load the food menu. Please try again.");
                setFoods([]);
            } finally {
                setLoading(false);
            }
        };

        loadFoods();
    }, [filters, currentPage]);

    const handleFilterChange = (nextFilters) => {
        setFilters(nextFilters);
        setCurrentPage(1);
    };

    const handleSearch = (event) => {
        event.preventDefault();

        setFilters((previous) => ({
            ...previous,
            search: searchInput.trim(),
        }));

        setCurrentPage(1);
    };

    const resetFilters = () => {
        setFilters(initialFilters);
        setSearchInput("");
        setCurrentPage(1);
    };

    return (
        <main className="menu-page">

            <section className="menu-hero">
                <span>THE GRAND BOULEVARD</span>

                <h1>
                    A menu worth
                    <br />
                    <em>taking your time over.</em>
                </h1>

                <p>
                    From familiar favourites to flavours inspired
                    by kitchens around the world, find something
                    you'll love.
                </p>
            </section>

            <section className="menu-main section-padding">

                <div className="menu-intro">
                    <div>
                        <span>EXPLORE OUR KITCHEN</span>
                        <h2>Our Menu</h2>
                    </div>

                    <p>
                        Browse our dishes, explore different cuisines
                        and find something for your next meal.
                    </p>
                </div>

                <form
                    className="menu-search"
                    onSubmit={handleSearch}
                >
                    <input
                        type="search"
                        placeholder="Search dishes, ingredients or flavours..."
                        value={searchInput}
                        onChange={(event) =>
                            setSearchInput(event.target.value)
                        }
                    />

                    <button type="submit">
                        Search
                    </button>
                </form>

                <MenuFilters
                    categories={categories}
                    cuisines={cuisines}
                    filters={filters}
                    onChange={handleFilterChange}
                    onReset={resetFilters}
                />

                {error && (
                    <p className="menu-error" role="alert">
                        {error}
                    </p>
                )}

                <div className="menu-results-heading">
                    <h3>Discover something delicious.</h3>

                    {!loading && (
                        <span>{count} dishes found</span>
                    )}
                </div>

                <MenuGrid
                    foods={foods}
                    loading={loading}
                />

                {!loading && !error && (
                    <MenuPagination
                        count={count}
                        currentPage={currentPage}
                        pageSize={pageSize}
                        onPageChange={setCurrentPage}
                    />
                )}

            </section>
        </main>
    );
}

export default MenuPage;
