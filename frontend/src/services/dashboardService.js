
import api from "./api";

export const dashboardService = {
  getDashboard: (days = 30) =>
    api.get("/dashboard/", {
      params: { days },
    }),
};

export default dashboardService;
