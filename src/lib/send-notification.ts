/**
 * HDK Güvenlik CRM - OneSignal & Mobil Push Bildirim Servisi
 * Tüm anahtarlar ve kanal adları yalnızca ortam değişkenlerinden (.env.local / Vercel) okunur.
 */

interface NotificationPayload {
  title: string;
  message: string;
  url?: string;
  data?: Record<string, unknown>;
}

interface ChannelResult {
  success: boolean;
  skipped?: boolean;
  id?: string;
  error?: string;
}

function getValidatedNtfyUrl(): string {
  const configured = process.env.NTFY_SERVER_URL?.trim();
  if (!configured) return "https://ntfy.sh";
  try {
    const parsed = new URL(configured);
    if (parsed.protocol === "https:") {
      return parsed.origin + parsed.pathname.replace(/\/+$/, "");
    }
  } catch {
    // Geçersiz URL durumunda güvenli varsayılana dön
  }
  return "https://ntfy.sh";
}

/**
 * CRM yöneticisinin cihazlarına bildirim gönderir.
 * Kişisel veri (PII) sızıntısını önlemek için çağıran taraf yalnızca özet içerik göndermelidir.
 */
export async function sendPushNotification({
  title,
  message,
  url,
  data,
}: NotificationPayload): Promise<{
  success: boolean;
  details: { onesignal?: ChannelResult; ntfy?: ChannelResult };
}> {
  const results: { onesignal?: ChannelResult; ntfy?: ChannelResult } = {};

  const oneSignalAppId = process.env.ONESIGNAL_APP_ID?.trim();
  const oneSignalRestApiKey = process.env.ONESIGNAL_REST_API_KEY?.trim();

  // 1. OneSignal Push Bildirimi
  if (oneSignalAppId && oneSignalRestApiKey) {
    try {
      const payload: Record<string, unknown> = {
        app_id: oneSignalAppId,
        included_segments: ["Total Subscriptions"],
        headings: { tr: title, en: title },
        contents: { tr: message, en: message },
        priority: 10,
      };

      if (url) payload.url = url;
      if (data) payload.data = data;

      const authHeader = oneSignalRestApiKey.startsWith("os_v2_")
        ? `Key ${oneSignalRestApiKey}`
        : `Basic ${oneSignalRestApiKey}`;

      const response = await fetch("https://api.onesignal.com/notifications", {
        method: "POST",
        headers: {
          "Content-Type": "application/json; charset=utf-8",
          Authorization: authHeader,
        },
        body: JSON.stringify(payload),
        signal: AbortSignal.timeout(5000),
      });

      const responseData = await response.json().catch(() => null);
      if (response.ok) {
        results.onesignal = {
          success: true,
          id: typeof responseData?.id === "string" ? responseData.id : undefined,
        };
      } else {
        console.error("[OneSignal Error] Status:", response.status);
        results.onesignal = {
          success: false,
          error: `İletim hatası (HTTP ${response.status})`,
        };
      }
    } catch (error) {
      console.error("[OneSignal Exception]", error);
      results.onesignal = { success: false, error: "Bağlantı hatası" };
    }
  } else {
    results.onesignal = {
      success: false,
      skipped: true,
      error: "OneSignal ortam değişkenleri tanımlı değil",
    };
  }

  // 2. ntfy Anlık Bildirim (Yalnızca rastgele/yüksek entropili NTFY_TOPIC tanımlıysa)
  const ntfyTopic = process.env.NTFY_TOPIC?.trim();
  const ntfyToken = process.env.NTFY_ACCESS_TOKEN?.trim();

  if (ntfyTopic && /^[a-zA-Z0-9_-]{16,128}$/.test(ntfyTopic)) {
    try {
      const actions: Array<{ action: string; label: string; url: string }> = [];
      if (url && /^https:\/\/[a-zA-Z0-9.-]+/.test(url)) {
        actions.push({
          action: "view",
          label: "Admin Paneli",
          url,
        });
      }

      const headers: Record<string, string> = {
        "Content-Type": "application/json; charset=utf-8",
      };
      if (ntfyToken) {
        headers.Authorization = `Bearer ${ntfyToken}`;
      }

      const ntfyPayload = {
        topic: ntfyTopic,
        title,
        message,
        priority: 5,
        tags: ["camera", "bell"],
        actions: actions.length > 0 ? actions : undefined,
      };

      const ntfyRes = await fetch(getValidatedNtfyUrl(), {
        method: "POST",
        headers,
        body: JSON.stringify(ntfyPayload),
        signal: AbortSignal.timeout(5000),
      });

      results.ntfy = ntfyRes.ok
        ? { success: true }
        : { success: false, error: `HTTP ${ntfyRes.status}` };
    } catch (err) {
      console.error("[ntfy Error]", err);
      results.ntfy = { success: false, error: "Bağlantı hatası" };
    }
  } else {
    results.ntfy = {
      success: false,
      skipped: true,
      error: "Güvenli NTFY_TOPIC (en az 16 karakter) tanımlı değil",
    };
  }

  return {
    success: Boolean(results.onesignal?.success || results.ntfy?.success),
    details: results,
  };
}
