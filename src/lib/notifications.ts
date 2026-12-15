// HDK Güvenlik - Mobil Anlık Bildirim Servisi (ntfy & Telegram)
// Tüm kanal adları ve tokenlar ortam değişkenlerinden okunur.

interface NotificationLead {
  fullName: string;
  phone: string;
  location: string;
  systemType: string;
  cameraCount: string;
  notes?: string;
  source?: string;
}

function stripControlChars(value: string, maxLen: number): string {
  return value.replace(/[\r\n\0-\x1f\x7f]+/g, " ").trim().slice(0, maxLen);
}

export async function sendPushNotification(
  lead: NotificationLead
): Promise<{ success: boolean; error?: string }> {
  try {
    let ntfyOk = false;
    const ntfyTopic = process.env.NTFY_TOPIC?.trim();
    const ntfyToken = process.env.NTFY_ACCESS_TOKEN?.trim();
    const ntfyBase = process.env.NTFY_SERVER_URL?.trim() || "https://ntfy.sh";

    const safeLocation = stripControlChars(lead.location || "Amasya", 120);
    const safeSystem = stripControlChars(lead.systemType || "Kamera Sistemi", 150);

    // 1. ntfy Push Notification (JSON body ile; header enjeksiyonu ve açık PII sızıntısı önlenir)
    if (ntfyTopic && /^[a-zA-Z0-9_-]{16,128}$/.test(ntfyTopic)) {
      const headers: Record<string, string> = {
        "Content-Type": "application/json; charset=utf-8",
      };
      if (ntfyToken) {
        headers.Authorization = `Bearer ${ntfyToken}`;
      }

      const ntfyResponse = await fetch(ntfyBase.replace(/\/+$/, ""), {
        method: "POST",
        headers,
        body: JSON.stringify({
          topic: ntfyTopic,
          title: "Yeni Keşif Talebi",
          message: `${safeLocation} - ${safeSystem}. Detaylar için yönetim panelini açın.`,
          priority: 5,
          tags: ["camera", "bell"],
          actions: [
            {
              action: "view",
              label: "Admin Paneli",
              url: "https://hdkguvenlik.com/admin",
            },
          ],
        }),
        signal: AbortSignal.timeout(5000),
      });
      ntfyOk = ntfyResponse.ok;
    }

    // 2. Telegram Bot Bildirimi (Düz metin; Markdown enjeksiyon riski olmadan)
    const telegramToken = process.env.TELEGRAM_BOT_TOKEN?.trim();
    const telegramChatId = process.env.TELEGRAM_CHAT_ID?.trim();
    let telegramOk = false;

    if (telegramToken && telegramChatId) {
      const telegramText = [
        "YENİ KEŞİF TALEBİ GELDİ",
        `Konum: ${safeLocation}`,
        `Paket: ${safeSystem}`,
        `Kamera: ${stripControlChars(lead.cameraCount || "-", 80)}`,
        "Detaylar için: https://hdkguvenlik.com/admin",
      ].join("\n");

      const tgRes = await fetch(
        `https://api.telegram.org/bot${telegramToken}/sendMessage`,
        {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            chat_id: telegramChatId,
            text: telegramText,
          }),
          signal: AbortSignal.timeout(5000),
        }
      ).catch((err) => {
        console.error("Telegram send error:", err);
        return null;
      });
      telegramOk = Boolean(tgRes?.ok);
    }

    return { success: ntfyOk || telegramOk };
  } catch (error) {
    console.error("Push notification error:", error);
    return { success: false, error: "Bildirim gönderilemedi." };
  }
}
