"use client";

import { useState, useMemo } from "react";
import dynamic from "next/dynamic";
import { 
  PitchSpec, 
  PITCH_OPTIONS, 
  PresetConfig, 
  PRESET_CONFIGS 
} from "./led-types";
import { 
  Sliders, 
  Tv, 
  Maximize, 
  Eye, 
  Zap, 
  Scale, 
  Cpu, 
  FileText, 
  MessageCircle, 
  Check, 
  Sparkles, 
  Grid3X3, 
  Layers, 
  Type, 
  Building2, 
  Warehouse, 
  Info,
  ChevronRight,
  Sun,
  ShieldCheck,
  CheckCircle2
} from "lucide-react";

// SSR Hydration hatasını önlemek için 3D WebGL stüdyosunu dinamik yüklüyoruz
const LedStudio3D = dynamic(() => import("./LedStudio3D"), {
  ssr: false,
  loading: () => (
    <div className="w-full h-[520px] sm:h-[620px] lg:h-[680px] bg-slate-950 rounded-3xl border border-slate-800 flex flex-col items-center justify-center text-slate-400 gap-3">
      <div className="w-10 h-10 border-2 border-red-500 border-t-transparent rounded-full animate-spin" />
      <span className="text-xs font-semibold uppercase tracking-wider text-slate-300">
        3D LED Stüdyosu Yükleniyor...
      </span>
    </div>
  ),
});

interface LedConfiguratorProps {
  onQuoteRequested?: (specs: any) => void;
}

export default function LedConfigurator({ onQuoteRequested }: LedConfiguratorProps) {
  // 1. Durumlar (State)
  const [widthMeters, setWidthMeters] = useState<number>(3.0);
  const [heightMeters, setHeightMeters] = useState<number>(2.0);
  const [selectedPitch, setSelectedPitch] = useState<PitchSpec>(
    PITCH_OPTIONS.find((p) => p.id === "p2.5") || PITCH_OPTIONS[3]
  );
  const [environment, setEnvironment] = useState<"showroom" | "indoor" | "outdoor">("showroom");
  const [cabinetType, setCabinetType] = useState<"diecast" | "sheetmetal">("diecast");
  const [contentMode, setContentMode] = useState<"commercial" | "cyber" | "nature" | "grid" | "custom" | "user_image">("commercial");
  const [customText, setCustomText] = useState<string>("HDK LED EKRAN AMASYA");
  const [userImageUrl, setUserImageUrl] = useState<string | null>(null);
  const [showCabinetsGrid, setShowCabinetsGrid] = useState<boolean>(true);
  const [pitchTab, setPitchTab] = useState<"all" | "indoor" | "outdoor">("all");

  const screenUploadInputRef = useState<HTMLInputElement | null>(null);

  const handleScreenImageUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = (event) => {
      setUserImageUrl(event.target?.result as string);
      setContentMode("user_image");
    };
    reader.readAsDataURL(file);
  };

  // 2. Mühendislik ve Donanım Hesaplamaları
  const metrics = useMemo(() => {
    const areaM2 = widthMeters * heightMeters;
    
    // Kabin Boyutu: 500x500mm standart die-cast
    const cabCols = Math.max(1, Math.round(widthMeters / 0.5));
    const cabRows = Math.max(1, Math.round(heightMeters / 0.5));
    const totalCabinets = cabCols * cabRows;

    // Modül Boyutu: 320x160mm veya 250x250mm
    const totalModules = totalCabinets * 4;

    // Çözünürlük (Piksel Sayısı)
    const horizPixels = Math.round((widthMeters * 1000) / selectedPitch.pitchMm);
    const vertPixels = Math.round((heightMeters * 1000) / selectedPitch.pitchMm);
    const totalPixels = horizPixels * vertPixels;

    // Güç Tüketimi
    const isOutdoor = selectedPitch.environment === "outdoor";
    const maxPowerPerM2 = isOutdoor ? 850 : 550; // Watt/m2
    const maxPowerKw = (areaM2 * maxPowerPerM2) / 1000;
    const avgPowerKw = maxPowerKw * 0.38;

    // Ağırlık Hesabı (Die-cast kabin ~7.5kg / m2 ~30-35kg)
    const totalWeightKg = Math.round(totalCabinets * (cabinetType === "diecast" ? 7.8 : 12.0) + 15);

    // Uygun Novastar Video İşlemci Modeli
    let processor = "Novastar TB30 (1.3M Piksel / Dahili Wi-Fi & 4G)";
    if (totalPixels > 2300000) {
      processor = "Novastar VX1000 (6.5M Piksel 4K Profesyonel Scaler)";
    } else if (totalPixels > 1300000) {
      processor = "Novastar VX400 / TB60 (2.6M Piksel Çift Çıkışlı İşlemci)";
    }

    // Yaklaşık Bütçe Aralığı (TL)
    const baseHardwareCost = areaM2 * selectedPitch.approxPricePerM2TL;
    const minEstTL = Math.round(baseHardwareCost * 0.95);
    const maxEstTL = Math.round(baseHardwareCost * 1.15);

    return {
      areaM2,
      cabCols,
      cabRows,
      totalCabinets,
      totalModules,
      horizPixels,
      vertPixels,
      totalPixels,
      maxPowerKw,
      avgPowerKw,
      totalWeightKg,
      processor,
      minEstTL,
      maxEstTL,
    };
  }, [widthMeters, heightMeters, selectedPitch, cabinetType]);

  // Hazır Şablon Uygulama
  const applyPreset = (preset: PresetConfig) => {
    setWidthMeters(preset.widthMeters);
    setHeightMeters(preset.heightMeters);
    const targetPitch = PITCH_OPTIONS.find((p) => p.id === preset.pitchId);
    if (targetPitch) setSelectedPitch(targetPitch);
    setEnvironment(preset.environment);
  };

  const filteredPitches = PITCH_OPTIONS.filter((p) => {
    if (pitchTab === "indoor") return p.environment === "indoor";
    if (pitchTab === "outdoor") return p.environment === "outdoor";
    return true;
  });

  const handleSendToWhatsApp = () => {
    const text = `Merhaba HDK LED Ekran, web sitenizdeki 3D LED Stüdyosu üzerinden özel bir ekran tasarladım ve fiyat/keşif teklifi almak istiyorum:

📐 Boyutlar: ${widthMeters.toFixed(2)}m x ${heightMeters.toFixed(2)}m (${metrics.areaM2.toFixed(2)} m²)
💎 Piksel Aralığı: ${selectedPitch.name} (${selectedPitch.pitchMm}mm)
🖥️ Çözünürlük: ${metrics.horizPixels} x ${metrics.vertPixels} px (${(metrics.totalPixels / 1000000).toFixed(2)} Megapiksel)
📦 Kabin Sayısı: ${metrics.totalCabinets} Adet 500x500mm (${metrics.cabCols} yatay x ${metrics.cabRows} dikey)
⚡ Güç: Max ${metrics.maxPowerKw.toFixed(1)} kW (Ort. ${metrics.avgPowerKw.toFixed(1)} kW)
🎮 Kontrol Kartı: ${metrics.processor}
🏢 Kullanım Alanı: ${environment === "outdoor" ? "Dış Mekan Cephe / Sahne" : environment === "indoor" ? "İç Mekan Salon" : "Showroom / Vitrin"}

Bu projemiz için Amasya / Çevre iller yerinde keşif ve net montaj dahil teklifinizi rica ederim.`;

    const url = `https://wa.me/905372568756?text=${encodeURIComponent(text)}`;
    window.open(url, "_blank");
  };

  const handleOpenQuoteForm = () => {
    const specs = {
      widthMeters,
      heightMeters,
      areaM2: metrics.areaM2,
      pitchName: selectedPitch.name,
      pitchMm: selectedPitch.pitchMm,
      resolution: `${metrics.horizPixels}x${metrics.vertPixels}`,
      totalCabinets: metrics.totalCabinets,
      processor: metrics.processor,
      environment,
    };
    if (onQuoteRequested) {
      onQuoteRequested(specs);
    }
    const element = document.getElementById("led-teklif-formu");
    if (element) {
      element.scrollIntoView({ behavior: "smooth" });
    }
  };

  return (
    <section id="3d-studio" className="relative py-12 lg:py-20 bg-slate-950 text-white overflow-hidden">
      {/* Arka Plan Işık Efektleri */}
      <div className="absolute top-1/4 left-1/2 -translate-x-1/2 w-[800px] h-[400px] bg-red-600/10 blur-[150px] rounded-full pointer-events-none -z-0" />
      <div className="absolute bottom-0 right-0 w-[500px] h-[350px] bg-blue-600/10 blur-[130px] rounded-full pointer-events-none -z-0" />

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 relative z-10">
        {/* Bölüm Başlığı */}
        <div className="text-center max-w-3xl mx-auto mb-10">
          <div className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full bg-red-950/80 border border-red-800/80 text-red-400 text-xs font-semibold uppercase tracking-wider mb-4 shadow-lg shadow-red-950/40">
            <Sparkles className="w-3.5 h-3.5" />
            Türkiye&apos;de Bir İlk: İnteraktif 3D LED Ekran Stüdyosu
          </div>
          <h2 className="text-3xl sm:text-4xl lg:text-5xl font-black tracking-tight text-white mb-4">
            Ekranınızı 3 Boyutlu Tasarlayın,{" "}
            <span className="bg-gradient-to-r from-red-500 via-rose-400 to-red-600 bg-clip-text text-transparent">
              Canlı Simüle Edin.
            </span>
          </h2>
          <p className="text-sm sm:text-base text-slate-400 leading-relaxed">
            Piksel aralığını (Pitch), en-boy ölçülerini ve kullanım ortamını seçin; gerçek zamanlı çözünürlük, kabin yerleşimi, güç sarfiyatı ve yaklaşık maliyetini anında hesaplayın.
          </p>
        </div>

        {/* HAZIR POPÜLER ŞABLONLAR (PRESET PILLS) */}
        <div className="mb-6 flex items-center justify-start sm:justify-center gap-2 overflow-x-auto pb-2 scrollbar-none">
          <span className="text-xs font-bold uppercase tracking-wider text-slate-500 whitespace-nowrap pl-1">
            Hızlı Ölçüler:
          </span>
          {PRESET_CONFIGS.map((preset) => (
            <button
              key={preset.id}
              type="button"
              onClick={() => applyPreset(preset)}
              className="px-3.5 py-2 rounded-xl text-xs font-semibold bg-slate-900/90 border border-slate-800 hover:border-red-500/60 hover:text-white text-slate-300 transition-all whitespace-nowrap shadow-sm hover:shadow-red-600/10 flex items-center gap-1.5"
            >
              <span className="w-1.5 h-1.5 rounded-full bg-red-500" />
              <span>{preset.name}</span>
              <span className="text-[11px] font-mono text-slate-500 font-normal">
                ({preset.widthMeters}x{preset.heightMeters}m)
              </span>
            </button>
          ))}
        </div>

        {/* ANA ÇALIŞMA ALANI: 3D GÖRÜNTÜLEYİCİ + KONTROL PANELİ */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
          {/* SOL: 3D CANLI VIEWPORT (7 KOLON) */}
          <div className="lg:col-span-7 space-y-4">
            {/* AI MEKAN SİMÜLATÖRÜNE GEÇİŞ AFİŞİ */}
            <a
              href="#ai-simulator"
              className="p-3.5 rounded-2xl bg-gradient-to-r from-purple-950/70 via-slate-900 to-red-950/70 border border-purple-800/60 hover:border-purple-500 transition-all flex items-center justify-between gap-3 group shadow-xl"
            >
              <div className="flex items-center gap-2.5">
                <div className="w-8 h-8 rounded-xl bg-purple-600/30 text-purple-400 flex items-center justify-center shrink-0">
                  <Sparkles className="w-4 h-4" />
                </div>
                <div className="text-left">
                  <div className="text-xs font-bold text-white flex items-center gap-1.5">
                    <span>Ekranı Nereye Koyacaksınız? Mekanın Fotoğrafını Yükleyin!</span>
                    <span className="text-[10px] font-bold uppercase px-1.5 py-0.5 rounded bg-purple-600 text-white">YENİ AI</span>
                  </div>
                  <div className="text-[11px] text-slate-400">
                    Cephe veya salon fotoğrafınızı çekin; yapay zeka montajı canlı simüle etsin.
                  </div>
                </div>
              </div>
              <span className="text-xs font-bold text-purple-400 group-hover:text-white flex items-center gap-1 shrink-0">
                <span>AI Simülatörü</span>
                <ChevronRight className="w-3.5 h-3.5 group-hover:translate-x-1 transition-transform" />
              </span>
            </a>

            <LedStudio3D
              widthMeters={widthMeters}
              heightMeters={heightMeters}
              pitch={selectedPitch}
              cabinetType={cabinetType}
              environment={environment}
              showCabinetsGrid={showCabinetsGrid}
              contentMode={contentMode}
              customText={customText}
              userImageUrl={userImageUrl}
            />

            {/* VİDEO & İÇERİK KONTROL KONSOLU */}
            <div className="p-4 rounded-2xl bg-slate-900/80 border border-slate-800/90 backdrop-blur-sm flex flex-col sm:flex-row items-center justify-between gap-4">
              <div className="flex items-center gap-2 text-xs font-bold text-slate-300">
                <Tv className="w-4 h-4 text-red-500" />
                <span>3D Ekran Modu:</span>
              </div>

              <div className="flex flex-wrap items-center gap-1.5">
                {[
                  { id: "commercial", label: "Vitrin Reklamı" },
                  { id: "cyber", label: "4K Neon" },
                  { id: "nature", label: "HDR Doğa" },
                  { id: "grid", label: "Montaj Izgarası" },
                  { id: "custom", label: "Kendi Yazını Yaz" },
                ].map((item) => (
                  <button
                    key={item.id}
                    type="button"
                    onClick={() => setContentMode(item.id as any)}
                    className={`px-3 py-1.5 rounded-xl text-xs font-semibold transition-all ${
                      contentMode === item.id
                        ? "bg-red-600 text-white shadow-md shadow-red-600/25"
                        : "bg-slate-800/70 hover:bg-slate-800 text-slate-300"
                    }`}
                  >
                    {item.label}
                  </button>
                ))}

                {/* Kendi Görselini Yükle Butonu */}
                <label className={`px-3 py-1.5 rounded-xl text-xs font-semibold transition-all cursor-pointer flex items-center gap-1 ${
                  contentMode === "user_image"
                    ? "bg-red-600 text-white shadow-md shadow-red-600/25"
                    : "bg-slate-800/70 hover:bg-slate-800 text-slate-300"
                }`}>
                  <span>📸 Fotoğraf Yükle</span>
                  <input
                    type="file"
                    accept="image/*"
                    onChange={handleScreenImageUpload}
                    className="hidden"
                  />
                </label>
              </div>
            </div>

            {/* Özel Metin Girişi (contentMode === 'custom' ise aktif) */}
            {contentMode === "custom" && (
              <div className="p-4 rounded-2xl bg-gradient-to-r from-red-950/40 via-slate-900/80 to-slate-900/80 border border-red-900/60 flex flex-col sm:flex-row items-center gap-3 animate-in fade-in duration-200">
                <div className="flex items-center gap-2 text-xs font-bold text-red-400 shrink-0">
                  <Type className="w-4 h-4" />
                  <span>Ekranda Görünecek Yazı:</span>
                </div>
                <input
                  type="text"
                  value={customText}
                  onChange={(e) => setCustomText(e.target.value)}
                  placeholder="Şirket veya Proje Adınızı Yazın..."
                  maxLength={40}
                  className="flex-1 w-full bg-slate-950 border border-slate-700 rounded-xl px-3.5 py-2 text-sm text-white focus:outline-none focus:border-red-500"
                />
              </div>
            )}
          </div>

          {/* SAĞ: PARAMETRİK AYARLAR VE MÜHENDİSLİK HESAPLARI (5 KOLON) */}
          <div className="lg:col-span-5 space-y-5">
            {/* KART 1: ÖLÇÜ & BOYUT AYARI */}
            <div className="p-5 rounded-2xl bg-slate-900/80 border border-slate-800/90 shadow-xl backdrop-blur-sm space-y-4">
              <div className="flex items-center justify-between border-b border-slate-800 pb-3">
                <h3 className="text-sm font-bold text-white flex items-center gap-2">
                  <Sliders className="w-4 h-4 text-red-500" />
                  1. Ekran Boyutları (En x Boy)
                </h3>
                <span className="text-xs font-mono font-bold text-emerald-400">
                  {metrics.areaM2.toFixed(2)} m²
                </span>
              </div>

              {/* Genişlik Kaydırıcısı */}
              <div className="space-y-1.5">
                <div className="flex items-center justify-between text-xs">
                  <span className="text-slate-400">Genişlik (En):</span>
                  <span className="font-mono font-bold text-white text-sm">
                    {widthMeters.toFixed(2)} metre
                  </span>
                </div>
                <input
                  type="range"
                  min={1.0}
                  max={12.0}
                  step={0.5}
                  value={widthMeters}
                  onChange={(e) => setWidthMeters(parseFloat(e.target.value))}
                  className="w-full accent-red-600 cursor-pointer h-2 bg-slate-800 rounded-lg"
                />
                <div className="flex justify-between text-[10px] text-slate-500 font-mono">
                  <span>1.0m</span>
                  <span>6.0m</span>
                  <span>12.0m</span>
                </div>
              </div>

              {/* Yükseklik Kaydırıcısı */}
              <div className="space-y-1.5">
                <div className="flex items-center justify-between text-xs">
                  <span className="text-slate-400">Yükseklik (Boy):</span>
                  <span className="font-mono font-bold text-white text-sm">
                    {heightMeters.toFixed(2)} metre
                  </span>
                </div>
                <input
                  type="range"
                  min={1.0}
                  max={8.0}
                  step={0.5}
                  value={heightMeters}
                  onChange={(e) => setHeightMeters(parseFloat(e.target.value))}
                  className="w-full accent-red-600 cursor-pointer h-2 bg-slate-800 rounded-lg"
                />
                <div className="flex justify-between text-[10px] text-slate-500 font-mono">
                  <span>1.0m</span>
                  <span>4.0m</span>
                  <span>8.0m</span>
                </div>
              </div>

              {/* Kabin Izgarası Aç/Kapa Switch */}
              <div className="pt-2 flex items-center justify-between border-t border-slate-800 text-xs">
                <span className="text-slate-400 flex items-center gap-1.5">
                  <Grid3X3 className="w-3.5 h-3.5 text-slate-500" />
                  Kabin Birleşim Çizgilerini Göster
                </span>
                <button
                  type="button"
                  onClick={() => setShowCabinetsGrid((prev) => !prev)}
                  className={`w-10 h-5 rounded-full transition-colors relative flex items-center px-0.5 ${
                    showCabinetsGrid ? "bg-red-600" : "bg-slate-700"
                  }`}
                >
                  <span
                    className={`w-4 h-4 rounded-full bg-white shadow-sm transition-transform ${
                      showCabinetsGrid ? "translate-x-5" : "translate-x-0"
                    }`}
                  />
                </button>
              </div>
            </div>

            {/* KART 2: PITCH (PİKSEL ARALIĞI) SEÇİMİ */}
            <div className="p-5 rounded-2xl bg-slate-900/80 border border-slate-800/90 shadow-xl backdrop-blur-sm space-y-4">
              <div className="flex items-center justify-between border-b border-slate-800 pb-3">
                <h3 className="text-sm font-bold text-white flex items-center gap-2">
                  <Layers className="w-4 h-4 text-red-500" />
                  2. Piksel Aralığı (Pitch Seçimi)
                </h3>

                {/* Filtre Sekmeleri */}
                <div className="flex items-center gap-1 p-0.5 rounded-lg bg-slate-800/80 text-[11px]">
                  <button
                    type="button"
                    onClick={() => setPitchTab("all")}
                    className={`px-2 py-0.5 rounded ${pitchTab === "all" ? "bg-red-600 text-white font-bold" : "text-slate-400"}`}
                  >
                    Tümü
                  </button>
                  <button
                    type="button"
                    onClick={() => setPitchTab("indoor")}
                    className={`px-2 py-0.5 rounded ${pitchTab === "indoor" ? "bg-red-600 text-white font-bold" : "text-slate-400"}`}
                  >
                    İç Mekan
                  </button>
                  <button
                    type="button"
                    onClick={() => setPitchTab("outdoor")}
                    className={`px-2 py-0.5 rounded ${pitchTab === "outdoor" ? "bg-red-600 text-white font-bold" : "text-slate-400"}`}
                  >
                    Dış Mekan
                  </button>
                </div>
              </div>

              {/* Pitch Seçim Listesi (Hızlı Grid) */}
              <div className="grid grid-cols-2 sm:grid-cols-3 gap-2">
                {filteredPitches.map((p) => {
                  const isSelected = selectedPitch.id === p.id;
                  return (
                    <button
                      key={p.id}
                      type="button"
                      onClick={() => setSelectedPitch(p)}
                      className={`p-2.5 rounded-xl border text-left transition-all relative ${
                        isSelected
                          ? "bg-red-950/70 border-red-500 text-white shadow-md shadow-red-900/30"
                          : "bg-slate-950/60 border-slate-800 text-slate-300 hover:border-slate-700 hover:bg-slate-800/50"
                      }`}
                    >
                      <div className="flex items-center justify-between">
                        <span className="font-bold text-xs">{p.id.toUpperCase()}</span>
                        {isSelected && <Check className="w-3.5 h-3.5 text-red-400 stroke-[3]" />}
                      </div>
                      <div className="text-[10px] text-slate-400 mt-0.5">
                        {p.environment === "indoor" ? "İç Mekan" : "Dış Mekan IP65"}
                      </div>
                      <div className="text-[10px] font-mono text-emerald-400 mt-1 font-semibold">
                        Min. {p.minDistance}m
                      </div>
                    </button>
                  );
                })}
              </div>

              {/* Seçilen Pitch Özeti */}
              <div className="p-3 rounded-xl bg-slate-950/70 border border-slate-800/80 text-xs text-slate-300 space-y-1">
                <div className="flex items-center justify-between font-bold text-white">
                  <span>{selectedPitch.name}</span>
                  <span className="text-amber-400 font-mono">{selectedPitch.brightnessNits} Nits</span>
                </div>
                <p className="text-[11px] text-slate-400 leading-relaxed">
                  {selectedPitch.description}
                </p>
              </div>
            </div>

            {/* KART 3: MONTAJ ORTAMI VE KABİN TÜRÜ */}
            <div className="p-5 rounded-2xl bg-slate-900/80 border border-slate-800/90 shadow-xl backdrop-blur-sm space-y-3">
              <h3 className="text-sm font-bold text-white flex items-center gap-2 border-b border-slate-800 pb-2.5">
                <Building2 className="w-4 h-4 text-red-500" />
                3. Montaj Ortamı &amp; Altyapı
              </h3>

              <div className="grid grid-cols-3 gap-2">
                {[
                  { id: "showroom", label: "Showroom", desc: "Zemin Standı", icon: Tv },
                  { id: "indoor", label: "İç Mekan", desc: "Salon Duvarı", icon: Warehouse },
                  { id: "outdoor", label: "Dış Mekan", desc: "Sahne / Totem", icon: Building2 },
                ].map((item) => {
                  const Icon = item.icon;
                  const isSel = environment === item.id;
                  return (
                    <button
                      key={item.id}
                      type="button"
                      onClick={() => setEnvironment(item.id as any)}
                      className={`p-2.5 rounded-xl border text-center transition-all ${
                        isSel
                          ? "bg-red-950/60 border-red-500 text-white"
                          : "bg-slate-950/50 border-slate-800 text-slate-400 hover:text-white hover:bg-slate-800/60"
                      }`}
                    >
                      <Icon className="w-4 h-4 mx-auto mb-1 text-red-400" />
                      <div className="text-xs font-bold">{item.label}</div>
                      <div className="text-[10px] text-slate-500">{item.desc}</div>
                    </button>
                  );
                })}
              </div>
            </div>

            {/* KART 4: MÜHENDİSLİK HESAPLARI & TEKNİK RAPOR */}
            <div className="p-5 rounded-2xl bg-gradient-to-br from-slate-900 via-slate-900 to-slate-950 border border-slate-800 shadow-2xl space-y-3.5">
              <div className="flex items-center justify-between border-b border-slate-800 pb-2.5">
                <h3 className="text-sm font-bold text-white flex items-center gap-2">
                  <Zap className="w-4 h-4 text-amber-400" />
                  Mühendislik &amp; Donanım Raporu
                </h3>
                <span className="text-[10px] font-bold uppercase tracking-wider px-2 py-0.5 rounded-full bg-emerald-950/80 border border-emerald-800/80 text-emerald-400">
                  Otomatik Hesaplandı
                </span>
              </div>

              <div className="grid grid-cols-2 gap-3 text-xs">
                <div className="p-2.5 rounded-xl bg-slate-950/80 border border-slate-800/80">
                  <div className="text-slate-400 text-[11px]">Toplam Çözünürlük:</div>
                  <div className="font-mono font-bold text-white text-sm mt-0.5">
                    {metrics.horizPixels} × {metrics.vertPixels} px
                  </div>
                  <div className="text-[10px] text-slate-500 font-mono">
                    ({(metrics.totalPixels / 1000000).toFixed(2)} MPiksel)
                  </div>
                </div>

                <div className="p-2.5 rounded-xl bg-slate-950/80 border border-slate-800/80">
                  <div className="text-slate-400 text-[11px]">Kabin / Modül Adedi:</div>
                  <div className="font-mono font-bold text-white text-sm mt-0.5">
                    {metrics.totalCabinets} Kabin ({metrics.cabCols}x{metrics.cabRows})
                  </div>
                  <div className="text-[10px] text-slate-500 font-mono">
                    {metrics.totalModules} Adet SMD Modül
                  </div>
                </div>

                <div className="p-2.5 rounded-xl bg-slate-950/80 border border-slate-800/80">
                  <div className="text-slate-400 text-[11px]">İzleme Mesafesi:</div>
                  <div className="font-mono font-bold text-white text-sm mt-0.5">
                    Min {selectedPitch.minDistance}m
                  </div>
                  <div className="text-[10px] text-slate-500">
                    Optimum: {selectedPitch.optimumDistance}
                  </div>
                </div>

                <div className="p-2.5 rounded-xl bg-slate-950/80 border border-slate-800/80">
                  <div className="text-slate-400 text-[11px]">Güç Tüketimi (Elektrik):</div>
                  <div className="font-mono font-bold text-white text-sm mt-0.5">
                    Maks {metrics.maxPowerKw.toFixed(1)} kW
                  </div>
                  <div className="text-[10px] text-emerald-400 font-mono">
                    Ort. {metrics.avgPowerKw.toFixed(1)} kW
                  </div>
                </div>
              </div>

              {/* Video Processor Seçimi */}
              <div className="p-2.5 rounded-xl bg-slate-950/80 border border-slate-800/80 flex items-center gap-2.5 text-xs">
                <Cpu className="w-5 h-5 text-blue-400 shrink-0" />
                <div>
                  <div className="text-[10px] text-slate-400 uppercase font-semibold">
                    Önerilen Video İşlemci Modeli
                  </div>
                  <div className="font-bold text-white text-xs">{metrics.processor}</div>
                </div>
              </div>

              {/* FİYAT & ÇAĞRI BUTONLARI */}
              <div className="pt-2 space-y-2">
                <button
                  type="button"
                  onClick={handleSendToWhatsApp}
                  className="w-full py-3.5 px-4 rounded-xl text-xs sm:text-sm font-bold text-white bg-emerald-600 hover:bg-emerald-500 active:scale-[0.98] transition-all shadow-lg shadow-emerald-600/25 flex items-center justify-center gap-2"
                >
                  <MessageCircle className="w-4 h-4 fill-white" />
                  <span>3D Tasarımı WhatsApp ile Fiyatlandır</span>
                </button>

                <button
                  type="button"
                  onClick={handleOpenQuoteForm}
                  className="w-full py-3 px-4 rounded-xl text-xs sm:text-sm font-bold text-slate-200 bg-slate-800/90 hover:bg-slate-800 hover:text-white border border-slate-700 transition-all flex items-center justify-center gap-2"
                >
                  <FileText className="w-4 h-4 text-red-400" />
                  <span>Yerinde Keşif &amp; Resmi Teklif Formu</span>
                </button>
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
