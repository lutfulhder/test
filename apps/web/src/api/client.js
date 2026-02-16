import { unwrap } from "../utils/unwrap";

// Backend base URL (no /api). Example: http://localhost:3000
const BASE = import.meta.env.VITE_API_BASE_URL ?? "http://localhost:3000";

export const API_BASE = `${BASE}/api`;

export async function request(path, options = {}) {
  const res = await fetch(`${API_BASE}${path}`, {
    headers: { "Content-Type": "application/json", ...(options.headers ?? {}) },
    ...options,
  });

  const json = await res.json().catch(() => ({}));

  if (!res.ok) {
    throw new Error(json?.error || json?.message || `Request failed (${res.status})`);
  }

  return json;
}

export { unwrap };
