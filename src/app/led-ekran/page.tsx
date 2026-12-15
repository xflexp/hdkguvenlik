import { Metadata } from "next";
import LedNavbar from "@/components/led/LedNavbar";
import LedConfigurator from "@/components/led/LedConfigurator";
import LedAiVisualizer from "@/components/led/LedAiVisualizer";
import LedProducts from "@/components/led/LedProducts";
import LedComparisonTable from "@/components/led/LedComparisonTable";
import LedQuoteForm from "@/components/led/LedQuoteForm";
import LedFooter from "@/components/led/LedFooter";
import WhatsAppFloat from "@/components/WhatsAppFloat";
import { 
  Sparkles, 
  Tv, 
  Cpu, 
  ShieldCheck, 
  Phone, 
  MessageCircle, 
  Sliders, 
  CheckCircle2, 
  Layers, 
  ArrowRight,
  Sun,
  Flame,
  Award
} from "lucide-react";

export const metadata: Metadata = {
  title: "Amasya LED Ekran & 3D Ekran Tasarım Stüdyosu | HDK LED Sistemleri",
  description:
    "Amasya, Merzifon, Suluova ve çevre iller için P1.53, P2.5, P4, P5 dev LED ekran sistemleri. İnteraktif 3D stüdyomuzda ekranınızı 3 boyutlu tasarlayın, çözünürlük, kabin sayısı ve net fiyatını anında hesaplayın. 2 yıl resmi garantili anahtar teslim montaj.",
  keywords: [
    "Amasya led ekran",
    "Amasya dev ekran",
    "Amasya p2.5 led ekran",
    "Amasya p5 dış mekan led",
    "Düğün salonu led ekran Amasya",
    "Bina cephe led ekran",
    "Kiralık sahne led ekran",
    "Led totem reklam panosu",
    "3D led ekran tasarım",
    "HDK led sistemleri",
    "Merzifon led ekran",
    "Suluova led ekran",
  ],
  openGraph: {
    title: "Amasya LED Ekran & 3D Ekran Tasarım Stüdyosu | HDK LED",
    description:
      "İç ve dış mekan P1.5 - P10 profesyonel LED ekranlar. 3D tasarım stüdyosu ile kendi ekranınızı oluşturun, anında fiyat teklifi alın.",
    url: "https://hdkguvenlik.com/led-ekran",
    siteName: "HDK LED Ekran Sistemleri",
    type: "website",
  },
};

export default function LedEkranPage() {
  const highlights = [
    {
      icon: Sparkles,
      title: "İnteraktif 3D Tasarım",
      desc: "Mobilya tasarlar gibi en, boy, piksel aralığı ve montaj ortamını canlı 3D simülasyonda görün.",
    },
    {
      icon: Cpu,
      title: "Novastar İşlemci Altyapısı",
      desc: "Dünyanın en stabil LED video işlemcileri (TB30, TB60, VX400, VX1000) ile sıfır gecikme.",
    },
    {
      icon: Sun,
      title: "7000 Nits Yüksek Parlaklık",
      desc: "Doğrudan yakıcı güneş ışığı altında bile parlamayan yüksek kontrastlı siyah maskeli SMD LED'ler.",
    },
    {
      icon: ShieldCheck,
      title: "2 Yıl Yerinde Garanti",
      desc: "Kabin, modül, güç kaynağı ve kontrol kartları dahil firmamız güvencesiyle 2 yıl resmi garanti.",
    },
  ];

  return (
    <div className="min-h-screen bg-slate-950 text-white selection:bg-red-600 selection:text-white flex flex-col">
      {/* Özel LED Ekran Navbar */}
      <LedNavbar />

      <main className="flex-1 pt-28">
        {/* HERO SECTION: DEV BAŞLIK VE 3D STÜDYO ÇAĞRISI */}
        <section className="relative py-16 sm:py-24 overflow-hidden border-b border-slate-900">
          {/* Arka plan ışık efektleri ve grid */}
          <div className="absolute inset-0 bg-[linear-gradient(to_right,#1e293b15_1px,transparent_1px),linear-gradient(to_bottom,#1e293b15_1px,transparent_1px)] bg-[size:3.5rem_3.5rem] pointer-events-none" />
          <div className="absolute top-10 left-1/2 -translate-x-1/2 w-[750px] h-[350px] bg-red-600/15 blur-[140px] rounded-full pointer-events-none -z-0" />

          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 relative z-10 text-center">
            {/* Üst Rozet */}
            <div className="inline-flex items-center gap-2.5 px-4 py-1.5 rounded-full bg-slate-900/90 border border-slate-800 text-slate-300 text-xs font-semibold uppercase tracking-wider mb-8 shadow-xl">
              <span className="flex h-2 w-2 relative">
                <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-red-400 opacity-75" />
                <span className="relative inline-flex rounded-full h-2 w-2 bg-red-500" />
              </span>
              HDK LED TEKNOLOJİLERİ • DEV EKRAN SİSTEMLERİ
            </div>

            {/* Manşet */}
            <h1 className="text-4xl sm:text-6xl lg:text-7xl font-black tracking-tight text-white leading-[1.15] max-w-5xl mx-auto mb-6">
              Hayal Ettiğiniz LED Ekranı{" "}
              <span className="bg-gradient-to-r from-red-500 via-rose-400 to-red-600 bg-clip-text text-transparent">
                3 Boyutlu Tasarlayın,
              </span>{" "}
              Canlı Simüle Edin.
            </h1>

            {/* Alt Açıklama */}
            <p className="text-base sm:text-xl text-slate-300 font-normal leading-relaxed max-w-3xl mx-auto mb-10">
              İç mekan konferans ve düğün salonlarından dev dış cephe ekranlarına kadar; P1.5 - P10 arası tüm modelleri 3D stüdyoda boyutlandırın, kabin ve çözünürlük değerlerini anında görün.
            </p>

            {/* Butonlar */}
            <div className="flex flex-col sm:flex-row items-center justify-center gap-4 max-w-md mx-auto mb-16">
              <a
                href="#3d-studio"
                className="w-full sm:w-auto inline-flex items-center justify-center gap-3 px-8 py-4 rounded-2xl text-base font-bold text-white bg-red-600 hover:bg-red-500 shadow-xl shadow-red-600/30 hover:shadow-red-600/50 hover:scale-[1.02] active:scale-[0.98] transition-all"
              >
                <Sparkles className="w-5 h-5" />
                <span>3D Stüdyoda Ekranını Tasarla</span>
              </a>

              <a
                href="https://wa.me/905372568756?text=Merhaba%20HDK%20LED%20Ekran%2C%20LED%20ekran%20projemiz%20i%C3%A7in%20bilgi%20ve%20fiyat%20almak%20istiyorum."
                target="_blank"
                rel="noopener noreferrer"
                className="w-full sm:w-auto inline-flex items-center justify-center gap-3 px-7 py-4 rounded-2xl text-base font-bold text-slate-200 bg-slate-900/90 border border-slate-800 hover:border-slate-700 hover:bg-slate-800 hover:text-white transition-all shadow-md"
              >
                <MessageCircle className="w-5 h-5 text-emerald-400" />
                <span>WhatsApp ile Danışın</span>
              </a>
            </div>

            {/* 4 Ana Avantaj Kartı */}
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 text-left">
              {highlights.map((item, idx) => {
                const Icon = item.icon;
                return (
                  <div
                    key={idx}
                    className="p-5 rounded-2xl bg-slate-900/60 border border-slate-800/80 backdrop-blur-sm hover:border-slate-700 transition-all group"
                  >
                    <div className="w-10 h-10 rounded-xl bg-red-950/60 border border-red-900/60 flex items-center justify-center text-red-400 mb-3 group-hover:scale-110 transition-transform">
                      <Icon className="w-5 h-5" />
                    </div>
                    <h3 className="text-sm font-bold text-white mb-1.5">{item.title}</h3>
                    <p className="text-xs text-slate-400 leading-relaxed">{item.desc}</p>
                  </div>
                );
              })}
            </div>
          </div>
        </section>

        {/* 1. İNTERAKTİF 3D KONFİGÜRATÖR VE STÜDYO (ANA SİSTEM) */}
        <LedConfigurator />

        {/* 2. YAPAY ZEKA MEKAN & CEPHE SİMÜLATÖRÜ (FOTOĞRAF YÜKLEME) */}
        <LedAiVisualizer />

        {/* 3. LED EKRAN KATEGORİLERİ & ÇÖZÜMLERİMİZ */}
        <LedProducts />

        {/* 3. PITCH (P DEĞERİ) KARŞILAŞTIRMA VE SEÇİM REHBERİ */}
        <LedComparisonTable />

        {/* 4. KEŞİF VE TEKLİF FORMU */}
        <LedQuoteForm />
      </main>

      {/* Özel LED Ekran Footer */}
      <LedFooter />

      {/* WhatsApp Canlı Destek Butonu */}
      <WhatsAppFloat />
    </div>
  );
}
