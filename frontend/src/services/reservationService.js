
import api from "./api";

export const getAvailableSlots = async (date) => {
  const response = await api.get("/reservations/slots/", {
    params: { date },
  });

  return response.data;
};

export const createReservation = async (reservationData) => {
  const response = await api.post(
    "/reservations/",
    reservationData
  );

  return response.data;
};

export const getMyReservations = async () => {
  const response = await api.get("/reservations/");
  return response.data;
};

export const getReservation = async (reference) => {
  const response = await api.get(
    `/reservations/${reference}/`
  );

  return response.data;
};

export const cancelReservation = async (reference) => {
  const response = await api.post(
    `/reservations/${reference}/cancel/`
  );

  return response.data;
};

export const getAdminReservations = async (params = {}) => {
  const response = await api.get(
    "/reservations/manage/",
    { params }
  );

  return response.data;
};

export const updateReservationStatus = async (
  reference,
  status
) => {
  const response = await api.patch(
    `/reservations/manage/${reference}/status/`,
    { status }
  );

  return response.data;
};

export const getAdminReservationSlots = async () => {
  const response = await api.get(
    "/reservations/manage/slots/"
  );

  return response.data;
};

export const createReservationSlot = async (slotData) => {
  const response = await api.post(
    "/reservations/manage/slots/",
    slotData
  );

  return response.data;
};

export const updateReservationSlot = async (id, slotData) => {
  const response = await api.patch(
    `/reservations/manage/slots/${id}/`,
    slotData
  );

  return response.data;
};
