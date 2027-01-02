import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";

const jsonResponse = (body, status = 200) =>
  new Response(JSON.stringify(body), {
    status,
    headers: { "Content-Type": "application/json" },
  });

describe("authenticated API client", () => {
  let api;
  let fetchMock;
  let storedValues;

  beforeEach(async () => {
    vi.resetModules();
    storedValues = new Map();
    fetchMock = vi.fn();
    vi.stubGlobal("window", { location: { hostname: "localhost" } });
    vi.stubGlobal("fetch", fetchMock);
    vi.stubGlobal("sessionStorage", {
      getItem: (key) => storedValues.get(key) ?? null,
      setItem: (key, value) => storedValues.set(key, value),
      removeItem: (key) => storedValues.delete(key),
    });
    api = await import("../src/lib/api.js");
  });

  afterEach(() => {
    vi.unstubAllGlobals();
  });

  it("attaches the saved Firebase ID token to protected GET requests", async () => {
    api.saveSession({ idToken: "test-id-token", refreshToken: "test-refresh" });
    fetchMock.mockResolvedValueOnce(
      jsonResponse({ data: [{ id: "farmer-1" }] }),
    );

    const records = await api.apiRequest("/farmers");

    expect(records).toEqual([{ id: "farmer-1" }]);
    const [url, options] = fetchMock.mock.calls[0];
    expect(url).toMatch(/\/api\/v1\/farmers$/);
    expect(options.headers.get("Authorization")).toBe("Bearer test-id-token");
  });

  it("sends JSON content type and payload for PATCH requests", async () => {
    api.saveSession({ idToken: "test-id-token", refreshToken: "test-refresh" });
    fetchMock.mockResolvedValueOnce(jsonResponse({ data: { id: "sale-1" } }));

    await api.apiRequest("/sales/sale-1", {
      method: "PATCH",
      body: JSON.stringify({ quantityKg: 25 }),
    });

    const [, options] = fetchMock.mock.calls[0];
    expect(options.method).toBe("PATCH");
    expect(options.headers.get("Content-Type")).toBe("application/json");
    expect(JSON.parse(options.body)).toEqual({ quantityKg: 25 });
  });

  it("treats a 204 DELETE response as successful with no body", async () => {
    api.saveSession({ idToken: "test-id-token", refreshToken: "test-refresh" });
    fetchMock.mockResolvedValueOnce(new Response(null, { status: 204 }));

    const result = await api.apiRequest("/employees/employee-1", {
      method: "DELETE",
    });

    expect(result).toBeNull();
    expect(fetchMock.mock.calls[0][1].method).toBe("DELETE");
  });

  it("refreshes an expired ID token and retries the protected request", async () => {
    api.saveSession({
      idToken: "expired-token",
      refreshToken: "refresh-token",
    });
    fetchMock
      .mockResolvedValueOnce(jsonResponse({ error: "Token expired" }, 401))
      .mockResolvedValueOnce(
        jsonResponse({
          data: {
            idToken: "fresh-token",
            refreshToken: "next-refresh-token",
            expiresIn: "3600",
            user: { uid: "user-1", role: "data_entry" },
          },
        }),
      )
      .mockResolvedValueOnce(jsonResponse({ data: { id: "production-1" } }));

    const result = await api.apiRequest("/production/production-1", {
      method: "PATCH",
      body: JSON.stringify({ batchNumber: "corrected-batch" }),
    });

    expect(result).toEqual({ id: "production-1" });
    expect(fetchMock).toHaveBeenCalledTimes(3);
    expect(fetchMock.mock.calls[1][0]).toMatch(/\/api\/v1\/auth\/refresh$/);
    expect(fetchMock.mock.calls[2][1].headers.get("Authorization")).toBe(
      "Bearer fresh-token",
    );
    expect(api.getSession().refreshToken).toBe("next-refresh-token");
  });

  it("exposes FastAPI detail text and status for a rejected forecast request", async () => {
    api.saveSession({ idToken: "test-id-token", refreshToken: "test-refresh" });
    fetchMock.mockResolvedValueOnce(
      jsonResponse({ detail: "This account is not approved for access." }, 403),
    );

    await expect(
      api.forecastRequest("/predict/yield", {
        method: "POST",
        body: JSON.stringify({ historyKg: [100, 120], periods: 1 }),
      }),
    ).rejects.toMatchObject({
      message: "This account is not approved for access.",
      status: 403,
    });
    expect(fetchMock.mock.calls[0][1].headers.get("Authorization")).toBe(
      "Bearer test-id-token",
    );
  });
});
