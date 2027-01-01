import { auth } from "./firebase";

const apiBaseUrl = (
  import.meta.env.VITE_API_BASE_URL ?? "http://localhost:4000/api/v1"
).replace(/\/$/, "");
const forecastBaseUrl = (
  import.meta.env.VITE_FORECAST_API_BASE_URL ?? "http://localhost:8000/api/v1"
).replace(/\/$/, "");

async function request(baseUrl, path, options = {}) {
  const headers = new Headers(options.headers);
  if (options.body && !headers.has("Content-Type")) {
    headers.set("Content-Type", "application/json");
  }

  const response = await fetch(`${baseUrl}${path}`, { ...options, headers });
  if (response.status === 204) return null;

  const payload = await response.json().catch(() => ({}));
  if (!response.ok) {
    throw new Error(payload.error ?? `Request failed (${response.status}).`);
  }
  return payload.data ?? payload;
}

export async function apiRequest(path, options = {}) {
  if (!auth?.currentUser) {
    throw new Error("Sign in before accessing Forest Hill Tea data.");
  }

  const token = await auth.currentUser.getIdToken();
  const headers = new Headers(options.headers);
  headers.set("Authorization", `Bearer ${token}`);
  return request(apiBaseUrl, path, { ...options, headers });
}

export function forecastRequest(path, options = {}) {
  return request(forecastBaseUrl, path, options);
}
