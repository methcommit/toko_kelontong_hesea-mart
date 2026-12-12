import { apiRequest } from "./client";

export const ordersApi = {
  list: () => apiRequest("/orders"),
  create: (payload) => apiRequest("/orders", "POST", payload),
  updateStatus: (id, payload) =>
    apiRequest(`/orders/${id}/status`, "PATCH", payload),
};
