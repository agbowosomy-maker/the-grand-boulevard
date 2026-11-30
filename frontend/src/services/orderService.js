import api from "./api";

export async function createOrder(orderData) {
  const response = await api.post(
    "/orders/checkout/",
    orderData
  );

  return response.data;
}

export async function getCustomerOrders() {
  const response = await api.get("/orders/");

  return response.data;
}

export async function getOrder(reference) {
  const response = await api.get(
    `/orders/${reference}/`
  );

  return response.data;
}

export async function cancelOrder(reference) {
  const response = await api.post(
    `/orders/${reference}/cancel/`
  );

  return response.data;
}

export async function getAdminOrders(params = {}) {
  const response = await api.get(
    "/orders/manage/",
    { params }
  );

  return response.data;
}

export async function getAdminOrder(reference) {
  const response = await api.get(
    `/orders/manage/${reference}/`
  );

  return response.data;
}

export async function updateOrderStatus(reference, newStatus) {
  const response = await api.patch(
    `/orders/manage/${reference}/status/`,
    { status: newStatus }
  );

  return response.data;
}
