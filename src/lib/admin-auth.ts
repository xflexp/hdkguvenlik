import crypto from "crypto";
import { cookies } from "next/headers";
import { NextRequest } from "next/server";

export const ADMIN_SESSION_COOKIE = "hdk_admin_session";
const SESSION_TTL_SECONDS = 60 * 60 * 12; // 12 saat
const MIN_SECRET_LENGTH = 32;

function getSessionSecret(): string | null {
  const secret = process.env.ADMIN_SESSION_SECRET?.trim();
  if (!secret || secret.length < MIN_SECRET_LENGTH) {
    return null;
  }
  return secret;
}

function getPasswordHash(): string | null {
  const hash = process.env.ADMIN_PASSWORD_HASH?.trim();
  if (!hash || !hash.startsWith("scrypt:")) {
    return null;
  }
  return hash;
}

export function isAdminAuthConfigured(): boolean {
  return Boolean(getSessionSecret() && getPasswordHash());
}

/**
 * Verifies a plaintext password against a stored `scrypt:<saltHex>:<keyHex>` hash
 * using constant-time comparison.
 */
export function verifyAdminPassword(password: string): boolean {
  if (typeof password !== "string" || password.length === 0 || password.length > 256) {
    return false;
  }

  const stored = getPasswordHash();
  if (!stored) return false;

  const parts = stored.split(":");
  if (parts.length !== 3 || parts[0] !== "scrypt") {
    return false;
  }

  const [, saltHex, keyHex] = parts;
  if (!/^[a-f0-9]+$/i.test(saltHex) || !/^[a-f0-9]+$/i.test(keyHex)) {
    return false;
  }

  const expectedKey = Buffer.from(keyHex, "hex");
  if (expectedKey.length !== 64) {
    return false;
  }

  try {
    const derivedKey = crypto.scryptSync(password, Buffer.from(saltHex, "hex"), 64, {
      N: 16384,
      r: 8,
      p: 1,
    });
    return crypto.timingSafeEqual(derivedKey, expectedKey);
  } catch {
    return false;
  }
}

function signPayload(payloadB64: string, secret: string): string {
  return crypto.createHmac("sha256", secret).update(payloadB64).digest("base64url");
}

export function createSessionToken(): string | null {
  const secret = getSessionSecret();
  if (!secret) return null;

  const nowSec = Math.floor(Date.now() / 1000);
  const payload = {
    role: "admin",
    iat: nowSec,
    exp: nowSec + SESSION_TTL_SECONDS,
    jti: crypto.randomBytes(16).toString("hex"),
  };

  const payloadB64 = Buffer.from(JSON.stringify(payload), "utf8").toString("base64url");
  const sig = signPayload(payloadB64, secret);
  return `${payloadB64}.${sig}`;
}

export function verifySessionToken(token: string | undefined): boolean {
  if (!token || typeof token !== "string") return false;

  const secret = getSessionSecret();
  if (!secret) return false;

  const parts = token.split(".");
  if (parts.length !== 2) return false;

  const [payloadB64, providedSig] = parts;
  if (!payloadB64 || !providedSig) return false;

  const expectedSig = signPayload(payloadB64, secret);
  const providedBuf = Buffer.from(providedSig, "utf8");
  const expectedBuf = Buffer.from(expectedSig, "utf8");

  if (providedBuf.length !== expectedBuf.length) return false;
  if (!crypto.timingSafeEqual(providedBuf, expectedBuf)) return false;

  try {
    const decoded = JSON.parse(Buffer.from(payloadB64, "base64url").toString("utf8"));
    const nowSec = Math.floor(Date.now() / 1000);
    return (
      decoded &&
      decoded.role === "admin" &&
      typeof decoded.exp === "number" &&
      decoded.exp > nowSec
    );
  } catch {
    return false;
  }
}

export function isSecureCookieEnv(req?: NextRequest): boolean {
  if (req) {
    const proto = req.headers.get("x-forwarded-proto");
    if (proto === "https") return true;
    try {
      if (new URL(req.url).protocol === "https:") return true;
    } catch {
      // ignore URL parse error
    }
    const host = req.headers.get("host") || "";
    if (host.startsWith("localhost") || host.startsWith("127.0.0.1")) {
      return false;
    }
  }
  return process.env.NODE_ENV === "production";
}

export async function setAdminSessionCookie(token: string, req?: NextRequest): Promise<void> {
  const cookieStore = await cookies();
  cookieStore.set(ADMIN_SESSION_COOKIE, token, {
    httpOnly: true,
    secure: isSecureCookieEnv(req),
    sameSite: "lax",
    path: "/",
    maxAge: SESSION_TTL_SECONDS,
  });
}

export async function clearAdminSessionCookie(req?: NextRequest): Promise<void> {
  const cookieStore = await cookies();
  cookieStore.set(ADMIN_SESSION_COOKIE, "", {
    httpOnly: true,
    secure: isSecureCookieEnv(req),
    sameSite: "lax",
    path: "/",
    maxAge: 0,
  });
}

export function isAdminRequest(req: NextRequest): boolean {
  const token = req.cookies.get(ADMIN_SESSION_COOKIE)?.value;
  return verifySessionToken(token);
}

/**
 * Basic Origin check to protect cookie-authenticated state-changing endpoints against CSRF.
 */
export function isValidSameOrigin(req: NextRequest): boolean {
  const origin = req.headers.get("origin");
  if (!origin) return true; // Non-browser clients without Origin header

  const host = req.headers.get("x-forwarded-host") || req.headers.get("host");
  try {
    const originHost = new URL(origin).host;
    if (host && originHost === host) return true;

    const configuredSite = process.env.NEXT_PUBLIC_SITE_URL;
    if (configuredSite && new URL(configuredSite).host === originHost) {
      return true;
    }
  } catch {
    return false;
  }

  return false;
}
