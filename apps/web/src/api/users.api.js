import { request } from "./client";

export const UsersAPI = {
  list: (queryString) => request(`/users?${queryString}`),
  stats: () => request("/users/stats"),
  create: (body) => request("/users", { method: "POST", body: JSON.stringify(body) }),
  update: (id, body) => request(`/users/${id}`, { method: "PATCH", body: JSON.stringify(body) }),
  remove: (id) => request(`/users/${id}`, { method: "DELETE" }),
};
