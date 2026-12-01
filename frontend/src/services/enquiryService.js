
import api from "./api";

export const enquiryService = {
  // Customer enquiries
  getCateringEnquiries: () =>
    api.get("/enquiries/catering/"),

  createCateringEnquiry: (data) =>
    api.post("/enquiries/catering/", data),

  getCateringEnquiry: (id) =>
    api.get(`/enquiries/catering/${id}/`),

  getPrivateEventEnquiries: () =>
    api.get("/enquiries/private-events/"),

  createPrivateEventEnquiry: (data) =>
    api.post("/enquiries/private-events/", data),

  getPrivateEventEnquiry: (id) =>
    api.get(`/enquiries/private-events/${id}/`),

  cancelEnquiry: (type, id) =>
    api.post(`/enquiries/${type}/${id}/cancel/`),

  // Administrator management
  getAdminCateringEnquiries: (params = {}) =>
    api.get("/enquiries/manage/catering/", { params }),

  updateAdminCateringEnquiry: (id, data) =>
    api.patch(`/enquiries/manage/catering/${id}/`, data),

  getAdminPrivateEventEnquiries: (params = {}) =>
    api.get("/enquiries/manage/private-events/", { params }),

  updateAdminPrivateEventEnquiry: (id, data) =>
    api.patch(`/enquiries/manage/private-events/${id}/`, data),
};

export default enquiryService;
