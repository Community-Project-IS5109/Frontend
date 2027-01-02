const onVercel = window.location.hostname.endsWith(".vercel.app");
const apiBaseUrl = (
  onVercel
    ? "/api/v1"
    : (import.meta.env.VITE_API_BASE_URL ?? "http://localhost:4000/api/v1")
).replace(/\/$/, "");
const forecastBaseUrl = (
  onVercel
    ? "/forecast-api/api/v1"
    : (import.meta.env.VITE_FORECAST_API_BASE_URL ??
      "http://localhost:8000/api/v1")
).replace(/\/$/, "");

const SESSION_KEY = "forest-hill-session";
let refreshInProgress;

export function getSession() {
  try {
    return JSON.parse(sessionStorage.getItem(SESSION_KEY) ?? "null");
  } catch {
    sessionStorage.removeItem(SESSION_KEY);
    return null;
  }
}

export function saveSession(session) {
  sessionStorage.setItem(SESSION_KEY, JSON.stringify(session));
}

export function clearSession() {
  sessionStorage.removeItem(SESSION_KEY);
}

class ApiError extends Error {
  constructor(message, status, code) {
    super(message);
    this.status = status;
    this.code = code;
  }
}

async function request(baseUrl, path, options = {}) {
  const headers = new Headers(options.headers);
  if (options.body && !headers.has("Content-Type")) {
    headers.set("Content-Type", "application/json");
  }

  const response = await fetch(`${baseUrl}${path}`, { ...options, headers });
  if (response.status === 204) return null;

  const payload = await response.json().catch(() => ({}));
  if (!response.ok) {
    throw new ApiError(
      payload.error ?? payload.detail ?? `Request failed (${response.status}).`,
      response.status,
      payload.code ?? payload.detail,
    );
  }
  return payload.data ?? payload;
}

export function publicApiRequest(path, options = {}) {
  return request(apiBaseUrl, path, options);
}

async function refreshSession() {
  const currentSession = getSession();
  if (!currentSession?.refreshToken) {
    clearSession();
    throw new ApiError("Your session has expired. Please sign in again.", 401);
  }

  if (!refreshInProgress) {
    refreshInProgress = request(apiBaseUrl, "/auth/refresh", {
      method: "POST",
      body: JSON.stringify({ refreshToken: currentSession.refreshToken }),
    })
      .then((refreshed) => {
        saveSession(refreshed);
        return refreshed;
      })
      .catch((error) => {
        clearSession();
        throw error;
      })
      .finally(() => {
        refreshInProgress = null;
      });
  }

  return refreshInProgress;
}

async function authorizedRequest(baseUrl, path, options = {}) {
  const currentSession = getSession();
  if (!currentSession?.idToken) {
    throw new ApiError("Sign in before accessing Forest Hill Tea data.", 401);
  }

  const makeRequest = (idToken) => {
    const headers = new Headers(options.headers);
    headers.set("Authorization", `Bearer ${idToken}`);
    return request(baseUrl, path, { ...options, headers });
  };

  try {
    return await makeRequest(currentSession.idToken);
  } catch (error) {
    if (error.status !== 401) throw error;
    const refreshed = await refreshSession();
    return makeRequest(refreshed.idToken);
  }
}

export function apiRequest(path, options = {}) {
  return authorizedRequest(apiBaseUrl, path, options);
}

export function forecastRequest(path, options = {}) {
  return authorizedRequest(forecastBaseUrl, path, options);
}
