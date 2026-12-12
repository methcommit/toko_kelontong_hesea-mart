import { apiRequest } from "./client";

export const productsApi = {
  list: () => apiRequest("/products"),
  create: (payload) => apiRequest("/products", "POST", payload),
  update: (id, payload) => apiRequest(`/products/${id}`, "PUT", payload),
  remove: (id) => apiRequest(`/products/${id}`, "DELETE"),
};
