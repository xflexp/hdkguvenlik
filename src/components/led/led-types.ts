export interface PitchSpec {
  id: string;
  name: string;
  pitchMm: number;
  environment: "indoor" | "outdoor";
  brightnessNits: number;
  refreshRate: number; // Hz
  minDistance: number; // metre
  optimumDistance: string; // metre aralığı
  pixelsPerM2: number;
  moduleSizeMm: string;
  description: string;
  idealUsage: string;
  approxPricePerM2TL: number; // Yaklaşık m² fiyatı (donanım + kabin + altyapı)
}

export const PITCH_OPTIONS: PitchSpec[] = [
  {
    id: "p1.53",
    name: "P1.53 Ultra HD",
    pitchMm: 1.53,
    environment: "indoor",
    brightnessNits: 800,
    refreshRate: 3840,
    minDistance: 1.5,
    optimumDistance: "2 - 6 m",
    pixelsPerM2: 428000,
    moduleSizeMm: "320x160",
    description: "Yakın mesafeden bile pikselleri kesinlikle fark edilmeyen kristal netliğinde sinematik görüntü kalitesi.",
    idealUsage: "TV stüdyoları, komuta kontrol merkezleri, VIP toplantı ve yönetim odaları.",
    approxPricePerM2TL: 42000,
  },
  {
    id: "p1.86",
    name: "P1.86 High Definition",
    pitchMm: 1.86,
    environment: "indoor",
    brightnessNits: 900,
    refreshRate: 3840,
    minDistance: 1.8,
    optimumDistance: "2.5 - 8 m",
    pixelsPerM2: 288900,
    moduleSizeMm: "320x160",
    description: "Üst düzey iç mekan sunumları, konferanslar ve lüks mağaza vitrinleri için kusursuz çözünürlük.",
    idealUsage: "Konferans salonları, lüks mağazalar, otel lobileri, şirket fuayeleri.",
    approxPricePerM2TL: 35000,
  },
  {
    id: "p2",
    name: "P2.0 Premium İç Mekan",
    pitchMm: 2.0,
    environment: "indoor",
    brightnessNits: 1000,
    refreshRate: 3840,
    minDistance: 2.0,
    optimumDistance: "3 - 10 m",
    pixelsPerM2: 250000,
    moduleSizeMm: "320x160",
    description: "Yüksek piksel yoğunluğu ile mükemmel metin ve video okunurluğu.",
    idealUsage: "Belediye meclis salonları, üniversiteler, kongre merkezleri, showroomlar.",
    approxPricePerM2TL: 31000,
  },
  {
    id: "p2.5",
    name: "P2.5 İç Mekan (En Çok Satan)",
    pitchMm: 2.5,
    environment: "indoor",
    brightnessNits: 1100,
    refreshRate: 3840,
    minDistance: 2.5,
    optimumDistance: "3.5 - 12 m",
    pixelsPerM2: 160000,
    moduleSizeMm: "320x160",
    description: "Fiyat/performans oranında iç mekan projelerinin tartışmasız 1 numaralı tercihi.",
    idealUsage: "Düğün salonları, ibadethaneler, mağaza içi vitrinler, toplantı salonları, restoranlar.",
    approxPricePerM2TL: 26000,
  },
  {
    id: "p3",
    name: "P3.0 İç & Yarı Dış Mekan",
    pitchMm: 3.0,
    environment: "indoor",
    brightnessNits: 1300,
    refreshRate: 1920,
    minDistance: 3.0,
    optimumDistance: "4 - 15 m",
    pixelsPerM2: 111111,
    moduleSizeMm: "192x192",
    description: "Geniş salonlar, yüksek tavanlı etkinlik alanları ve yarı açık mekanlar için ideal.",
    idealUsage: "Büyük düğün salonları, fuar stantları, spor kompleksleri, AVM atriumları.",
    approxPricePerM2TL: 22000,
  },
  {
    id: "p3.91",
    name: "P3.91 Sahne & Kiralık (Rental)",
    pitchMm: 3.91,
    environment: "outdoor",
    brightnessNits: 4500,
    refreshRate: 3840,
    minDistance: 3.5,
    optimumDistance: "5 - 20 m",
    pixelsPerM2: 65536,
    moduleSizeMm: "250x250",
    description: "Hızlı kilitli die-cast alüminyum kabinli, tak-çıkar sahne ve organizasyon ekranı.",
    idealUsage: "Konser sahneleri, festival alanları, açık hava düğünleri, kiralama şirketleri.",
    approxPricePerM2TL: 29000,
  },
  {
    id: "p4",
    name: "P4.0 Dış Mekan SMD",
    pitchMm: 4.0,
    environment: "outdoor",
    brightnessNits: 5500,
    refreshRate: 3840,
    minDistance: 4.0,
    optimumDistance: "6 - 25 m",
    pixelsPerM2: 62500,
    moduleSizeMm: "320x160",
    description: "Doğrudan güneş ışığı altında dahi yüksek kontrast ve canlı renk sunan dış mekan ekranı.",
    idealUsage: "Cadde cepheli dükkan üstleri, tabela ekranları, benzinlikler, okul bahçeleri.",
    approxPricePerM2TL: 28000,
  },
  {
    id: "p5",
    name: "P5.0 Dış Mekan (En Çok Tercih Edilen)",
    pitchMm: 5.0,
    environment: "outdoor",
    brightnessNits: 6500,
    refreshRate: 3840,
    minDistance: 5.0,
    optimumDistance: "8 - 35 m",
    pixelsPerM2: 40000,
    moduleSizeMm: "320x160",
    description: "Şiddetli yağmur, kar ve doğrudan güneşe tam dayanıklı (IP65) dış cephe standardı.",
    idealUsage: "Bina dış cepheleri, cadde totemleri, kavşak reklam panoları, stadyumlar.",
    approxPricePerM2TL: 24000,
  },
  {
    id: "p6",
    name: "P6.0 Dış Mekan Geniş Alan",
    pitchMm: 6.0,
    environment: "outdoor",
    brightnessNits: 7000,
    refreshRate: 1920,
    minDistance: 6.0,
    optimumDistance: "10 - 50 m",
    pixelsPerM2: 27777,
    moduleSizeMm: "192x192",
    description: "Uzak mesafeden net görünen, ekonomik ve yüksek parlaklıklı dev ekran çözümü.",
    idealUsage: "Otoyol kenarı reklam kuleleri, fabrika çatı panoları, spor sahaları.",
    approxPricePerM2TL: 21000,
  },
  {
    id: "p10",
    name: "P10 Dış Mekan Dev Billboard",
    pitchMm: 10.0,
    environment: "outdoor",
    brightnessNits: 7500,
    refreshRate: 1920,
    minDistance: 10.0,
    optimumDistance: "15 - 100 m",
    pixelsPerM2: 10000,
    moduleSizeMm: "320x160",
    description: "Çok uzak mesafelerden fark edilen devasa ebatlı reklam panoları için en ekonomik seçenek.",
    idealUsage: "Stadyum skorboardları, otoyol dev billboardlar, maden/şantiye bilgilendirme panoları.",
    approxPricePerM2TL: 17500,
  },
];

export interface PresetConfig {
  id: string;
  name: string;
  category: string;
  widthMeters: number;
  heightMeters: number;
  pitchId: string;
  environment: "showroom" | "indoor" | "outdoor";
  description: string;
}

export const PRESET_CONFIGS: PresetConfig[] = [
  {
    id: "vitrin",
    name: "Mağaza & Vitrin Ekranı",
    category: "İç Mekan",
    widthMeters: 2.0,
    heightMeters: 1.5,
    pitchId: "p2.5",
    environment: "indoor",
    description: "AVM içi ve cadde mağazaları için en popüler vitrin boyutu (3.00 m²).",
  },
  {
    id: "dugun_konferans",
    name: "Konferans & Düğün Salonu",
    category: "İç Mekan",
    widthMeters: 4.0,
    heightMeters: 2.5,
    pitchId: "p2.5",
    environment: "indoor",
    description: "10 m² dev sahne arkası arka plan ekranı, HD görüntü ve canlı yayın.",
  },
  {
    id: "bina_cephe",
    name: "Bina Dış Cephe Ekranı",
    category: "Dış Mekan",
    widthMeters: 6.0,
    heightMeters: 3.5,
    pitchId: "p5",
    environment: "outdoor",
    description: "21 m² yüksek parlaklıklı IP65 su geçirmez cadde cephe ekranı.",
  },
  {
    id: "cadde_totem",
    name: "Cadde Reklam Totemi",
    category: "Dış Mekan",
    widthMeters: 3.0,
    heightMeters: 2.0,
    pitchId: "p4",
    environment: "outdoor",
    description: "Kavşak ve cadde kenarları için çift veya tek yönlü LED tabela (6 m²).",
  },
  {
    id: "dev_sahne",
    name: "Dev Sahne & Konser Ekranı",
    category: "Sahne / Kiralık",
    widthMeters: 8.0,
    heightMeters: 4.5,
    pitchId: "p3.91",
    environment: "outdoor",
    description: "36 m² ultra geniş sahne arkası, hızlı kurulumlu die-cast kiralık panel.",
  },
];
