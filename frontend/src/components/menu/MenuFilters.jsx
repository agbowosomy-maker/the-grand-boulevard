function MenuFilters({
    categories,
    cuisines,
    filters,
    onChange,
    onReset,
}) {
    const updateFilter = (name, value) => {
        onChange({
            ...filters,
            [name]: value,
        });
    };

    return (
        <form
            className="menu-filters"
            onSubmit={(event) => event.preventDefault()}
        >

            <div className="filter-group">
                <label htmlFor="menu-category">
                    Food category
                </label>

                <select
                    id="menu-category"
                    value={filters.category}
                    onChange={(event) =>
                        updateFilter("category", event.target.value)
                    }
                >
                    <option value="">All categories</option>

                    {categories.map((category) => (
                        <option
                            key={category.id}
                            value={category.slug}
                        >
                            {category.name}
                        </option>
                    ))}
                </select>
            </div>

            <div className="filter-group">
                <label htmlFor="menu-cuisine">
                    Cuisine
                </label>

                <select
                    id="menu-cuisine"
                    value={filters.cuisine}
                    onChange={(event) =>
                        updateFilter("cuisine", event.target.value)
                    }
                >
                    <option value="">All cuisines</option>

                    {cuisines.map((cuisine) => (
                        <option
                            key={cuisine.id}
                            value={cuisine.slug}
                        >
                            {cuisine.name}
                        </option>
                    ))}
                </select>
            </div>

            <div className="filter-group">
                <label htmlFor="menu-min-price">
                    Minimum price (₦)
                </label>

                <input
                    id="menu-min-price"
                    type="number"
                    min="0"
                    value={filters.min_price}
                    onChange={(event) =>
                        updateFilter("min_price", event.target.value)
                    }
                    placeholder="Minimum"
                />
            </div>

            <div className="filter-group">
                <label htmlFor="menu-max-price">
                    Maximum price (₦)
                </label>

                <input
                    id="menu-max-price"
                    type="number"
                    min="0"
                    value={filters.max_price}
                    onChange={(event) =>
                        updateFilter("max_price", event.target.value)
                    }
                    placeholder="Maximum"
                />
            </div>

            <div className="filter-group">
                <label htmlFor="menu-sort">
                    Sort by
                </label>

                <select
                    id="menu-sort"
                    value={filters.ordering}
                    onChange={(event) =>
                        updateFilter("ordering", event.target.value)
                    }
                >
                    <option value="">Recommended</option>
                    <option value="name">Name: A–Z</option>
                    <option value="-name">Name: Z–A</option>
                    <option value="price">Price: Low to high</option>
                    <option value="-price">Price: High to low</option>
                    <option value="-created_at">Newest first</option>
                    <option value="preparation_time">
                        Quickest preparation
                    </option>
                </select>
            </div>

            <div className="filter-group filter-checkboxes">
                <label>
                    <input
                        type="checkbox"
                        checked={filters.is_vegetarian}
                        onChange={(event) =>
                            updateFilter(
                                "is_vegetarian",
                                event.target.checked
                            )
                        }
                    />
                    Vegetarian
                </label>

                <label>
                    <input
                        type="checkbox"
                        checked={filters.is_vegan}
                        onChange={(event) =>
                            updateFilter(
                                "is_vegan",
                                event.target.checked
                            )
                        }
                    />
                    Vegan
                </label>

                <label>
                    <input
                        type="checkbox"
                        checked={filters.is_gluten_free}
                        onChange={(event) =>
                            updateFilter(
                                "is_gluten_free",
                                event.target.checked
                            )
                        }
                    />
                    Gluten-free
                </label>
            </div>

            <button
                type="button"
                className="filter-reset"
                onClick={onReset}
            >
                Clear filters
            </button>

        </form>
    );
}

export default MenuFilters;