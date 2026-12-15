import crypto from "crypto";
import { NextRequest, NextResponse } from "next/server";
import { cookies } from "next/headers";
import {
  isAdminRequest,
  isSecureCookieEnv,
  isValidSameOrigin,
} from "@/lib/admin-auth";

const PREVIEW_COOKIE = "hdk_preview";
const PREVIEW_TTL_SECONDS = 60 * 60 * 24; // 24 saat
const MIN_PREVIEW_SECRET_LEN = 16;

function isValidPreviewToken(provided: unknown): boolean {
  const expected = process.env.PREVIEW_SECRET?.trim();
  if (!expected || expected.length < MIN_PREVIEW_SECRET_LEN) return false;
  if (typeof provided !== "string" || !provided) return false;

  const providedBuf = Buffer.from(provided, "utf8");
  const expectedBuf = Buffer.from(expected, "utf8");
  if (providedBuf.length !== expectedBuf.length) return false;
  return crypto.timingSafeEqual(providedBuf, expectedBuf);
}

export async function GET(request: NextRequest) {
  const { searchParams } = new URL(request.url);
  const action = searchParams.get("action");
  const cookieStore = await cookies();

  if (action === "disable") {
    cookieStore.delete(PREVIEW_COOKIE);
    return NextResponse.redirect(new URL("/", request.url));
  }

  const token = searchParams.get("preview");
  if (isAdminRequest(request) || isValidPreviewToken(token)) {
    cookieStore.set(PREVIEW_COOKIE, "granted", {
      path: "/",
      maxAge: PREVIEW_TTL_SECONDS,
      httpOnly: true,
      secure: isSecureCookieEnv(request),
      sameSite: "lax",
    });
    return NextResponse.redirect(new URL("/", request.url));
  }

  return NextResponse.json({ error: "Yetkisiz önizleme isteği." }, { status: 401 });
}

export async function POST(request: NextRequest) {
  if (!isValidSameOrigin(request)) {
    return NextResponse.json({ error: "Geçersiz istek kaynağı." }, { status: 403 });
  }

  try {
    const body = await request.json();
    const cookieStore = await cookies();

    if (body?.action === "disable") {
      cookieStore.delete(PREVIEW_COOKIE);
      return NextResponse.json({ success: true, mode: "disabled" });
    }

    if (body?.action === "enable") {
      if (!isAdminRequest(request) && !isValidPreviewToken(body?.preview)) {
        return NextResponse.json(
          { error: "Yetkisiz önizleme isteği." },
          { status: 401 }
        );
      }

      cookieStore.set(PREVIEW_COOKIE, "granted", {
        path: "/",
        maxAge: PREVIEW_TTL_SECONDS,
        httpOnly: true,
        secure: isSecureCookieEnv(request),
        sameSite: "lax",
      });
      return NextResponse.json({ success: true, mode: "granted" });
    }

    return NextResponse.json({ error: "Geçersiz istek." }, { status: 400 });
  } catch {
    return NextResponse.json({ error: "İstek işlenemedi." }, { status: 400 });
  }
}
