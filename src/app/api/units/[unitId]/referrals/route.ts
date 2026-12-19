import { NextResponse } from "next/server";

// Deliberately closed until the M08 permission matrix and M07 request linkage
// are homologated. No database role or policy is granted by this candidate.
function closed() {
  const response = NextResponse.json(
    { ok: false, code: "M08_NOT_HOMOLOGATED" },
    { status: 403 },
  );
  response.headers.set("Cache-Control", "no-store");
  response.headers.set("Vary", "Cookie, Origin");
  return response;
}

export async function GET() {
  return closed();
}

export async function POST() {
  return closed();
}

export async function PUT() {
  return closed();
}

export async function PATCH() {
  return closed();
}

export async function DELETE() {
  return closed();
}
