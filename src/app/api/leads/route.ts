import { NextRequest, NextResponse } from "next/server";
import crypto from "crypto";
import fs from "fs/promises";
import path from "path";
import os from "os";
import initialLeadsData from "@/data/leads.json";
import { sendPushNotification } from "@/lib/send-notification";
import { isAdminRequest, isValidSameOrigin } from "@/lib/admin-auth";
import { checkRateLimit, getClientIp } from "@/lib/rate-limit";

const ALLOWED_STATUSES = [
  "Beklemede",
  "Arandı",
  "Keşif Planlandı",
  "Montaj Tamamlandı",
  "İptal",
] as const;

type LeadStatus = (typeof ALLOWED_STATUSES)[number];

interface Lead {
  id: string;
  fullName: string;
  phone: string;
  location: string;
  propertyType: string;
  systemType: string;
  cameraCount: string;
  notes?: string;
  status: LeadStatus;
  createdAt: string;
  source?: string;
}

const MAX_BODY_BYTES = 32 * 1024; // 32 KB
const LEAD_RATE_LIMIT_MAX = 8;
const LEAD_RATE_LIMIT_WINDOW_MS = 10 * 60 * 1000; // 10 dakika

function isAllowedStatus(value: unknown): value is LeadStatus {
  return typeof value === "string" && (ALLOWED_STATUSES as readonly string[]).includes(value);
}

function sanitizeSingleLine(value: unknown, maxLen: number): string {
  if (typeof value !== "string") return "";
  return value.replace(/[\r\n\t\0-\x1f\x7f]+/g, " ").trim().slice(0, maxLen);
}

function sanitizeMultiLine(value: unknown, maxLen: number): string {
  if (typeof value !== "string") return "";
  return value.replace(/[\0-\x08\x0b\x0c\x0e-\x1f\x7f]+/g, "").trim().slice(0, maxLen);
}

function isValidPhone(phone: string): boolean {
  if (!/^[0-9+\-()\s]{7,30}$/.test(phone)) return false;
  const digits = phone.replace(/\D/g, "");
  return digits.length >= 10 && digits.length <= 15;
}

async function verifyTurnstileIfEnabled(token: unknown, ip: string): Promise<boolean> {
  const secret = process.env.TURNSTILE_SECRET_KEY?.trim();
  if (!secret) return true; // Yapılandırılmadıysa atla
  if (typeof token !== "string" || !token.trim()) return false;

  try {
    const res = await fetch("https://challenges.cloudflare.com/turnstile/v0/siteverify", {
      method: "POST",
      headers: { "Content-Type": "application/x-www-form-urlencoded" },
      body: new URLSearchParams({
        secret,
        response: token.trim(),
        remoteip: ip,
      }),
      signal: AbortSignal.timeout(5000),
    });
    const data = await res.json();
    return Boolean(data?.success);
  } catch (err) {
    console.error("[Turnstile Verification Error]", err);
    return false;
  }
}

function unauthorizedResponse() {
  return NextResponse.json(
    { success: false, error: "Bu işlem için yönetici girişi gereklidir." },
    { status: 401, headers: { "Cache-Control": "no-store" } }
  );
}

// Global in-memory cache to retain leads within the runtime process
declare global {
  var _hdkLeadsMemory: Lead[] | undefined;
}

const isServerless = Boolean(
  process.env.VERCEL ||
    process.env.AWS_LAMBDA_FUNCTION_NAME ||
    process.env.NODE_ENV === "production"
);

const DATA_FILE = isServerless
  ? path.join(os.tmpdir(), "leads.json")
  : path.join(process.cwd(), "src", "data", "leads.json");

async function getLeadsFromKv(): Promise<Lead[] | null> {
  const kvUrl = process.env.KV_REST_API_URL || process.env.UPSTASH_REDIS_REST_URL;
  const kvToken = process.env.KV_REST_API_TOKEN || process.env.UPSTASH_REDIS_REST_TOKEN;
  if (!kvUrl || !kvToken) return null;

  try {
    const res = await fetch(`${kvUrl}/get/hdk_leads`, {
      headers: { Authorization: `Bearer ${kvToken}` },
      cache: "no-store",
    });
    const data = await res.json();
    if (data?.result) {
      return typeof data.result === "string" ? JSON.parse(data.result) : data.result;
    }
  } catch (err) {
    console.warn("[KV Read Warning]", err);
  }
  return null;
}

async function saveLeadsToKv(leads: Lead[]): Promise<boolean> {
  const kvUrl = process.env.KV_REST_API_URL || process.env.UPSTASH_REDIS_REST_URL;
  const kvToken = process.env.KV_REST_API_TOKEN || process.env.UPSTASH_REDIS_REST_TOKEN;
  if (!kvUrl || !kvToken) return false;

  try {
    await fetch(`${kvUrl}/set/hdk_leads`, {
      method: "POST",
      headers: {
        Authorization: `Bearer ${kvToken}`,
        "Content-Type": "application/json",
      },
      body: JSON.stringify(leads),
    });
    return true;
  } catch (err) {
    console.warn("[KV Write Warning]", err);
    return false;
  }
}

async function getLeads(): Promise<Lead[]> {
  const kvLeads = await getLeadsFromKv();
  if (kvLeads && Array.isArray(kvLeads)) {
    globalThis._hdkLeadsMemory = kvLeads;
    return kvLeads;
  }

  if (globalThis._hdkLeadsMemory && Array.isArray(globalThis._hdkLeadsMemory)) {
    return globalThis._hdkLeadsMemory;
  }

  try {
    const data = await fs.readFile(DATA_FILE, "utf-8");
    const parsed = JSON.parse(data) as Lead[];
    globalThis._hdkLeadsMemory = parsed;
    return parsed;
  } catch {
    const fallback = Array.isArray(initialLeadsData) ? (initialLeadsData as Lead[]) : [];
    globalThis._hdkLeadsMemory = fallback;

    try {
      const dir = path.dirname(DATA_FILE);
      await fs.mkdir(dir, { recursive: true });
      await fs.writeFile(DATA_FILE, JSON.stringify(fallback, null, 2), "utf-8");
    } catch {
      // Ignore read-only or disk errors in serverless
    }

    return fallback;
  }
}

async function saveLeads(leads: Lead[]): Promise<void> {
  globalThis._hdkLeadsMemory = leads;
  await saveLeadsToKv(leads);

  try {
    const dir = path.dirname(DATA_FILE);
    await fs.mkdir(dir, { recursive: true });
    await fs.writeFile(DATA_FILE, JSON.stringify(leads, null, 2), "utf-8");
  } catch {
    if (!DATA_FILE.startsWith(os.tmpdir())) {
      try {
        const tmpFile = path.join(os.tmpdir(), "leads.json");
        await fs.writeFile(tmpFile, JSON.stringify(leads, null, 2), "utf-8");
      } catch (tmpErr) {
        console.warn("[Storage Fallback Warning] Leads retained in memory:", tmpErr);
      }
    }
  }
}

// GET: List all leads (ADMIN ONLY)
export async function GET(req: NextRequest) {
  if (!isAdminRequest(req)) {
    return unauthorizedResponse();
  }

  try {
    const { searchParams } = new URL(req.url);
    const status = searchParams.get("status");
    const search = sanitizeSingleLine(searchParams.get("search"), 100).toLowerCase();

    let leads = await getLeads();

    if (status && status !== "all") {
      if (!isAllowedStatus(status)) {
        return NextResponse.json(
          { success: false, error: "Geçersiz durum filtresi." },
          { status: 400 }
        );
      }
      leads = leads.filter((l) => l.status === status);
    }

    if (search) {
      leads = leads.filter(
        (l) =>
          l.fullName.toLowerCase().includes(search) ||
          l.phone.includes(search) ||
          l.location.toLowerCase().includes(search) ||
          l.systemType.toLowerCase().includes(search)
      );
    }

    leads.sort((a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime());

    return NextResponse.json(
      { success: true, count: leads.length, leads },
      { headers: { "Cache-Control": "no-store, max-age=0" } }
    );
  } catch (error) {
    console.error("[GET /api/leads Error]", error);
    return NextResponse.json(
      { success: false, error: "Kayıtlar alınırken bir hata oluştu." },
      { status: 500 }
    );
  }
}

// POST: Create a new lead (public, rate-limited & validated) or send test push (ADMIN ONLY)
export async function POST(req: NextRequest) {
  if (!isValidSameOrigin(req)) {
    return NextResponse.json(
      { success: false, error: "Geçersiz istek kaynağı." },
      { status: 403 }
    );
  }

  const contentLength = Number(req.headers.get("content-length") || "0");
  if (contentLength > MAX_BODY_BYTES) {
    return NextResponse.json(
      { success: false, error: "İstek boyutu sınırı aşıldı." },
      { status: 413 }
    );
  }

  try {
    const rawText = await req.text();
    if (Buffer.byteLength(rawText, "utf8") > MAX_BODY_BYTES) {
      return NextResponse.json(
        { success: false, error: "İstek boyutu sınırı aşıldı." },
        { status: 413 }
      );
    }

    let body: Record<string, unknown>;
    try {
      const parsed = JSON.parse(rawText);
      if (!parsed || typeof parsed !== "object" || Array.isArray(parsed)) {
        return NextResponse.json(
          { success: false, error: "Geçersiz veri formatı." },
          { status: 400 }
        );
      }
      body = parsed as Record<string, unknown>;
    } catch {
      return NextResponse.json(
        { success: false, error: "Geçersiz JSON verisi." },
        { status: 400 }
      );
    }

    // Test bildirimi (SADECE YÖNETİCİ)
    if (body.isTest) {
      if (!isAdminRequest(req)) {
        return unauthorizedResponse();
      }
      const notifyRes = await sendPushNotification({
        title: "HDK Güvenlik CRM - Test Bildirimi",
        message: "Push bildirim servisi başarıyla test edildi!",
        url: "https://hdkguvenlik.com/admin",
      });
      return NextResponse.json({
        success: true,
        message: "Test bildirimi işlendi!",
        details: notifyRes.details,
      });
    }

    // Hız sınırlama (Spam/Flood koruması)
    const ip = getClientIp(req);
    const rl = checkRateLimit("leads-post", ip, LEAD_RATE_LIMIT_MAX, LEAD_RATE_LIMIT_WINDOW_MS);
    if (!rl.allowed) {
      return NextResponse.json(
        {
          success: false,
          error: "Çok fazla talep gönderdiniz. Lütfen birkaç dakika sonra tekrar deneyin veya telefonla ulaşın.",
        },
        {
          status: 429,
          headers: { "Retry-After": String(rl.retryAfterSeconds) },
        }
      );
    }

    // Opsiyonel Cloudflare Turnstile doğrulaması (TURNSTILE_SECRET_KEY tanımlıysa aktif)
    const turnstileOk = await verifyTurnstileIfEnabled(body.turnstileToken, ip);
    if (!turnstileOk) {
      return NextResponse.json(
        { success: false, error: "Güvenlik doğrulaması başarısız oldu. Lütfen tekrar deneyin." },
        { status: 400 }
      );
    }

    // Sıkı girdi doğrulaması ve temizleme
    const fullName = sanitizeSingleLine(body.fullName, 120);
    const phone = sanitizeSingleLine(body.phone, 30);

    if (fullName.length < 2 || !phone) {
      return NextResponse.json(
        { success: false, error: "Ad Soyad (en az 2 karakter) ve Telefon alanları zorunludur." },
        { status: 400 }
      );
    }

    if (!isValidPhone(phone)) {
      return NextResponse.json(
        { success: false, error: "Lütfen geçerli bir telefon numarası giriniz." },
        { status: 400 }
      );
    }

    const leads = await getLeads();

    const newLead: Lead = {
      id: `lead-${Date.now()}-${crypto.randomBytes(4).toString("hex")}`,
      fullName,
      phone,
      location: sanitizeSingleLine(body.location, 150) || "Amasya (Belirtilmedi)",
      propertyType: sanitizeSingleLine(body.propertyType, 100) || "Ev / Daire",
      systemType:
        sanitizeSingleLine(body.systemType, 150) ||
        "8 Kameralı AHD Set (28.000 ₺ - En Çok Satan)",
      cameraCount: sanitizeSingleLine(body.cameraCount, 100) || "8 Kameralı Set",
      notes: sanitizeMultiLine(body.notes, 2000),
      status: "Beklemede",
      createdAt: new Date().toISOString(),
      source: sanitizeSingleLine(body.source, 80) || "Keşif Formu",
    };

    leads.unshift(newLead);
    try {
      await saveLeads(leads);
    } catch (saveErr) {
      console.warn("[Save Warning - Non-blocking]:", saveErr);
    }

    // OneSignal / ntfy bildirim gönder (PII sızıntısını önlemek için özet içerik)
    sendPushNotification({
      title: "Yeni Keşif Talebi Alındı",
      message: `${newLead.location} - ${newLead.systemType} (${newLead.source}). Detaylar için yönetim panelini açın.`,
      url: "https://hdkguvenlik.com/admin",
      data: {
        leadId: newLead.id,
        location: newLead.location,
      },
    }).catch((err) => console.error("Push notification error:", err));

    // WhatsApp AI Asistanı webhook'u (yalnızca paylaşımlı gizli token tanımlıysa çağrılır)
    const webhookSecret = process.env.WHATSAPP_WEBHOOK_SECRET?.trim();
    const webhookUrl =
      process.env.WHATSAPP_WEBHOOK_URL?.trim() ||
      (!process.env.VERCEL ? "http://127.0.0.1:3001/send-lead" : "");

    if (webhookSecret && webhookUrl) {
      fetch(webhookUrl, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          "x-webhook-secret": webhookSecret,
        },
        body: JSON.stringify(newLead),
        signal: AbortSignal.timeout(3000),
      }).catch(() => {
        // Bot aktif değilse sessizce devam et
      });
    }

    return NextResponse.json({ success: true, id: newLead.id }, { status: 201 });
  } catch (error) {
    console.error("[POST /api/leads Error]", error);
    return NextResponse.json(
      { success: false, error: "Talep kaydedilirken bir hata oluştu." },
      { status: 500 }
    );
  }
}

// PATCH: Update lead status or notes (ADMIN ONLY)
export async function PATCH(req: NextRequest) {
  if (!isValidSameOrigin(req)) {
    return NextResponse.json(
      { success: false, error: "Geçersiz istek kaynağı." },
      { status: 403 }
    );
  }

  if (!isAdminRequest(req)) {
    return unauthorizedResponse();
  }

  try {
    const body = await req.json();
    const id = sanitizeSingleLine(body?.id, 100);
    const { status, notes } = body ?? {};

    if (!id) {
      return NextResponse.json(
        { success: false, error: "Lead ID gereklidir." },
        { status: 400 }
      );
    }

    if (status !== undefined && !isAllowedStatus(status)) {
      return NextResponse.json(
        { success: false, error: "Geçersiz talep durumu." },
        { status: 400 }
      );
    }

    if (notes !== undefined && typeof notes !== "string") {
      return NextResponse.json(
        { success: false, error: "Not alanı metin olmalıdır." },
        { status: 400 }
      );
    }

    const leads = await getLeads();
    const index = leads.findIndex((l) => l.id === id);

    if (index === -1) {
      return NextResponse.json(
        { success: false, error: "Kayıt bulunamadı." },
        { status: 404 }
      );
    }

    if (status !== undefined) leads[index].status = status;
    if (notes !== undefined) leads[index].notes = sanitizeMultiLine(notes, 2000);

    await saveLeads(leads);

    return NextResponse.json({ success: true, lead: leads[index] });
  } catch (error) {
    console.error("[PATCH /api/leads Error]", error);
    return NextResponse.json(
      { success: false, error: "Kayıt güncellenirken bir hata oluştu." },
      { status: 500 }
    );
  }
}

// DELETE: Delete a lead (ADMIN ONLY)
export async function DELETE(req: NextRequest) {
  if (!isValidSameOrigin(req)) {
    return NextResponse.json(
      { success: false, error: "Geçersiz istek kaynağı." },
      { status: 403 }
    );
  }

  if (!isAdminRequest(req)) {
    return unauthorizedResponse();
  }

  try {
    const { searchParams } = new URL(req.url);
    const id = sanitizeSingleLine(searchParams.get("id"), 100);

    if (!id) {
      return NextResponse.json(
        { success: false, error: "Lead ID gereklidir." },
        { status: 400 }
      );
    }

    let leads = await getLeads();
    const initialLength = leads.length;
    leads = leads.filter((l) => l.id !== id);

    if (leads.length === initialLength) {
      return NextResponse.json(
        { success: false, error: "Kayıt bulunamadı." },
        { status: 404 }
      );
    }

    await saveLeads(leads);

    return NextResponse.json({ success: true, message: "Kayıt başarıyla silindi." });
  } catch (error) {
    console.error("[DELETE /api/leads Error]", error);
    return NextResponse.json(
      { success: false, error: "Kayıt silinirken bir hata oluştu." },
      { status: 500 }
    );
  }
}
