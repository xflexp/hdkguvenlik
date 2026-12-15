"use client";

import { useState, useRef, useEffect, useCallback } from "react";
import { 
  Camera, 
  Upload, 
  Sparkles, 
  Sliders, 
  Download, 
  MessageCircle, 
  RotateCcw, 
  CheckCircle2, 
  Sun, 
  Eye, 
  Move, 
  Maximize2, 
  Minimize2, 
  FileImage, 
  Layers, 
  Tv, 
  Check, 
  Info,
  Building2,
  Warehouse,
  Flame,
  ArrowRight
} from "lucide-react";
import { PITCH_OPTIONS, PitchSpec } from "./led-types";

// Hazır Örnek Mekan Fotoğrafları (Müşteri kendi fotoğrafı yoksa hemen test edebilsin)
const SAMPLE_VENUES = [
  {
    id: "facade",
    title: "Örnek Cadde & Dükkan Cephesi",
    category: "Dış Mekan",
    url: "/images/hero/hero-slide-1.jpg",
    suggestedPitch: "p5",
    defaultPos: { x: 50, y: 38, scale: 32 },
  },
  {
    id: "stage",
    title: "Örnek Düğün & Etkinlik Salonu",
    category: "İç Mekan",
    url: "/images/hero/hero-slide-3.jpg",
    suggestedPitch: "p2.5",
    defaultPos: { x: 50, y: 46, scale: 36 },
  },
  {
    id: "building",
    title: "Örnek İş Merkezi Binası",
    category: "Dış Cephe",
    url: "/images/hero/hero-slide-2.jpg",
    suggestedPitch: "p4",
    defaultPos: { x: 50, y: 32, scale: 28 },
  },
];

interface AiAnalysisResult {
  detectedType: "Dış Mekan / Cadde Cephesi" | "İç Mekan Salon / Sahne" | "Mağaza İçi / Vitrin";
  lightingCondition: "Yüksek Güneş Işığı / Açık Hava" | "Normal Aydınlatma" | "Loş / İç Mekan";
  recommendedPitch: PitchSpec;
  recommendedSize: string;
  viewingDistanceAdvice: string;
  brightnessAdvice: string;
  weatherAdvice: string;
}

export default function LedAiVisualizer() {
  // Mekan Fotoğrafı State'i
  const [venueImage, setVenueImage] = useState<string | null>(SAMPLE_VENUES[0].url);
  const [isUploading, setIsUploading] = useState(false);
  const [fileName, setFileName] = useState<string>("Örnek Dükkan Cephesi");

  // Ekran Üzerinde Oynatılacak İçerik (Kendi reklam afişi veya hazır demo)
  const [screenImage, setScreenImage] = useState<string | null>(null);
  const [screenText, setScreenText] = useState<string>("HDK LED TEKNOLOJİLERİ");
  const [screenMode, setScreenMode] = useState<"commercial" | "custom_poster" | "neon" | "text">("commercial");

  // Ekran Konumlandırma & Ölçeklendirme Parametreleri
  const [posX, setPosX] = useState<number>(50); // % cinsinden merkez
  const [posY, setPosY] = useState<number>(38); // % cinsinden merkez
  const [scale, setScale] = useState<number>(32); // % cinsinden genişlik
  const [aspectRatio, setAspectRatio] = useState<number>(1.6); // En/Boy oranı (örn 16:10 veya 16:9)
  const [tilt, setTilt] = useState<number>(0); // Perspektif açı eğimi (-15 ile +15 derece)
  const [glowIntensity, setGlowIntensity] = useState<number>(75); // LED gece/duvar parlaması
  const [selectedPitch, setSelectedPitch] = useState<PitchSpec>(
    PITCH_OPTIONS.find((p) => p.id === "p5") || PITCH_OPTIONS[0]
  );

  // Yapay Zeka Analiz Durumu
  const [isAnalyzing, setIsAnalyzing] = useState(false);
  const [aiReport, setAiReport] = useState<AiAnalysisResult | null>(null);

  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const fileInputRef = useRef<HTMLInputElement | null>(null);
  const posterInputRef = useRef<HTMLInputElement | null>(null);

  // YAPAY ZEKA MEKAN ANALİZ MOTORU (Computer Vision & Akıllı Kural Değerlendirme)
  const analyzeVenueImage = useCallback((imgElement: HTMLImageElement) => {
    setIsAnalyzing(true);

    try {
      // Geçici analiz canvası oluştur
      const canvas = document.createElement("canvas");
      canvas.width = 120;
      canvas.height = 120;
      const ctx = canvas.getContext("2d");

      if (ctx) {
        ctx.drawImage(imgElement, 0, 0, 120, 120);
        const imgData = ctx.getImageData(0, 0, 120, 120).data;

        // Parlaklık ve gökyüzü renk dağılımı analizi
        let totalBrightness = 0;
        let blueSkyPixels = 0;
        let warmIndoorPixels = 0;

        for (let i = 0; i < imgData.length; i += 4) {
          const r = imgData[i];
          const g = imgData[i + 1];
          const b = imgData[i + 2];
          const brightness = (r * 299 + g * 587 + b * 114) / 1000;
          totalBrightness += brightness;

          // Açık hava mavi gökyüzü / gün ışığı tespiti
          if (b > r + 20 && b > g && brightness > 120) {
            blueSkyPixels++;
          }
          // İç mekan sıcak ışık tespiti
          if (r > b + 25 && g > b && brightness < 180) {
            warmIndoorPixels++;
          }
        }

        const avgBrightness = totalBrightness / (120 * 120);
        const isOutdoor = blueSkyPixels > 400 || avgBrightness > 135;

        setTimeout(() => {
          if (isOutdoor) {
            const pitch = PITCH_OPTIONS.find((p) => p.id === "p5") || PITCH_OPTIONS[5];
            setSelectedPitch(pitch);
            setAiReport({
              detectedType: "Dış Mekan / Cadde Cephesi",
              lightingCondition: "Yüksek Güneş Işığı / Açık Hava",
              recommendedPitch: pitch,
              recommendedSize: "4.50m × 2.50m (11.25 m²)",
              viewingDistanceAdvice: "Cadde araç ve yaya trafiği için 6 - 35 metre aralığında mükemmel okunurluk.",
              brightnessAdvice: "Doğrudan yakıcı güneş ışığı altında kararmaması için minimum 6500 Nits parlaklık şarttır.",
              weatherAdvice: "Şiddetli yağmur, don ve toza karşı IP65 ön/arka sızdırmaz die-cast kabin önerilir.",
            });
          } else {
            const pitch = PITCH_OPTIONS.find((p) => p.id === "p2.5") || PITCH_OPTIONS[3];
            setSelectedPitch(pitch);
            setAiReport({
              detectedType: "İç Mekan Salon / Sahne",
              lightingCondition: "Normal Aydınlatma",
              recommendedPitch: pitch,
              recommendedSize: "3.50m × 2.00m (7.00 m²)",
              viewingDistanceAdvice: "Mekan içi seyirciler için 2.5 metreden itibaren sıfır pikselleşme ve kristal netlik.",
              brightnessAdvice: "İç mekan göz yormayan 1100 Nits ayarlanabilir sinematik parlaklık yeterlidir.",
              weatherAdvice: "Sessiz çalışan fansız doğal alüminyum soğutmalı die-cast paneller önerilir.",
            });
          }
          setIsAnalyzing(false);
        }, 600);
      }
    } catch {
      setIsAnalyzing(false);
    }
  }, []);

  // Mekan Fotoğrafı Yüklendiğinde
  const handleVenueUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    setFileName(file.name);
    setIsUploading(true);

    const reader = new FileReader();
    reader.onload = (event) => {
      const dataUrl = event.target?.result as string;
      setVenueImage(dataUrl);
      setIsUploading(false);

      // Yüklenen görsel için AI analizi başlat
      const img = new Image();
      img.onload = () => analyzeVenueImage(img);
      img.src = dataUrl;
    };
    reader.readAsDataURL(file);
  };

  // Müşterinin Kendi Reklam Afişi / Posteri Yüklendiğinde
  const handlePosterUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    const reader = new FileReader();
    reader.onload = (event) => {
      const dataUrl = event.target?.result as string;
      setScreenImage(dataUrl);
      setScreenMode("custom_poster");
    };
    reader.readAsDataURL(file);
  };

  // KOMPOZİT GÖRSEL ÇİZİMİ (Canvas Rendering)
  const renderComposite = useCallback(() => {
    const canvas = canvasRef.current;
    if (!canvas || !venueImage) return;
    const ctx = canvas.getContext("2d");
    if (!ctx) return;

    const baseImg = new Image();
    baseImg.crossOrigin = "anonymous";
    baseImg.onload = () => {
      canvas.width = baseImg.naturalWidth || 1200;
      canvas.height = baseImg.naturalHeight || 800;
      const W = canvas.width;
      const H = canvas.height;

      // 1. Orijinal Mekan Fotoğrafını Çiz
      ctx.drawImage(baseImg, 0, 0, W, H);

      // Ekran Konum ve Boyut Koordinatları
      const screenW = (W * scale) / 100;
      const screenH = screenW / aspectRatio;
      const cx = (W * posX) / 100;
      const cy = (H * posY) / 100;
      const x = cx - screenW / 2;
      const y = cy - screenH / 2;

      ctx.save();
      // Perspektif / Dönüş Merkezi
      ctx.translate(cx, cy);
      ctx.rotate((tilt * Math.PI) / 180);
      ctx.translate(-cx, -cy);

      // 2. Duvara Vuran LED Parıltısı ve Gölge (Ambient Glow & Drop Shadow)
      if (glowIntensity > 0) {
        ctx.shadowColor = selectedPitch.environment === "outdoor" ? "rgba(220, 38, 38, 0.7)" : "rgba(56, 189, 248, 0.65)";
        ctx.shadowBlur = (glowIntensity * 0.8 * screenW) / 100;
        ctx.shadowOffsetX = 0;
        ctx.shadowOffsetY = screenH * 0.05;
        ctx.fillStyle = "rgba(0, 0, 0, 0.9)";
        ctx.fillRect(x - 4, y - 4, screenW + 8, screenH + 8);
        ctx.shadowBlur = 0;
      }

      // 3. LED Ekran Dış Alüminyum Çerçevesi (Die-cast Bezel)
      ctx.fillStyle = "#09090b";
      ctx.strokeStyle = "#3f3f46";
      ctx.lineWidth = 3;
      ctx.fillRect(x - 5, y - 5, screenW + 10, screenH + 10);
      ctx.strokeRect(x - 5, y - 5, screenW + 10, screenH + 10);

      // 4. Ekran Yüzeyi İçeriği
      if (screenMode === "custom_poster" && screenImage) {
        // Müşterinin Kendi Afişi
        const posterImg = new Image();
        posterImg.onload = () => {
          ctx.drawImage(posterImg, x, y, screenW, screenH);
          drawScreenGlossOverlay(ctx, x, y, screenW, screenH);
        };
        posterImg.src = screenImage;
      } else {
        // Hazır Dinamik İçerik Modları
        drawProceduralScreenContent(ctx, x, y, screenW, screenH);
        drawScreenGlossOverlay(ctx, x, y, screenW, screenH);
      }

      ctx.restore();
    };
    baseImg.src = venueImage;
  }, [venueImage, screenImage, screenMode, posX, posY, scale, aspectRatio, tilt, glowIntensity, selectedPitch, screenText]);

  // Ekran Cam Parlaması Efekti
  const drawScreenGlossOverlay = (ctx: CanvasRenderingContext2D, x: number, y: number, w: number, h: number) => {
    const gloss = ctx.createLinearGradient(x, y, x + w, y + h);
    gloss.addColorStop(0, "rgba(255, 255, 255, 0.15)");
    gloss.addColorStop(0.35, "rgba(255, 255, 255, 0.02)");
    gloss.addColorStop(1, "rgba(0, 0, 0, 0.2)");
    ctx.fillStyle = gloss;
    ctx.fillRect(x, y, w, h);

    // Sağ altta HDK LED rozeti
    ctx.fillStyle = "rgba(0, 0, 0, 0.75)";
    ctx.fillRect(x + w - 120, y + h - 26, 115, 22);
    ctx.fillStyle = "#ffffff";
    ctx.font = "bold 10px monospace";
    ctx.textAlign = "center";
    ctx.fillText(`HDK • ${selectedPitch.id.toUpperCase()}`, x + w - 62, y + h - 11);
  };

  // Dinamik Ekran Grafikleri
  const drawProceduralScreenContent = (ctx: CanvasRenderingContext2D, x: number, y: number, w: number, h: number) => {
    if (screenMode === "neon") {
      const grad = ctx.createLinearGradient(x, y, x + w, y + h);
      grad.addColorStop(0, "#0369a1");
      grad.addColorStop(0.5, "#d946ef");
      grad.addColorStop(1, "#dc2626");
      ctx.fillStyle = grad;
      ctx.fillRect(x, y, w, h);

      ctx.fillStyle = "#ffffff";
      ctx.font = `bold ${Math.max(16, w * 0.08)}px system-ui, sans-serif`;
      ctx.textAlign = "center";
      ctx.textBaseline = "middle";
      ctx.shadowColor = "rgba(0,0,0,0.8)";
      ctx.shadowBlur = 10;
      ctx.fillText("4K CANLI LED YAYIN", x + w / 2, y + h / 2);
      ctx.shadowBlur = 0;
    } else if (screenMode === "text") {
      const grad = ctx.createLinearGradient(x, y, x + w, y);
      grad.addColorStop(0, "#881337");
      grad.addColorStop(0.5, "#dc2626");
      grad.addColorStop(1, "#991b1b");
      ctx.fillStyle = grad;
      ctx.fillRect(x, y, w, h);

      ctx.fillStyle = "#ffffff";
      ctx.font = `bold ${Math.max(16, w * 0.075)}px system-ui, sans-serif`;
      ctx.textAlign = "center";
      ctx.textBaseline = "middle";
      ctx.fillText(screenText.trim() ? screenText.toUpperCase() : "HDK LED EKRAN", x + w / 2, y + h / 2 - 10);

      ctx.font = `bold ${Math.max(11, w * 0.035)}px system-ui, sans-serif`;
      ctx.fillStyle = "#fef08a";
      ctx.fillText("0537 256 87 56 • AMASYA", x + w / 2, y + h / 2 + 18);
    } else {
      // Default: "commercial"
      const grad = ctx.createLinearGradient(x, y, x, y + h);
      grad.addColorStop(0, "#09090b");
      grad.addColorStop(0.5, "#18181b");
      grad.addColorStop(1, "#09090b");
      ctx.fillStyle = grad;
      ctx.fillRect(x, y, w, h);

      // Kırmızı reklam şeridi
      ctx.fillStyle = "rgba(220, 38, 38, 0.9)";
      ctx.fillRect(x, y + h * 0.25, w, h * 0.35);

      ctx.fillStyle = "#ffffff";
      ctx.font = `900 ${Math.max(15, w * 0.07)}px system-ui, sans-serif`;
      ctx.textAlign = "center";
      ctx.textBaseline = "middle";
      ctx.fillText("HDK LED EKRAN", x + w / 2, y + h * 0.42);

      ctx.fillStyle = "#facc15";
      ctx.font = `bold ${Math.max(10, w * 0.035)}px system-ui, sans-serif`;
      ctx.fillText("DEV EKRAN SİSTEMLERİ & KEŞİF", x + w / 2, y + h * 0.75);
    }
  };

  useEffect(() => {
    renderComposite();
  }, [renderComposite]);

  // İlk yüklemede örnek mekan analizi
  useEffect(() => {
    const img = new Image();
    img.onload = () => analyzeVenueImage(img);
    img.src = SAMPLE_VENUES[0].url;
  }, [analyzeVenueImage]);

  // Simülasyon Görselini İndirme (Download PNG)
  const handleDownloadSimulation = () => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const link = document.createElement("a");
    link.download = `hdk-led-mekan-simulasyonu-${selectedPitch.id}.png`;
    link.href = canvas.toDataURL("image/png");
    link.click();
  };

  // WhatsApp'a Mekan Simülasyonu ile İletişim
  const handleWhatsAppWithSimulation = () => {
    const text = `Merhaba HDK LED Ekran, web sitenizdeki Yapay Zeka Mekan Simülatörü üzerinden kendi mekanımın fotoğrafını yükledim ve simüle ettim:

🏢 Mekan Durumu: ${aiReport?.detectedType || "Özel Mekan"}
💎 Seçilen Model: ${selectedPitch.name} (${selectedPitch.pitchMm}mm)
📐 Boyut Simülasyonu: Ölçek %${scale} (Önerilen: ${aiReport?.recommendedSize || "Mekana Göre Özel"})
⚡ Işık & Güneş Değerlendirmesi: ${aiReport?.lightingCondition || "Normal"}

Mekanımıza ait simülasyon fotoğrafını da sizinle paylaşmak ve yerinde keşif randevusu almak istiyorum.`;

    window.open(`https://wa.me/905372568756?text=${encodeURIComponent(text)}`, "_blank");
  };

  return (
    <section id="ai-simulator" className="py-16 lg:py-24 bg-slate-950 text-white border-t border-slate-900 relative">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        {/* Başlık Alanı */}
        <div className="text-center max-w-3xl mx-auto mb-12">
          <div className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full bg-gradient-to-r from-red-950/80 to-purple-950/80 border border-red-800/80 text-red-400 text-xs font-semibold uppercase tracking-wider mb-4 shadow-xl">
            <Camera className="w-3.5 h-3.5" />
            Yapay Zeka Mekan &amp; Cephe Simülatörü
          </div>
          <h2 className="text-3xl sm:text-4xl lg:text-5xl font-black tracking-tight text-white mb-4">
            Mekanınızın Fotoğrafını Çekin,{" "}
            <span className="bg-gradient-to-r from-red-500 via-rose-400 to-purple-500 bg-clip-text text-transparent">
              Yapay Zeka Giydirsin.
            </span>
          </h2>
          <p className="text-sm sm:text-base text-slate-400 leading-relaxed">
            Dükkanınızın cephesini, salonunuzun sahnesini veya binanızın fotoğrafını yükleyin. Yapay zeka ışık ve mesafe analizini yapsın; seçtiğiniz LED ekranı mekanınızın tam duvarına monte edilmiş halde canlı görün!
          </p>
        </div>

        {/* ANA ÇALIŞMA PANELİ */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
          {/* SOL: CANLI KOMPOZİT GÖRÜNTÜLEYİCİ (7 KOLON) */}
          <div className="lg:col-span-7 space-y-4">
            <div className="relative rounded-3xl overflow-hidden border border-slate-800 shadow-2xl bg-black flex items-center justify-center min-h-[420px] sm:min-h-[520px] group">
              <canvas
                ref={canvasRef}
                className="w-full h-auto max-h-[620px] object-contain rounded-3xl"
              />

              {/* Sol Üst: AI Analiz Durumu Rozeti */}
              <div className="absolute top-4 left-4 z-10 flex items-center gap-2">
                <div className="px-3 py-1.5 rounded-xl bg-slate-900/90 backdrop-blur-md border border-slate-700/80 text-white text-xs font-bold flex items-center gap-2 shadow-lg">
                  {isAnalyzing ? (
                    <>
                      <div className="w-3 h-3 border-2 border-red-500 border-t-transparent rounded-full animate-spin" />
                      <span className="text-red-400">Yapay Zeka Mekanı Analiz Ediyor...</span>
                    </>
                  ) : (
                    <>
                      <Sparkles className="w-3.5 h-3.5 text-purple-400" />
                      <span>{aiReport?.detectedType || "Mekan Simülasyonu"}</span>
                    </>
                  )}
                </div>
              </div>

              {/* Sağ Üst: Fotoğraf Değiştirme Butonları */}
              <div className="absolute top-4 right-4 z-10 flex items-center gap-2">
                <button
                  type="button"
                  onClick={() => fileInputRef.current?.click()}
                  className="px-3 py-2 rounded-xl text-xs font-bold text-white bg-red-600 hover:bg-red-500 shadow-lg shadow-red-600/30 backdrop-blur-md flex items-center gap-1.5 transition-all"
                >
                  <Camera className="w-3.5 h-3.5" />
                  <span className="hidden sm:inline">Fotoğraf Yükle</span>
                </button>
              </div>

              {/* Alt Gösterge: Seçili Model ve Ölçü */}
              <div className="absolute bottom-4 left-4 z-10 px-3.5 py-1.5 rounded-xl bg-slate-950/85 backdrop-blur-md border border-slate-800 text-xs font-semibold text-slate-300 flex items-center gap-2">
                <span className="text-red-400 font-bold">{selectedPitch.name}</span>
                <span>•</span>
                <span>Ölçek: %{scale}</span>
                <span>•</span>
                <span className="text-emerald-400 font-mono">Min. {selectedPitch.minDistance}m İzleme</span>
              </div>
            </div>

            {/* FOTOĞRAF YÜKLEME VE ÖRNEK MEKAN SEÇİM ŞERİDİ */}
            <div className="p-4 rounded-2xl bg-slate-900/80 border border-slate-800 backdrop-blur-sm flex flex-col sm:flex-row items-center justify-between gap-4">
              <div className="flex items-center gap-2 text-xs font-bold text-slate-300">
                <Upload className="w-4 h-4 text-red-500" />
                <span>Veya Hazır Mekan Seçin:</span>
              </div>

              <div className="flex flex-wrap items-center gap-2">
                {SAMPLE_VENUES.map((sample) => (
                  <button
                    key={sample.id}
                    type="button"
                    onClick={() => {
                      setVenueImage(sample.url);
                      setFileName(sample.title);
                      setPosX(sample.defaultPos.x);
                      setPosY(sample.defaultPos.y);
                      setScale(sample.defaultPos.scale);
                      const pitch = PITCH_OPTIONS.find((p) => p.id === sample.suggestedPitch);
                      if (pitch) setSelectedPitch(pitch);
                      const img = new Image();
                      img.onload = () => analyzeVenueImage(img);
                      img.src = sample.url;
                    }}
                    className={`px-3 py-1.5 rounded-xl text-xs font-semibold transition-all ${
                      venueImage === sample.url
                        ? "bg-red-600 text-white font-bold shadow-md shadow-red-600/20"
                        : "bg-slate-800 text-slate-300 hover:bg-slate-700"
                    }`}
                  >
                    {sample.category}
                  </button>
                ))}

                {/* Gizli Dosya Girişi */}
                <input
                  ref={fileInputRef}
                  type="file"
                  accept="image/*"
                  capture="environment"
                  onChange={handleVenueUpload}
                  className="hidden"
                />
              </div>
            </div>
          </div>

          {/* SAĞ: İNTERAKTİF MONTAJ KONTROLLERİ VE YAPAY ZEKA RAPORU (5 KOLON) */}
          <div className="lg:col-span-5 space-y-5">
            {/* KART 1: YAPAY ZEKA MEKAN ANALİZ VE UYGUNLUK RAPORU */}
            <div className="p-5 rounded-2xl bg-gradient-to-br from-purple-950/40 via-slate-900 to-slate-900 border border-purple-900/50 shadow-xl space-y-3.5">
              <div className="flex items-center justify-between border-b border-slate-800 pb-2.5">
                <h3 className="text-sm font-bold text-white flex items-center gap-2">
                  <Sparkles className="w-4 h-4 text-purple-400" />
                  Yapay Zeka Mekan Değerlendirmesi
                </h3>
                <span className="text-[10px] font-bold uppercase tracking-wider px-2 py-0.5 rounded-full bg-purple-900/60 text-purple-300 border border-purple-800/60">
                  AI Analiz Raporu
                </span>
              </div>

              {aiReport ? (
                <div className="space-y-2.5 text-xs">
                  <div className="flex items-start gap-2 text-slate-300">
                    <CheckCircle2 className="w-4 h-4 text-emerald-400 shrink-0 mt-0.5" />
                    <div>
                      <strong className="text-white">Mekan Analizi: </strong>
                      {aiReport.detectedType} ({aiReport.lightingCondition})
                    </div>
                  </div>

                  <div className="flex items-start gap-2 text-slate-300">
                    <CheckCircle2 className="w-4 h-4 text-emerald-400 shrink-0 mt-0.5" />
                    <div>
                      <strong className="text-white">Önerilen Pitch: </strong>
                      <span className="text-red-400 font-bold">{aiReport.recommendedPitch.name}</span>
                    </div>
                  </div>

                  <div className="flex items-start gap-2 text-slate-300">
                    <CheckCircle2 className="w-4 h-4 text-emerald-400 shrink-0 mt-0.5" />
                    <div>
                      <strong className="text-white">İzleme Mesafesi: </strong>
                      {aiReport.viewingDistanceAdvice}
                    </div>
                  </div>

                  <div className="flex items-start gap-2 text-slate-300">
                    <CheckCircle2 className="w-4 h-4 text-emerald-400 shrink-0 mt-0.5" />
                    <div>
                      <strong className="text-white">Parlaklık &amp; Hava Şartı: </strong>
                      {aiReport.brightnessAdvice}
                    </div>
                  </div>
                </div>
              ) : (
                <div className="py-4 text-center text-xs text-slate-400">
                  Fotoğraf analiz ediliyor...
                </div>
              )}
            </div>

            {/* KART 2: MONTAJ KONUMU VE BOYUT AYARLARI (İNTERAKTİF SÜRÜKLE / BOYUTLANDIR) */}
            <div className="p-5 rounded-2xl bg-slate-900/80 border border-slate-800 shadow-xl space-y-4">
              <h3 className="text-sm font-bold text-white flex items-center gap-2 border-b border-slate-800 pb-2.5">
                <Sliders className="w-4 h-4 text-red-500" />
                Ekranı Mekana Yerleştir &amp; Ayarla
              </h3>

              {/* Yatay Konum (X) */}
              <div className="space-y-1 text-xs">
                <div className="flex justify-between text-slate-300">
                  <span>Yatay Pozisyon (Sağ - Sol):</span>
                  <span className="font-mono text-white">%{posX}</span>
                </div>
                <input
                  type="range"
                  min={10}
                  max={90}
                  value={posX}
                  onChange={(e) => setPosX(parseInt(e.target.value))}
                  className="w-full accent-red-600 h-2 bg-slate-800 rounded-lg cursor-pointer"
                />
              </div>

              {/* Dikey Konum (Y) */}
              <div className="space-y-1 text-xs">
                <div className="flex justify-between text-slate-300">
                  <span>Dikey Pozisyon (Yukarı - Aşağı):</span>
                  <span className="font-mono text-white">%{posY}</span>
                </div>
                <input
                  type="range"
                  min={10}
                  max={90}
                  value={posY}
                  onChange={(e) => setPosY(parseInt(e.target.value))}
                  className="w-full accent-red-600 h-2 bg-slate-800 rounded-lg cursor-pointer"
                />
              </div>

              {/* Ekran Ölçeği (Büyüklük) */}
              <div className="space-y-1 text-xs">
                <div className="flex justify-between text-slate-300">
                  <span>Ekran Boyutu (Ölçek):</span>
                  <span className="font-mono text-white">%{scale}</span>
                </div>
                <input
                  type="range"
                  min={15}
                  max={85}
                  value={scale}
                  onChange={(e) => setScale(parseInt(e.target.value))}
                  className="w-full accent-red-600 h-2 bg-slate-800 rounded-lg cursor-pointer"
                />
              </div>

              {/* Perspektif Eğim (Tilt) */}
              <div className="space-y-1 text-xs">
                <div className="flex justify-between text-slate-300">
                  <span>Duvar Açısı / Perspektif Eğimi:</span>
                  <span className="font-mono text-white">{tilt}°</span>
                </div>
                <input
                  type="range"
                  min={-20}
                  max={20}
                  value={tilt}
                  onChange={(e) => setTilt(parseInt(e.target.value))}
                  className="w-full accent-red-600 h-2 bg-slate-800 rounded-lg cursor-pointer"
                />
              </div>

              {/* Duvara Yansıyan LED Işıması */}
              <div className="space-y-1 text-xs">
                <div className="flex justify-between text-slate-300">
                  <span>Duvara Vuran LED Parıltısı (Glow):</span>
                  <span className="font-mono text-white">%{glowIntensity}</span>
                </div>
                <input
                  type="range"
                  min={0}
                  max={100}
                  value={glowIntensity}
                  onChange={(e) => setGlowIntensity(parseInt(e.target.value))}
                  className="w-full accent-red-600 h-2 bg-slate-800 rounded-lg cursor-pointer"
                />
              </div>
            </div>

            {/* KART 3: EKRAN İÇERİĞİ VE KENDİ AFİŞİNİ YÜKLE */}
            <div className="p-5 rounded-2xl bg-slate-900/80 border border-slate-800 shadow-xl space-y-3.5">
              <h3 className="text-sm font-bold text-white flex items-center gap-2 border-b border-slate-800 pb-2.5">
                <Tv className="w-4 h-4 text-red-500" />
                Ekran Üzerinde Görünecek İçerik
              </h3>

              <div className="grid grid-cols-2 gap-2 text-xs">
                <button
                  type="button"
                  onClick={() => setScreenMode("commercial")}
                  className={`p-2 rounded-xl border text-center transition-all ${
                    screenMode === "commercial"
                      ? "bg-red-600 border-red-500 text-white font-bold"
                      : "bg-slate-950 border-slate-800 text-slate-300 hover:bg-slate-800"
                  }`}
                >
                  Tanıtım Vitrini
                </button>

                <button
                  type="button"
                  onClick={() => setScreenMode("neon")}
                  className={`p-2 rounded-xl border text-center transition-all ${
                    screenMode === "neon"
                      ? "bg-red-600 border-red-500 text-white font-bold"
                      : "bg-slate-950 border-slate-800 text-slate-300 hover:bg-slate-800"
                  }`}
                >
                  4K Neon Efekti
                </button>

                <button
                  type="button"
                  onClick={() => setScreenMode("text")}
                  className={`p-2 rounded-xl border text-center transition-all ${
                    screenMode === "text"
                      ? "bg-red-600 border-red-500 text-white font-bold"
                      : "bg-slate-950 border-slate-800 text-slate-300 hover:bg-slate-800"
                  }`}
                >
                  Kendi Yazını Yaz
                </button>

                <button
                  type="button"
                  onClick={() => posterInputRef.current?.click()}
                  className={`p-2 rounded-xl border text-center transition-all flex items-center justify-center gap-1 ${
                    screenMode === "custom_poster"
                      ? "bg-red-600 border-red-500 text-white font-bold"
                      : "bg-slate-950 border-slate-800 text-slate-300 hover:bg-slate-800"
                  }`}
                >
                  <FileImage className="w-3.5 h-3.5" />
                  <span>Kendi Afişini Yükle</span>
                </button>

                <input
                  ref={posterInputRef}
                  type="file"
                  accept="image/*"
                  onChange={handlePosterUpload}
                  className="hidden"
                />
              </div>

              {screenMode === "text" && (
                <div className="pt-2">
                  <input
                    type="text"
                    value={screenText}
                    onChange={(e) => setScreenText(e.target.value)}
                    placeholder="Ekranda görünecek firma veya proje adı..."
                    className="w-full bg-slate-950 border border-slate-800 rounded-xl px-3 py-2 text-xs text-white focus:outline-none focus:border-red-500"
                  />
                </div>
              )}
            </div>

            {/* İNDİRME VE WHATSAPP BUTONLARI */}
            <div className="space-y-2.5 pt-1">
              <button
                type="button"
                onClick={handleWhatsAppWithSimulation}
                className="w-full py-3.5 px-4 rounded-xl text-xs sm:text-sm font-bold text-white bg-emerald-600 hover:bg-emerald-500 active:scale-[0.98] transition-all shadow-lg shadow-emerald-600/25 flex items-center justify-center gap-2"
              >
                <MessageCircle className="w-4 h-4 fill-white" />
                <span>Simülasyonu WhatsApp ile Mühendise Gönder</span>
              </button>

              <button
                type="button"
                onClick={handleDownloadSimulation}
                className="w-full py-3 px-4 rounded-xl text-xs sm:text-sm font-bold text-slate-200 bg-slate-900 border border-slate-800 hover:border-slate-700 hover:text-white transition-all flex items-center justify-center gap-2"
              >
                <Download className="w-4 h-4 text-red-500" />
                <span>Simüle Edilmiş Mekan Fotoğrafını İndir (PNG)</span>
              </button>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
