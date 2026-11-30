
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
