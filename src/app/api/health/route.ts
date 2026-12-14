export function GET() {
  return Response.json(
    {
      status: "alive",
      service: "sigs-web",
      checkedAt: new Date().toISOString(),
    },
    { headers: { "Cache-Control": "no-store" } },
  );
}
