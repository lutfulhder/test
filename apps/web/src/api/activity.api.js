import { request } from "./client";

export const ActivityAPI = {
  list: (limit = 8) => request(`/activity?limit=${limit}`),
};
