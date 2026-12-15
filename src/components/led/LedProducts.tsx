import { 
  Tv, 
  Building2, 
  Sparkles, 
  Radio, 
  Layers, 
  Sun, 
  CloudLightning, 
  ShieldCheck, 
  Cpu, 
  Sliders, 
  ChevronRight,
  Maximize2
} from "lucide-react";

export default function LedProducts() {
  const products = [
    {
      id: "indoor",
      badge: "İç Mekan / Ultra HD",
      title: "İç Mekan Sabit LED Ekranlar",
      pitchRange: "P1.53 • P1.86 • P2.0 • P2.5",
      desc: "Toplantı salonları, kongre merkezleri, düğün salonları, ibadethaneler ve mağazalar için sıfır birleşim çizgili kristal netliğinde görüntü.",
      features: [
        "Sıfır birleşim çizgisi (Zero Seam Bezel)",
        "3840 Hz yüksek tazeleme hızı (Kamera çekiminde titremez)",
        "Geniş 160° yatay ve dikey izleme açısı",
        "Sessiz fansız doğal alüminyum soğutma",
      ],
      idealFor: "Düğün Salonları, Konferans Salonları, Mağazalar, Otel Lobileri",
      accent: "from-blue-600/20 via-slate-900 to-slate-950",
      borderAccent: "group-hover:border-blue-500/50",
    },
    {
      id: "outdoor",
      badge: "Dış Mekan / IP65 Dayanıklı",
      title: "Dış Mekan Bina Cephesi & Cadde LED",
      pitchRange: "P4.0 • P5.0 • P6.0 • P10",
      desc: "Doğrudan yakıcı güneş ışığı, şiddetli yağmur ve kar fırtınasına tam dayanıklı IP65 standardında yüksek parlaklıklı dev ekranlar.",
      features: [
        "7000 Nits ultra yüksek parlaklık (Güneşte parlamaz)",
        "IP65 ön ve arka tam su ve toz geçirmezlik koruması",
        "Enerji tasarruflu yüksek verimli SMD LED teknolojisi",
        "Sensörlü otomatik gece/gündüz parlaklık ayarı",
      ],
      idealFor: "Bina Dış Cepheleri, Cadde Vitrinleri, Meydanlar, Akaryakıt İstasyonları",
      accent: "from-amber-600/20 via-slate-900 to-slate-950",
      borderAccent: "group-hover:border-amber-500/50",
    },
    {
      id: "rental",
      badge: "Sahne & Etkinlik / Kiralık",
      title: "Sahne & Kiralık (Rental) LED Ekranlar",
      pitchRange: "P2.97 • P3.91 Sahne Standardı",
      desc: "Konser, miting, festival, lansman ve fuarlar için saniyeler içinde kilitlenip sökülebilen ultra hafif die-cast alüminyum paneller.",
      features: [
        "Patentli hızlı kilit mekanizması ile hızlı kurulum",
        "Kabin başına yalnızca 7.5 kg hafif tasarım",
        "Kavisli (Curved) içbükey / dışbükey montaj desteği",
        "Özel taşıma hardcase sandıkları dahil paket",
      ],
      idealFor: "Açık Hava Konserleri, Düğün Organizasyonları, Fuarlar, Protokol Sahneleri",
      accent: "from-purple-600/20 via-slate-900 to-slate-950",
      borderAccent: "group-hover:border-purple-500/50",
    },
    {
      id: "totem",
      badge: "Cadde & Yol Boyu / Çift Yönlü",
      title: "LED Totem & Billboard Panoları",
      pitchRange: "P4.0 • P5.0 • P6.0 • P8.0",
      desc: "Kavşak, cadde kenarı ve alışveriş caddelerinde markanızı 24 saat kesintisiz ve yüksek dikkat çekicilikle duyuran bağımsız totem ekranlar.",
      features: [
        "Statik hesaplı fırtınaya dayanıklı çelik konstrüksiyon ayak",
        "Çift taraflı (Double-Sided) veya tek taraflı seçenekler",
        "4G / Wi-Fi ile uzaktan buluttan reklam değiştirme",
        "Termal kontrollü otomatik akıllı fan soğutma sistemi",
      ],
      idealFor: "Kavşaklar, Fabrika Girişleri, Cadde Reklam Direkleri, AVM Otoparkları",
      accent: "from-red-600/20 via-slate-900 to-slate-950",
      borderAccent: "group-hover:border-red-500/50",
    },
  ];

  return (
    <section id="urunler" className="py-16 lg:py-24 bg-slate-950 text-white border-t border-slate-900 relative">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="text-center max-w-3xl mx-auto mb-16">
          <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-slate-900 border border-slate-800 text-slate-400 text-xs font-semibold uppercase tracking-wider mb-4">
            <Tv className="w-3.5 h-3.5 text-red-500" />
            Endüstri Standardı LED Donanımları
          </div>
          <h2 className="text-3xl sm:text-4xl font-extrabold text-white tracking-tight mb-4">
            Her Mekan ve İhtiyaca Özel{" "}
            <span className="bg-gradient-to-r from-red-500 via-rose-400 to-red-600 bg-clip-text text-transparent">
              LED Ekran Çözümleri
            </span>
          </h2>
          <p className="text-sm sm:text-base text-slate-400 leading-relaxed">
            HDK LED olarak iç mekan konferans salonlarından binayı kaplayan dev açık hava cephe ekranlarına kadar anahtar teslim montaj ve teknik destek sağlıyoruz.
          </p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-6 lg:gap-8">
          {products.map((p) => (
            <div
              key={p.id}
              className={`p-6 sm:p-8 rounded-3xl bg-gradient-to-br ${p.accent} border border-slate-800/90 ${p.borderAccent} transition-all duration-300 hover:shadow-2xl hover:scale-[1.01] group flex flex-col justify-between`}
            >
              <div>
                <div className="flex items-center justify-between gap-2 mb-4">
                  <span className="text-xs font-bold uppercase tracking-wider px-3 py-1 rounded-full bg-slate-900/90 border border-slate-700/80 text-white">
                    {p.badge}
                  </span>
                  <span className="text-xs font-mono font-bold text-red-400 bg-red-950/60 border border-red-900/60 px-2.5 py-1 rounded-lg">
                    {p.pitchRange}
                  </span>
                </div>

                <h3 className="text-xl sm:text-2xl font-bold text-white mb-2.5 group-hover:text-red-400 transition-colors">
                  {p.title}
                </h3>
                <p className="text-xs sm:text-sm text-slate-300 leading-relaxed mb-6">
                  {p.desc}
                </p>

                <div className="space-y-2.5 mb-6">
                  <div className="text-xs font-bold uppercase tracking-wider text-slate-400">
                    Öne Çıkan Özellikler:
                  </div>
                  {p.features.map((feat, idx) => (
                    <div key={idx} className="flex items-start gap-2 text-xs sm:text-sm text-slate-300">
                      <span className="w-1.5 h-1.5 rounded-full bg-red-500 mt-1.5 shrink-0" />
                      <span>{feat}</span>
                    </div>
                  ))}
                </div>
              </div>

              <div className="pt-6 border-t border-slate-800/80 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
                <div className="text-xs text-slate-400">
                  <span className="text-slate-500 font-semibold block">İdeal Kullanım:</span>
                  <span className="text-slate-200">{p.idealFor}</span>
                </div>

                <a
                  href="#3d-studio"
                  className="inline-flex items-center gap-1.5 text-xs font-bold text-white bg-slate-900 hover:bg-red-600 border border-slate-700 hover:border-red-500 px-4 py-2 rounded-xl transition-all shrink-0"
                >
                  <span>3D Modelini Gör</span>
                  <ChevronRight className="w-3.5 h-3.5" />
                </a>
              </div>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}
