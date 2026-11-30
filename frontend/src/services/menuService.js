import api from "./api";

export const getCategories = async () => {
    const response = await api.get("/menu/categories/");
    return response.data;
};

export const getCuisines = async () => {
    const response = await api.get("/menu/cuisines/");
    return response.data;
};

export const getFoods = async (params = {}) => {
    const response = await api.get("/menu/foods/", {
        params,
    });

    return response.data;
};

export const getFeaturedFoods = async () => {
    const response = await api.get("/menu/foods/featured/");
    return response.data;
};

export const getSeasonalFoods = async () => {
    const response = await api.get("/menu/foods/seasonal/");
    return response.data;
};

export const getFoodDetail = async (slug) => {
    const response = await api.get(`/menu/foods/${slug}/`);
    return response.data;
};

export const createFood = async (formData) => {
    const response = await api.post(
        "/menu/foods/",
        formData
    );

    return response.data;
};

export const updateFood = async (slug, formData) => {
    const response = await api.patch(
        `/menu/foods/${slug}/`,
        formData
    );

    return response.data;
};

export const deleteFood = async (slug) => {
    const response = await api.delete(
        `/menu/foods/${slug}/`
    );

    return response.data;
};

export const createCategory = async (formData) => {
    const response = await api.post(
        "/menu/categories/",
        formData
    );

    return response.data;
};

export const updateCategory = async (id, formData) => {
    const response = await api.patch(
        `/menu/categories/${id}/`,
        formData
    );

    return response.data;
};

export const createCuisine = async (formData) => {
    const response = await api.post(
        "/menu/cuisines/",
        formData
    );

    return response.data;
};

export const updateCuisine = async (id, formData) => {
    const response = await api.patch(
        `/menu/cuisines/${id}/`,
        formData
    );

    return response.data;
};
