import { describe, expect, it } from "vitest";
import { GET, POST } from "./route";

describe("M08 referrals candidate API", () => {
  it("fails closed for list requests until institutional access is approved", async () => {
    const response = await GET();
    expect(response.status).toBe(403);
    expect(response.headers.get("cache-control")).toBe("no-store");
    expect(response.headers.get("vary")).toBe("Cookie, Origin");
    await expect(response.json()).resolves.toEqual({ ok: false });
  });

  it("fails closed for writes without processing referral data", async () => {
    const response = await POST();
    expect(response.status).toBe(403);
    expect(response.headers.get("cache-control")).toBe("no-store");
    expect(response.headers.get("vary")).toBe("Cookie, Origin");
    await expect(response.json()).resolves.toEqual({ ok: false });
  });

  it("does not consume or echo a submitted payload while the route is closed", async () => {
    const request = new Request("http://localhost/api/units/unit/referrals", {
      method: "POST",
      headers: { "content-type": "application/json" },
      body: JSON.stringify({
        beneficiaryId: "synthetic-beneficiary-id",
        reason: "synthetic test text",
      }),
    });

    const response = await Reflect.apply(POST, null, [request]);

    expect(response.status).toBe(403);
    await expect(response.json()).resolves.toEqual({ ok: false });
    expect(request.bodyUsed).toBe(false);
  });
});
