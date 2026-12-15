/**
 * HDK Güvenlik - %100 Ücretsiz WhatsApp Yapay Zeka Asistanı
 * Baileys (WhatsApp Web Soketi) + Google Gemini 2.0 Flash
 */

require("dotenv").config();
const crypto = require("crypto");
const http = require("http");
const path = require("path");
const qrcode = require("qrcode-terminal");
const {
  default: makeWASocket,
  useMultiFileAuthState,
  DisconnectReason,
  fetchLatestBaileysVersion,
} = require("@whiskeysockets/baileys");
const pino = require("pino");
const { askGemini } = require("./gemini");

const HOST = process.env.HOST || "127.0.0.1";
const PORT = Number(process.env.PORT) || 3001;
const OWNER_PHONE = (process.env.OWNER_PHONE || "905372568756").replace(/\D/g, "");
const MAX_BODY_BYTES = 16 * 1024; // 16 KB
const MAX_INCOMING_MESSAGE_LEN = 1500;
const MIN_WEBHOOK_SECRET_LEN = 16;

let currentSock = null;

function sanitizeText(value, maxLen) {
  if (typeof value !== "string") return "";
  return value.replace(/[\0-\x08\x0b\x0c\x0e-\x1f\x7f]+/g, "").trim().slice(0, maxLen);
}

function isValidWebhookSecret(providedHeader) {
  const expected = process.env.WHATSAPP_WEBHOOK_SECRET?.trim();
  if (!expected || expected.length < MIN_WEBHOOK_SECRET_LEN) return false;
  if (typeof providedHeader !== "string" || !providedHeader) return false;

  const providedBuf = Buffer.from(providedHeader, "utf8");
  const expectedBuf = Buffer.from(expected, "utf8");
  if (providedBuf.length !== expectedBuf.length) return false;
  return crypto.timingSafeEqual(providedBuf, expectedBuf);
}

function normalizePhone(rawPhone) {
  let clean = String(rawPhone || "").replace(/\D/g, "");
  if (clean.startsWith("0")) clean = "9" + clean;
  if (!clean.startsWith("90") && clean.length === 10) clean = "90" + clean;
  if (clean.length < 10 || clean.length > 15) return null;
  return clean;
}

async function startWhatsAppBot() {
  const authPath = path.join(__dirname, "auth_info");
  const { state, saveCreds } = await useMultiFileAuthState(authPath);
  const { version } = await fetchLatestBaileysVersion();

  const sock = makeWASocket({
    version,
    logger: pino({ level: "silent" }),
    printQRInTerminal: false,
    auth: state,
    browser: ["HDK Güvenlik AI", "Chrome", "1.0.0"],
    syncFullHistory: false,
  });

  currentSock = sock;

  sock.ev.on("creds.update", saveCreds);

  sock.ev.on("connection.update", (update) => {
    const { connection, lastDisconnect, qr } = update;

    if (qr) {
      console.log("\n=======================================================");
      console.log("📲 HDK GÜVENLİK WHATSAPP BAĞLANTI QR KODU");
      console.log("=======================================================");
      console.log("1. Telefonunuzdan WhatsApp'ı açın.");
      console.log("2. Ayarlar > Bağlı Cihazlar > 'Cihaz Bağla' seçeneğine dokunun.");
      console.log("3. Aşağıdaki QR kodu telefonunuzun kamerasıyla okutun:\n");
      qrcode.generate(qr, { small: true });
      console.log("=======================================================\n");
    }

    if (connection === "close") {
      const shouldReconnect =
        lastDisconnect?.error?.output?.statusCode !== DisconnectReason.loggedOut;
      console.log("⚠️ Bağlantı kesildi, yeniden bağlanılıyor:", shouldReconnect);
      if (shouldReconnect) {
        setTimeout(startWhatsAppBot, 3000);
      } else {
        console.log("❌ Oturum kapatıldı. Yeni QR kod için botu yeniden başlatın.");
      }
    } else if (connection === "open") {
      console.log("\n✅ [BAŞARILI] HDK Güvenlik WhatsApp AI Asistanı Aktif!");
      console.log("🛡️ Müşterilerden gelen mesajlar yanıtlanmaya hazırdır.\n");
    }
  });

  sock.ev.on("messages.upsert", async ({ messages, type }) => {
    if (type !== "notify") return;

    for (const msg of messages) {
      if (!msg.message || msg.key.fromMe) continue;

      const remoteJid = msg.key.remoteJid;
      if (!remoteJid || remoteJid.endsWith("@g.us") || remoteJid === "status@broadcast") continue;

      const rawText =
        msg.message.conversation ||
        msg.message.extendedTextMessage?.text ||
        msg.message.imageMessage?.caption ||
        "";

      const messageText = sanitizeText(rawText, MAX_INCOMING_MESSAGE_LEN);
      if (!messageText) continue;

      const senderPhone = remoteJid.replace("@s.whatsapp.net", "");
      console.log(`📩 [Gelen Mesaj] +${senderPhone.slice(-4).padStart(senderPhone.length, "*")} (${messageText.length} karakter)`);

      try {
        await sock.sendPresenceUpdate("composing", remoteJid);
        await new Promise((r) => setTimeout(r, 1500));

        const aiReply = await askGemini(senderPhone, messageText);

        await sock.sendMessage(remoteJid, { text: aiReply }, { quoted: msg });
        console.log(`🤖 [AI Yanıtı İletildi]`);

        await sock.sendPresenceUpdate("available", remoteJid);
      } catch (err) {
        console.error("Mesaj yanıtlama hatası:", err?.message || err);
      }
    }
  });
}

/**
 * Next.js web sitesinden keşif formu geldiğinde yalnızca yerel ağ (127.0.0.1) ve
 * paylaşımlı x-webhook-secret doğrulamasıyla çalışan dahili webhook sunucusu.
 */
function startWebhookServer() {
  const secretConfigured =
    typeof process.env.WHATSAPP_WEBHOOK_SECRET === "string" &&
    process.env.WHATSAPP_WEBHOOK_SECRET.trim().length >= MIN_WEBHOOK_SECRET_LEN;

  if (!secretConfigured) {
    console.warn(
      "⚠️ [UYARI] WHATSAPP_WEBHOOK_SECRET (en az 16 karakter) tanımlı değil. /send-lead istekleri güvenlik gereği reddedilecektir."
    );
  }

  const server = http.createServer(async (req, res) => {
    res.setHeader("X-Content-Type-Options", "nosniff");
    res.setHeader("Cache-Control", "no-store");

    if (req.method === "POST" && req.url === "/send-lead") {
      if (
        !process.env.WHATSAPP_WEBHOOK_SECRET ||
        process.env.WHATSAPP_WEBHOOK_SECRET.trim().length < MIN_WEBHOOK_SECRET_LEN
      ) {
        res.writeHead(503, { "Content-Type": "application/json" });
        res.end(JSON.stringify({ error: "Webhook kimlik doğrulaması yapılandırılmamış." }));
        return;
      }

      const providedSecret = req.headers["x-webhook-secret"];
      if (!isValidWebhookSecret(providedSecret)) {
        res.writeHead(401, { "Content-Type": "application/json" });
        res.end(JSON.stringify({ error: "Yetkisiz webhook isteği." }));
        return;
      }

      let bodyBytes = 0;
      const chunks = [];
      let aborted = false;

      req.on("data", (chunk) => {
        if (aborted) return;
        bodyBytes += chunk.length;
        if (bodyBytes > MAX_BODY_BYTES) {
          aborted = true;
          res.writeHead(413, { "Content-Type": "application/json" });
          res.end(JSON.stringify({ error: "İstek boyutu sınırı aşıldı." }));
          req.destroy();
          return;
        }
        chunks.push(chunk);
      });

      req.on("end", async () => {
        if (aborted) return;
        try {
          const body = Buffer.concat(chunks).toString("utf8");
          const lead = JSON.parse(body);

          if (!lead || typeof lead !== "object" || Array.isArray(lead)) {
            res.writeHead(400, { "Content-Type": "application/json" });
            res.end(JSON.stringify({ error: "Geçersiz veri formatı." }));
            return;
          }

          const cleanPhone = normalizePhone(lead.phone);
          if (!cleanPhone) {
            res.writeHead(400, { "Content-Type": "application/json" });
            res.end(JSON.stringify({ error: "Geçerli bir telefon numarası gereklidir." }));
            return;
          }

          if (!currentSock) {
            res.writeHead(503, { "Content-Type": "application/json" });
            res.end(JSON.stringify({ error: "WhatsApp botu henüz bağlı değil." }));
            return;
          }

          const fullName = sanitizeText(lead.fullName, 120);
          const systemType = sanitizeText(lead.systemType, 150) || "Kamera Sistemi";
          const location = sanitizeText(lead.location, 150) || "Amasya";
          const notes = sanitizeText(lead.notes, 500);
          const customerJid = `${cleanPhone}@s.whatsapp.net`;

          const greetingText =
            `Merhaba ${fullName ? fullName + " Bey/Hanım" : ""}, HDK Güvenlik'e hoş geldiniz! 🛡️📹\n\n` +
            `Web sitemiz üzerinden *${systemType}* için keşif talebi bıraktığınızı gördüm.\n\n` +
            `Amasya'daki adresiniz için yerinde kör nokta analizi ve montaj planı yapmak üzere tamamen *ücretsiz keşif* hizmetimiz bulunmaktadır.\n\n` +
            `Hangi gün ve saat sizin için uygun olur? Randevunuzu hemen oluşturalım. 😊`;

          await currentSock.sendMessage(customerJid, { text: greetingText });
          console.log(`🚀 [Otomatik Karşılama İletildi]`);

          const ownerJid = OWNER_PHONE ? `${OWNER_PHONE}@s.whatsapp.net` : "";
          if (ownerJid && ownerJid !== customerJid) {
            const ownerAlert =
              `🚨 *YENİ KEŞİF FORMU GELDİ!*\n\n` +
              `👤 *Müşteri:* ${fullName || "Belirtilmedi"}\n` +
              `📞 *Telefon:* +${cleanPhone}\n` +
              `📍 *Konum:* ${location}\n` +
              `🛡️ *Paket:* ${systemType}\n` +
              (notes ? `📝 *Not:* ${notes}\n` : "") +
              `\n🤖 Müşteriye WhatsApp'tan otomatik ilk karşılama mesajı gönderildi.`;

            await currentSock.sendMessage(ownerJid, { text: ownerAlert });
          }

          res.writeHead(200, { "Content-Type": "application/json" });
          res.end(JSON.stringify({ success: true, message: "WhatsApp mesajı iletildi." }));
        } catch (error) {
          console.error("Webhook hatası:", error?.message || error);
          res.writeHead(400, { "Content-Type": "application/json" });
          res.end(JSON.stringify({ error: "Webhook isteği işlenemedi." }));
        }
      });
    } else if (req.method === "GET" && req.url === "/health") {
      res.writeHead(200, { "Content-Type": "application/json" });
      res.end(JSON.stringify({ status: "ok", connected: Boolean(currentSock) }));
    } else {
      res.writeHead(404, { "Content-Type": "application/json" });
      res.end(JSON.stringify({ error: "Bulunamadı." }));
    }
  });

  server.listen(PORT, HOST, () => {
    console.log(`🌐 [Dahili Webhook Sunucusu] http://${HOST}:${PORT} üzerinde yalnızca yerel erişime hazır.`);
  });
}

startWebhookServer();
startWhatsAppBot().catch((err) => console.error("Bot başlatma hatası:", err?.message || err));
