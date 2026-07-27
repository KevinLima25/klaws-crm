import { NextResponse } from "next/server";

export async function GET() {
  return NextResponse.json(
    { error: { code: "NOT_IMPLEMENTED", message: "Conectar aos casos de uso oficiais." } },
    { status: 501 },
  );
}

export async function POST() {
  return NextResponse.json(
    { error: { code: "NOT_IMPLEMENTED", message: "Conectar aos casos de uso oficiais." } },
    { status: 501 },
  );
}
