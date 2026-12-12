import { apiRequest } from "./client";

export const salesApi = {
  list: () => apiRequest("/sales"),
  create: (payload) => apiRequest("/sales", "POST", payload),
};
