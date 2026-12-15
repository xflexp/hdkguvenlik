import { NextRequest, NextResponse } from "next/server";
import { isAdminAuthConfigured, isAdminRequest } from "@/lib/admin-auth";

export async function GET(req: NextRequest) {
  return NextResponse.json(
    {
      authenticated: isAdminRequest(req),
      configured: isAdminAuthConfigured(),
    },
    {
      headers: {
        "Cache-Control": "no-store, max-age=0",
      },
    }
  );
}
