import { NextRequest } from "next/server";
import { describe, expect, it, vi } from "vitest";

const mocks = vi.hoisted(() => ({
  origin: vi.fn(),
  create: vi.fn(),
  aal2: vi.fn(),
  authorize: vi.fn(),
}));
vi.mock("server-only", () => ({}));
vi.mock("../../../../../lib/auth/http", async (load) => ({
  ...(await load()),
  isAllowedAuthSameOriginRead: mocks.origin,
}));
vi.mock("../../../../../lib/auth/assurance", () => ({
  hasCurrentAal2Session: mocks.aal2,
}));
vi.mock("../../../../../lib/authz/authorization-resolver", () => ({
  resolveCurrentUserAuthorizationWithClient: mocks.authorize,
}));
vi.mock("../../../../../lib/supabase/server", () => ({
  createSupabaseRouteHandlerClient: mocks.create,
}));

import { GET } from "./route";

const unitId = "aaaaaaaa-aaaa-4aaa-8aaa-aaaaaaaaaaaa";
const req = () =>
  new NextRequest(`http://127.0.0.1:3000/api/units/${unitId}/requests`, {
    headers: {
      Host: "127.0.0.1:3000",
      Origin: "http://127.0.0.1:3000",
      "Sec-Fetch-Site": "same-origin",
    },
  });

describe("M07 candidate API", () => {
  it("rejects malformed unit and query before creating a client", async () => {
    const invalid = await GET(req(), {
      params: Promise.resolve({ unitId: "bad" }),
    });
    const query = await GET(
      new NextRequest(`http://127.0.0.1:3000/api/units/${unitId}/requests?x=1`),
      { params: Promise.resolve({ unitId }) },
    );
    expect(invalid.status).toBe(400);
    expect(query.status).toBe(400);
    expect(mocks.create).not.toHaveBeenCalled();
  });

  it("fails closed even when session and candidate permission resolve", async () => {
    mocks.origin.mockReturnValue(true);
    mocks.create.mockReturnValue({});
    mocks.aal2.mockResolvedValue(true);
    mocks.authorize.mockResolvedValue({ serverResolved: true });
    const response = await GET(req(), { params: Promise.resolve({ unitId }) });
    expect(response.status).toBe(403);
    expect(mocks.authorize).toHaveBeenCalledTimes(2);
  });
});
