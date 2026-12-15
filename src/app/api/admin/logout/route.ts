import { NextRequest, NextResponse } from "next/server";
import { clearAdminSessionCookie, isValidSameOrigin } from "@/lib/admin-auth";

export async function POST(req: NextRequest) {
  if (!isValidSameOrigin(req)) {
    return NextResponse.json(
      { success: false, error: "Geçersiz istek kaynağı." },
      { status: 403 }
    );
  }

  await clearAdminSessionCookie(req);
  return NextResponse.json({ success: true });
}
