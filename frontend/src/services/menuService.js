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