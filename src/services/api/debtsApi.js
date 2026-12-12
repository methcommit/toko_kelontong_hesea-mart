import { apiRequest } from "./client";

export const debtsApi = {
  list: () => apiRequest("/debts"),
  create: (payload) => apiRequest("/debts", "POST", payload),
  update: (id, payload) => apiRequest(`/debts/${id}`, "PUT", payload),
};
