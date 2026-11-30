import api from "./api";

export const getHomepageData = async () => {
    const response = await api.get("/restaurant/homepage/");
    return response.data;
};