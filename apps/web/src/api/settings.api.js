import { request } from "./client";

export const SettingsAPI = {
  get: () => request("/settings"),
  patch: (body) => request("/settings", { method: "PATCH", body: JSON.stringify(body) }),
};
