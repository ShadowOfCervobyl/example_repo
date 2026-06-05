import { afterEach, describe, expect, it, vi } from "vitest";

import { ApiError, apiFetch } from "@/lib/api";

describe("apiFetch", () => {
  afterEach(() => {
    vi.unstubAllGlobals();
  });

  it("returns data when the API responds with success", async () => {
    vi.stubGlobal(
      "fetch",
      vi.fn().mockResolvedValue({
        ok: true,
        status: 200,
        json: () => Promise.resolve({ success: true, data: { id: "1" } }),
      }),
    );

    await expect(apiFetch<{ id: string }>("/api/example")).resolves.toEqual({
      id: "1",
    });
  });

  it("throws ApiError when HTTP status is not ok", async () => {
    vi.stubGlobal(
      "fetch",
      vi.fn().mockResolvedValue({
        ok: false,
        status: 500,
        json: () => Promise.resolve({ success: false, error: "Server error" }),
      }),
    );

    await expect(apiFetch("/api/example")).rejects.toMatchObject({
      name: "ApiError",
      status: 500,
    });
  });

  it("throws ApiError when envelope reports success false", async () => {
    vi.stubGlobal(
      "fetch",
      vi.fn().mockResolvedValue({
        ok: true,
        status: 400,
        json: () =>
          Promise.resolve({
            success: false,
            error: "Bad request",
            code: "BAD_REQUEST",
          }),
      }),
    );

    await expect(apiFetch("/api/example")).rejects.toBeInstanceOf(ApiError);
  });
});
