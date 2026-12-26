import { renderToStaticMarkup } from "react-dom/server";
import { expect, it, vi } from "vitest";
import UnitLayout from "./layout";

vi.mock("next/navigation", () => ({
  usePathname: vi.fn(
    () => "/workspace/units/aaaaaaaa-aaaa-4aaa-8aaa-aaaaaaaaaaaa/requests",
  ),
}));

it("provides accessible navigation to unit workspace routes", async () => {
  const html = renderToStaticMarkup(
    await UnitLayout({
      params: Promise.resolve({
        unitId: "aaaaaaaa-aaaa-4aaa-8aaa-aaaaaaaaaaaa",
      }),
      children: "Conteúdo",
    }),
  );
  for (const route of [
    "/workspace/units",
    "/workspace/beneficiaries",
    "/services",
    "/contact-channels",
    "/categories",
    "/queue",
    "/reception",
    "/requests",
    "/referrals",
    "/departments",
  ])
    expect(html).toContain(route);
  expect(html).toContain('aria-label="Navegação da unidade"');
  expect(html).toContain("focus-visible:ring-2");
  expect(html.match(/aria-current="page"/g)).toHaveLength(1);
  expect(html).toContain(
    'href="/workspace/units/aaaaaaaa-aaaa-4aaa-8aaa-aaaaaaaaaaaa/requests"',
  );
  expect(html).toContain("bg-emerald-900 text-white");
});

it("does not create scoped links from invalid unit identifiers", async () => {
  const html = renderToStaticMarkup(
    await UnitLayout({
      params: Promise.resolve({ unitId: "invalid" }),
      children: "Conteúdo",
    }),
  );
  expect(html).toBe("Conteúdo");
});
