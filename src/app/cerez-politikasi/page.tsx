import { Metadata } from "next";
import Navbar from "@/components/Navbar";
import Footer from "@/components/Footer";
import WhatsAppFloat from "@/components/WhatsAppFloat";
import CookieManageButton from "@/components/CookieManageButton";
import { 
  Cookie, 
  ShieldCheck, 
  ChevronRight, 
  Lock, 
  BarChart3, 
  Sliders, 
  Megaphone, 
  Settings2, 
  HelpCircle, 
  Globe, 
  Phone, 
  Mail, 
  MapPin 
} from "lucide-react";
import Link from "next/link";

export const metadata: Metadata = {
  title: "Çerez Politikası (Cookie Policy) | HDK Güvenlik",
  description:
    "HDK Güvenlik web sitesi çerez kullanım politikası, kullanılan çerez türleri, saklama süreleri ve 6698 sayılı KVKK kapsamında çerez izinlerini yönetme rehberi.",
};

export default function CerezPolitikasiPage() {
  const cookieList = [
    {
      name: "hdk_cookie_consent",
      provider: "HDK Güvenlik (Birinci Taraf)",
      type: "Zorunlu",
      duration: "1 Yıl",
      purpose: "Ziyaretçinin onay verdiği veya reddettiği çerez kategorilerini güvenle saklar.",
    },
    {
      name: "hdk_theme",
      provider: "HDK Güvenlik (Birinci Taraf)",
      type: "Zorunlu",
      duration: "Kalıcı (Yerel)",
      purpose: "Kullanıcının tercih ettiği açık veya koyu (dark mode) tema görünümünü hatırlar.",
    },
    {
      name: "session_token / hdk_admin",
      provider: "HDK Güvenlik (Birinci Taraf)",
      type: "Zorunlu",
      duration: "Oturum Süresince",
      purpose: "Yönetici paneli giriş güvenliği ve CSRF form saldırı korumasını sağlar.",
    },
    {
      name: "_ga, _gid, _ga_*",
      provider: "Google Analytics",
      type: "Analitik",
      duration: "2 Yıl / 24 Saat",
      purpose: "Hangi kamera paketlerinin daha çok incelendiğini ve sayfa hızlarını anonim ölçer.",
    },
    {
      name: "hdk_ai_chat / hdk_calc",
      provider: "HDK Güvenlik (Birinci Taraf)",
      type: "İşlevsel",
      duration: "30 Gün",
      purpose: "Yapay zeka asistanı sohbet geçmişini ve kamera disk hesaplayıcı değerlerini hatırlar.",
    },
    {
      name: "_gcl_au, _fbp",
      provider: "Google / Meta",
      type: "Pazarlama",
      duration: "90 Gün",
      purpose: "Kullanıcıların ilgisini çekebilecek indirimli güvenlik kamerası kampanyalarını gösterir.",
    },
  ];

  return (
    <div className="min-h-screen flex flex-col bg-white dark:bg-slate-950 text-slate-900 dark:text-slate-100 transition-colors duration-300 selection:bg-red-500 selection:text-white">
      <Navbar />

      <main className="flex-1 pt-28 pb-20">
        {/* Header Hero */}
        <section className="bg-gradient-to-b from-slate-50 via-white to-slate-50/50 dark:from-slate-950 dark:via-slate-900 dark:to-slate-950 py-12 border-b border-slate-200/80 dark:border-slate-800 transition-colors duration-300">
          <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8">
            <div className="flex items-center gap-2 text-xs font-semibold text-slate-500 dark:text-slate-400 mb-4">
              <Link href="/" className="hover:text-red-600 dark:hover:text-red-400 transition-colors">
                Anasayfa
              </Link>
              <ChevronRight className="w-3.5 h-3.5 text-slate-400 dark:text-slate-500" />
              <span className="text-red-600 dark:text-red-400">Çerez Politikası</span>
            </div>

            <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-red-50 dark:bg-red-950/60 border border-red-100 dark:border-red-900/60 text-red-700 dark:text-red-400 text-xs font-semibold uppercase tracking-wider mb-4">
              <Cookie className="w-3.5 h-3.5 text-red-600 dark:text-red-400" />
              6698 Sayılı KVKK &amp; GDPR Uyumlu
            </div>

            <h1 className="text-3xl sm:text-4xl font-extrabold text-slate-900 dark:text-white tracking-tight mb-4">
              Çerez (Cookie) Kullanım Politikası
            </h1>
            <p className="text-sm sm:text-base text-slate-600 dark:text-slate-300 leading-relaxed">
              HDK Güvenlik Sistemleri olarak web sitemizi ziyaret eden tüm kullanıcılarımızın kişisel verilerinin korunmasına ve şeffaf bir dijital deneyim yaşamalarına azami özen gösteriyoruz.
            </p>
          </div>
        </section>

        {/* İçerik */}
        <section className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 pt-10">
          {/* Canlı Tercih Yönetimi Kartı */}
          <div className="mb-10 p-6 rounded-2xl bg-gradient-to-br from-red-50 via-white to-red-50/30 dark:from-slate-900 dark:via-slate-900 dark:to-red-950/20 border border-red-100 dark:border-red-900/40 shadow-sm flex flex-col sm:flex-row items-start sm:items-center justify-between gap-5">
            <div className="space-y-1">
              <div className="flex items-center gap-2">
                <Settings2 className="w-5 h-5 text-red-600 dark:text-red-400" />
                <h3 className="text-base font-bold text-slate-900 dark:text-white">
                  Çerez Tercihlerinizi İstediğiniz An Değiştirebilirsiniz
                </h3>
              </div>
              <p className="text-xs sm:text-sm text-slate-600 dark:text-slate-400 max-w-xl">
                Zorunlu olmayan analitik, işlevsel veya pazarlama çerezlerine verdiğiniz izinleri tek tıkla güncelleyebilir veya iptal edebilirsiniz.
              </p>
            </div>
            <CookieManageButton variant="primary">
              Çerez Ayarlarını Aç
            </CookieManageButton>
          </div>

          <div className="space-y-10 text-sm sm:text-base text-slate-700 dark:text-slate-300 leading-relaxed">
            {/* 1. Çerez Nedir */}
            <div>
              <h2 className="text-xl font-bold text-slate-950 dark:text-white mb-3 flex items-center gap-2">
                <HelpCircle className="w-5 h-5 text-red-600 dark:text-red-400" />
                1. Çerez (Cookie) Nedir ve Neden Kullanılır?
              </h2>
              <p>
                Çerezler (cookies), bir web sitesini ziyaret ettiğinizde tarayıcınız aracılığıyla cihazınıza (bilgisayar, cep telefonu veya tablet) kaydedilen küçük boyutlu metin dosyalarıdır. Çerezler web sitesinin verimli çalışmasını sağlamak, kullanıcı tercihlerini hatırlamak, oturum güvenliğini korumak ve site kullanım istatistiklerini derlemek amacıyla kullanılır.
              </p>
              <p className="mt-2 text-slate-600 dark:text-slate-400 text-xs sm:text-sm">
                Çerezler cihazınızdaki dosyalara veya kişisel belgelerinize erişemez; yalnızca tarayıcınızın web sitemizle olan etkileşimini güvenli sınırlar içinde işler.
              </p>
            </div>

            {/* 2. Kullanılan Çerez Kategorileri */}
            <div>
              <h2 className="text-xl font-bold text-slate-950 dark:text-white mb-4 flex items-center gap-2">
                <Sliders className="w-5 h-5 text-red-600 dark:text-red-400" />
                2. Sitemizde Kullanılan Çerez Türleri
              </h2>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                {/* Zorunlu */}
                <div className="p-4 rounded-xl bg-slate-50 dark:bg-slate-900 border border-slate-200 dark:border-slate-800">
                  <div className="flex items-center gap-2 mb-2 text-slate-900 dark:text-white font-bold text-sm">
                    <Lock className="w-4 h-4 text-red-600 dark:text-red-400" />
                    Zorunlu (Gerekli) Çerezler
                  </div>
                  <p className="text-xs text-slate-600 dark:text-slate-400 leading-relaxed">
                    Sitenin çalışması için teknik olarak şarttır. Güvenli oturum açma, form gönderme ve sayfa gezinmesini sağlar. Onaya tabi olmaksızın kullanılır.
                  </p>
                </div>

                {/* Analitik */}
                <div className="p-4 rounded-xl bg-slate-50 dark:bg-slate-900 border border-slate-200 dark:border-slate-800">
                  <div className="flex items-center gap-2 mb-2 text-slate-900 dark:text-white font-bold text-sm">
                    <BarChart3 className="w-4 h-4 text-blue-600 dark:text-blue-400" />
                    Analitik ve Performans Çerezleri
                  </div>
                  <p className="text-xs text-slate-600 dark:text-slate-400 leading-relaxed">
                    Hangi sayfaların kaç kez ziyaret edildiğini ve sistem hızını tamamen anonim olarak ölçümleyerek web deneyimini iyileştirmemize yarar.
                  </p>
                </div>

                {/* İşlevsel */}
                <div className="p-4 rounded-xl bg-slate-50 dark:bg-slate-900 border border-slate-200 dark:border-slate-800">
                  <div className="flex items-center gap-2 mb-2 text-slate-900 dark:text-white font-bold text-sm">
                    <Sliders className="w-4 h-4 text-purple-600 dark:text-purple-400" />
                    İşlevsel Çerezler
                  </div>
                  <p className="text-xs text-slate-600 dark:text-slate-400 leading-relaxed">
                    Yapay zeka asistanı sohbet geçmişi ve kamera kayıt süresi hesaplama aracında girdiğiniz tercihleri hatırlar, kullanım kolaylığı sunar.
                  </p>
                </div>

                {/* Pazarlama */}
                <div className="p-4 rounded-xl bg-slate-50 dark:bg-slate-900 border border-slate-200 dark:border-slate-800">
                  <div className="flex items-center gap-2 mb-2 text-slate-900 dark:text-white font-bold text-sm">
                    <Megaphone className="w-4 h-4 text-amber-600 dark:text-amber-400" />
                    Pazarlama ve Reklam Çerezleri
                  </div>
                  <p className="text-xs text-slate-600 dark:text-slate-400 leading-relaxed">
                    Amasya ve çevre bölgelerde sunduğumuz kamera ve alarm kampanyalarının ilgi duyan doğru kitlelere ulaştırılmasını hedefler.
                  </p>
                </div>
              </div>
            </div>

            {/* 3. Çerez Listesi Tablosu */}
            <div>
              <h2 className="text-xl font-bold text-slate-950 dark:text-white mb-4 flex items-center gap-2">
                <ShieldCheck className="w-5 h-5 text-red-600 dark:text-red-400" />
                3. Sitede Kullanılan Başlıca Çerezlerin Listesi
              </h2>

              <div className="overflow-x-auto rounded-xl border border-slate-200 dark:border-slate-800">
                <table className="w-full text-left text-xs sm:text-sm">
                  <thead className="bg-slate-100 dark:bg-slate-900 text-slate-900 dark:text-slate-100 font-bold border-b border-slate-200 dark:border-slate-800">
                    <tr>
                      <th className="p-3">Çerez Adı</th>
                      <th className="p-3">Sağlayıcı</th>
                      <th className="p-3">Kategori</th>
                      <th className="p-3">Süre</th>
                      <th className="p-3">Amacı</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-200 dark:divide-slate-800 bg-white dark:bg-slate-950">
                    {cookieList.map((item, index) => (
                      <tr key={index} className="hover:bg-slate-50 dark:hover:bg-slate-900/50 transition-colors">
                        <td className="p-3 font-mono font-semibold text-red-600 dark:text-red-400 whitespace-nowrap">
                          {item.name}
                        </td>
                        <td className="p-3 whitespace-nowrap text-slate-600 dark:text-slate-400">
                          {item.provider}
                        </td>
                        <td className="p-3 whitespace-nowrap">
                          <span
                            className={`px-2 py-0.5 rounded-full text-[11px] font-semibold ${
                              item.type === "Zorunlu"
                                ? "bg-slate-100 text-slate-800 dark:bg-slate-800 dark:text-slate-300"
                                : item.type === "Analitik"
                                ? "bg-blue-50 text-blue-700 dark:bg-blue-950/60 dark:text-blue-300"
                                : item.type === "İşlevsel"
                                ? "bg-purple-50 text-purple-700 dark:bg-purple-950/60 dark:text-purple-300"
                                : "bg-amber-50 text-amber-700 dark:bg-amber-950/60 dark:text-amber-300"
                            }`}
                          >
                            {item.type}
                          </span>
                        </td>
                        <td className="p-3 whitespace-nowrap text-slate-600 dark:text-slate-400">
                          {item.duration}
                        </td>
                        <td className="p-3 text-slate-600 dark:text-slate-400 min-w-[200px]">
                          {item.purpose}
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>

            {/* 4. Hukuki Sebepler */}
            <div>
              <h2 className="text-xl font-bold text-slate-950 dark:text-white mb-3">
                4. Çerez İşlemenin Hukuki Sebepleri (6698 Sayılı KVKK)
              </h2>
              <p>
                6698 sayılı Kişisel Verilerin Korunması Kanunu uyarınca:
              </p>
              <ul className="list-disc pl-5 mt-2 space-y-1.5 text-xs sm:text-sm">
                <li>
                  <strong>Zorunlu Çerezler:</strong> KVKK&apos;nın 5. maddesinin 2. fıkrasının (f) bendi gereğince &ldquo;İlgili kişinin temel hak ve özgürlüklerine zarar vermemek kaydıyla, veri sorumlusunun meşru menfaatleri için veri işlenmesinin zorunlu olması&rdquo; hukuki sebebine dayanarak işlenir.
                </li>
                <li>
                  <strong>Analitik, İşlevsel ve Pazarlama Çerezleri:</strong> KVKK&apos;nın 5. maddesinin 1. fıkrası uyarınca ziyaretçinin web sitesine girdiğinde sunduğu <strong>&ldquo;Açık Rıza&rdquo;</strong>sına istinaden işlenir. Rıza verilmediği takdirde bu çerezler çalıştırılmaz.
                </li>
              </ul>
            </div>

            {/* 5. Tarayıcıdan Çerez Silme Rehberi */}
            <div>
              <h2 className="text-xl font-bold text-slate-950 dark:text-white mb-3 flex items-center gap-2">
                <Globe className="w-5 h-5 text-red-600 dark:text-red-400" />
                5. Tarayıcınız Üzerinden Çerezleri Nasıl Yönetebilirsiniz?
              </h2>
              <p>
                Sitemizdeki ayarlar panelinin yanı sıra, kullandığınız internet tarayıcısının ayarlarından da çerezleri dilediğiniz zaman silebilir, engelleyebilir veya belirli siteler için izin verebilirsiniz:
              </p>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 mt-4 text-xs sm:text-sm">
                <div className="p-3.5 rounded-xl border border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-900/50">
                  <h4 className="font-bold text-slate-900 dark:text-white mb-1">Google Chrome</h4>
                  <p className="text-slate-600 dark:text-slate-400">
                    Ayarlar &gt; Gizlilik ve Güvenlik &gt; Çerezler ve diğer site verileri bölümünden çerezleri yönetebilirsiniz.
                  </p>
                </div>

                <div className="p-3.5 rounded-xl border border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-900/50">
                  <h4 className="font-bold text-slate-900 dark:text-white mb-1">Apple Safari</h4>
                  <p className="text-slate-600 dark:text-slate-400">
                    Tercihler &gt; Gizlilik &gt; &ldquo;Tüm Çerezleri Engelle&rdquo; veya site bazlı çerezleri temizleme seçeneklerini kullanabilirsiniz.
                  </p>
                </div>

                <div className="p-3.5 rounded-xl border border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-900/50">
                  <h4 className="font-bold text-slate-900 dark:text-white mb-1">Mozilla Firefox</h4>
                  <p className="text-slate-600 dark:text-slate-400">
                    Seçenekler &gt; Gizlilik ve Güvenlik &gt; Çerezler ve Site Verileri sekmesinden çerez izinlerinizi yönetebilirsiniz.
                  </p>
                </div>

                <div className="p-3.5 rounded-xl border border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-900/50">
                  <h4 className="font-bold text-slate-900 dark:text-white mb-1">Microsoft Edge</h4>
                  <p className="text-slate-600 dark:text-slate-400">
                    Ayarlar &gt; Çerezler ve site izinleri bölümünden çerezleri engelleyebilir veya temizleyebilirsiniz.
                  </p>
                </div>
              </div>
            </div>

            {/* 6. Haklarınız */}
            <div>
              <h2 className="text-xl font-bold text-slate-950 dark:text-white mb-3">
                6. KVKK Kapsamında İlgili Kişi Olarak Haklarınız
              </h2>
              <p>
                6698 sayılı Kanun&apos;un 11. maddesi uyarınca; kişisel verilerinizin işlenip işlenmediğini öğrenme, işlenmişse buna ilişkin bilgi talep etme, işlenme amacını öğrenme, verilerinizin silinmesini veya yok edilmesini talep etme ve kanuna aykırı olarak işlenmesi sebebiyle zarara uğramanız halinde zararın giderilmesini talep etme haklarına sahipsiniz.
              </p>
              <p className="mt-2 text-xs sm:text-sm text-slate-600 dark:text-slate-400">
                Ayrıntılı bilgi için lütfen{" "}
                <Link href="/kvkk" className="text-red-600 dark:text-red-400 font-semibold hover:underline">
                  KVKK Aydınlatma Metnimizi
                </Link>{" "}
                inceleyiniz.
              </p>
            </div>
          </div>

          {/* İletişim & Destek Kartı */}
          <div className="mt-12 p-6 rounded-2xl bg-slate-900 dark:bg-slate-900/90 border border-slate-800 text-white flex flex-col sm:flex-row items-center justify-between gap-6">
            <div className="space-y-1">
              <h3 className="text-base sm:text-lg font-bold">
                Çerez Politikası veya Veri Gizliliği Hakkında Sorularınız mı Var?
              </h3>
              <p className="text-xs sm:text-sm text-slate-400">
                Veri koruma talepleriniz ve sorularınız için bizimle her zaman iletişime geçebilirsiniz.
              </p>
            </div>

            <div className="flex items-center gap-3 shrink-0">
              <CookieManageButton variant="secondary" className="!bg-slate-800 !text-white hover:!bg-slate-700">
                Ayarları Aç
              </CookieManageButton>
              <a
                href="tel:+905372568756"
                className="px-5 py-2.5 rounded-xl bg-red-600 hover:bg-red-500 text-white text-xs sm:text-sm font-semibold transition-all shadow-lg shadow-red-600/25"
              >
                0537 256 87 56
              </a>
            </div>
          </div>
        </section>
      </main>

      <Footer />
      <WhatsAppFloat />
    </div>
  );
}
