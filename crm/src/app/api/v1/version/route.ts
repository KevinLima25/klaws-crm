import { NextResponse } from "next/server"

export async function GET() {
  return NextResponse.json({
    version: "1.0.0-rc.1",
    build: process.env.NEXT_PUBLIC_BUILD_HASH ?? "development",
    timestamp: new Date().toISOString(),
  })
}
