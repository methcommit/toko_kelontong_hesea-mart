import { apiRequest } from "./client";

export const damagedApi = {
  list: () => apiRequest("/damaged"),
  create: (payload) => apiRequest("/damaged", "POST", payload),
};
