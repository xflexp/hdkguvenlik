import { NextRequest, NextResponse } from "next/server";
import {
  createSessionToken,
  isAdminAuthConfigured,
  isValidSameOrigin,
  setAdminSessionCookie,
  verifyAdminPassword,
} from "@/lib/admin-auth";
import { checkRateLimit, getClientIp } from "@/lib/rate-limit";

const LOGIN_MAX_ATTEMPTS = 5;
const LOGIN_WINDOW_MS = 15 * 60 * 1000; // 15 dakika

export async function POST(req: NextRequest) {
  if (!isValidSameOrigin(req)) {
    return NextResponse.json(
      { success: false, error: "Geçersiz istek kaynağı." },
      { status: 403 }
    );
  }

  const ip = getClientIp(req);
  const rl = checkRateLimit("admin-login", ip, LOGIN_MAX_ATTEMPTS, LOGIN_WINDOW_MS);
  if (!rl.allowed) {
    return NextResponse.json(
      {
        success: false,
        error: `Çok fazla başarısız giriş denemesi. Lütfen ${Math.ceil(rl.retryAfterSeconds / 60)} dakika sonra tekrar deneyin.`,
      },
      {
        status: 429,
        headers: { "Retry-After": String(rl.retryAfterSeconds) },
      }
    );
  }

  if (!isAdminAuthConfigured()) {
    return NextResponse.json(
      {
        success: false,
        error:
          "Yönetici kimlik doğrulaması henüz yapılandırılmamış. Sunucu ortam değişkenlerine ADMIN_SESSION_SECRET ve ADMIN_PASSWORD_HASH ekleyin.",
      },
      { status: 503 }
    );
  }

  try {
    const body = await req.json();
    const password = typeof body?.password === "string" ? body.password : "";

    if (!verifyAdminPassword(password)) {
      return NextResponse.json(
        { success: false, error: "Geçersiz yönetici parolası! Lütfen tekrar deneyin." },
        { status: 401 }
      );
    }

    const token = createSessionToken();
    if (!token) {
      return NextResponse.json(
        { success: false, error: "Oturum oluşturulamadı." },
        { status: 500 }
      );
    }

    await setAdminSessionCookie(token, req);
    return NextResponse.json({ success: true });
  } catch {
    return NextResponse.json(
      { success: false, error: "Geçersiz istek gövdesi." },
      { status: 400 }
    );
  }
}
