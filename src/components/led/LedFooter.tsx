import Link from "next/link";
import { Tv, Phone, MessageCircle, Mail, MapPin, ArrowLeft, ShieldCheck } from "lucide-react";

export default function LedFooter() {
  const currentYear = new Date().getFullYear();

  return (
    <footer className="bg-slate-950 text-slate-400 border-t border-slate-900 pt-16 pb-12">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="grid grid-cols-1 md:grid-cols-12 gap-8 pb-12 border-b border-slate-800/80">
          {/* Logo & Marka */}
          <div className="md:col-span-5 space-y-4">
            <Link href="/led-ekran" className="inline-flex items-center gap-3 group select-none">
              <div className="bg-white px-2.5 py-1 rounded-xl shadow-md inline-flex items-center">
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img
                  src="/images/hdk-logo.png"
                  alt="HDK LED Ekran Sistemleri"
                  style={{ height: "36px" }}
                  className="w-auto object-contain"
                />
              </div>
              <div className="flex flex-col justify-center border-l border-slate-800 pl-3">
                <span className="text-sm font-black tracking-tight text-white leading-tight">
                  LED TEKNOLOJİLERİ
                </span>
                <span className="text-[11px] font-semibold text-red-400 leading-tight">
                  Amasya &amp; Türkiye Geneli
                </span>
              </div>
            </Link>

            <p className="text-sm text-slate-400 max-w-md leading-relaxed">
              HDK LED Ekran Sistemleri; iç mekan konferans salonları, düğün salonları, bina dış cepheleri, cadde totemleri ve sahne organizasyonları için yüksek çözünürlüklü anahtar teslim LED ekran projeleri üretir.
            </p>

            <div className="pt-2 flex items-center gap-3 text-xs text-slate-400">
              <span className="flex items-center gap-1.5 text-emerald-400 font-semibold">
                <ShieldCheck className="w-4 h-4" />
                2 Yıl Yerinde Birebir Değişim Garantisi
              </span>
            </div>
          </div>

          {/* Hızlı Linkler */}
          <div className="md:col-span-3 space-y-3">
            <h4 className="text-xs font-bold uppercase tracking-wider text-white">
              LED Çözümleri
            </h4>
            <ul className="space-y-2 text-sm">
              <li>
                <a href="#3d-studio" className="hover:text-white transition-colors">
                  3D Ekran Konfigüratörü
                </a>
              </li>
              <li>
                <a href="#urunler" className="hover:text-white transition-colors">
                  İç Mekan Salon LED Ekranları
                </a>
              </li>
              <li>
                <a href="#urunler" className="hover:text-white transition-colors">
                  Dış Mekan Cephe Ekranları
                </a>
              </li>
              <li>
                <a href="#urunler" className="hover:text-white transition-colors">
                  Sahne &amp; Rental Kiralık Paneller
                </a>
              </li>
              <li>
                <a href="#kiyaslama" className="hover:text-white transition-colors">
                  P1.8 vs P2.5 vs P5 Kıyaslama
                </a>
              </li>
            </ul>
          </div>

          {/* İletişim & Ana Site Bağlantısı */}
          <div className="md:col-span-4 space-y-3">
            <h4 className="text-xs font-bold uppercase tracking-wider text-white">
              Teknik Ofis &amp; İletişim
            </h4>
            <ul className="space-y-2 text-sm">
              <li className="flex items-center gap-2">
                <Phone className="w-4 h-4 text-red-500" />
                <a href="tel:+905372568756" className="text-white font-mono font-bold hover:text-red-400 transition-colors">
                  0537 256 87 56
                </a>
              </li>
              <li className="flex items-center gap-2">
                <MessageCircle className="w-4 h-4 text-emerald-500" />
                <a
                  href="https://wa.me/905372568756"
                  target="_blank"
                  rel="noopener noreferrer"
                  className="hover:text-emerald-400 transition-colors"
                >
                  WhatsApp Hızlı Destek
                </a>
              </li>
              <li className="flex items-center gap-2">
                <MapPin className="w-4 h-4 text-slate-500" />
                <span>Merkez / Amasya (Tüm çevre illere keşif ve montaj)</span>
              </li>
            </ul>

            {/* Kamera Sistemleri Ana Sayfasına Dönüş Kartı */}
            <div className="pt-3">
              <Link
                href="/"
                className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl bg-slate-900 border border-slate-800 hover:border-slate-700 text-xs text-slate-300 hover:text-white transition-all group"
              >
                <ArrowLeft className="w-3.5 h-3.5 text-red-500 group-hover:-translate-x-1 transition-transform" />
                <span>HDK Güvenlik &amp; Kamera Sistemleri Ana Sitesi</span>
              </Link>
            </div>
          </div>
        </div>

        {/* Telif & Yasal */}
        <div className="pt-8 flex flex-col sm:flex-row items-center justify-between gap-4 text-xs text-slate-500">
          <p>© {currentYear} HDK LED Ekran Sistemleri. Tüm hakları saklıdır.</p>
          <div className="flex items-center gap-4">
            <Link href="/cerez-politikasi" className="hover:text-slate-300 transition-colors">
              Çerez Politikası
            </Link>
            <Link href="/kvkk" className="hover:text-slate-300 transition-colors">
              KVKK Metni
            </Link>
            <Link href="/gizlilik-politikasi" className="hover:text-slate-300 transition-colors">
              Gizlilik Politikası
            </Link>
          </div>
        </div>
      </div>
    </footer>
  );
}
