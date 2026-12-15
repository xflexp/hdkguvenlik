"use client";

import { useState } from "react";
import { 
  Send, 
  CheckCircle2, 
  Phone, 
  User, 
  MapPin, 
  Layers, 
  Tv, 
  MessageCircle, 
  ShieldCheck, 
  FileText 
} from "lucide-react";

interface LedQuoteFormProps {
  initialSpecs?: {
    widthMeters?: number;
    heightMeters?: number;
    areaM2?: number;
    pitchName?: string;
    resolution?: string;
    totalCabinets?: number;
  };
}

export default function LedQuoteForm({ initialSpecs }: LedQuoteFormProps) {
  const [formData, setFormData] = useState({
    fullName: "",
    phone: "",
    city: "Amasya Merkez",
    screenType: "İç Mekan Sabit Ekran (P2.5)",
    dimensions: initialSpecs
      ? `${initialSpecs.widthMeters?.toFixed(2)}m x ${initialSpecs.heightMeters?.toFixed(2)}m (${initialSpecs.areaM2?.toFixed(2)} m²)`
      : "3.00m x 2.00m (6.00 m²)",
    notes: initialSpecs
      ? `3D Tasarımdan Seçilen Pitch: ${initialSpecs.pitchName || "P2.5"}, Çözünürlük: ${initialSpecs.resolution || ""}, Kabin: ${initialSpecs.totalCabinets || ""} adet`
      : "",
  });

  const [isSubmitting, setIsSubmitting] = useState(false);
  const [isSubmitted, setIsSubmitted] = useState(false);
  const [errorMessage, setErrorMessage] = useState("");

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMessage("");

    if (!formData.fullName.trim() || !formData.phone.trim()) {
      setErrorMessage("Lütfen Ad Soyad ve Telefon numaranızı giriniz.");
      return;
    }

    setIsSubmitting(true);

    try {
      // 1. /api/leads endpointine kaydet
      const response = await fetch("/api/leads", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          fullName: formData.fullName,
          phone: formData.phone,
          location: formData.city,
          propertyType: "LED Ekran Projesi",
          systemType: formData.screenType,
          cameraCount: formData.dimensions, // Boyut bilgisini bu alana taşıyoruz
          notes: formData.notes,
          source: "HDK LED Ekran 3D Stüdyosu",
        }),
      });

      if (!response.ok) {
        throw new Error("Kayıt sırasında bir hata oluştu.");
      }

      setIsSubmitted(true);
    } catch (err: any) {
      setErrorMessage(err.message || "Bir bağlantı hatası oluştu. Lütfen telefon veya WhatsApp ile ulaşınız.");
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleWhatsAppForward = () => {
    const text = `Merhaba HDK LED Ekran, web sitenizdeki LED teklif formunu doldurdum:

Ad Soyad: ${formData.fullName}
Telefon: ${formData.phone}
İl / İlçe: ${formData.city}
Ekran Modeli: ${formData.screenType}
Ebatlar: ${formData.dimensions}
Notlar: ${formData.notes}

Mekanımıza özel yerinde keşif ve net fiyat teklifinizi rica ederim.`;

    window.open(`https://wa.me/905372568756?text=${encodeURIComponent(text)}`, "_blank");
  };

  return (
    <section id="led-teklif-formu" className="py-16 lg:py-24 bg-slate-950 text-white border-t border-slate-900 relative">
      <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="text-center max-w-2xl mx-auto mb-12">
          <div className="inline-flex items-center gap-2 px-3.5 py-1 rounded-full bg-red-950/80 border border-red-800/80 text-red-400 text-xs font-semibold uppercase tracking-wider mb-4">
            <FileText className="w-3.5 h-3.5" />
            Ücretsiz Yerinde Keşif &amp; Fiyat Teklifi
          </div>
          <h2 className="text-3xl sm:text-4xl font-extrabold text-white tracking-tight mb-4">
            LED Ekran Projeniz İçin{" "}
            <span className="bg-gradient-to-r from-red-500 via-rose-400 to-red-600 bg-clip-text text-transparent">
              Hemen Teklif Alın
            </span>
          </h2>
          <p className="text-sm text-slate-400 leading-relaxed">
            Amasya, Merzifon, Suluova ve tüm çevre illerde uzman teknik ekibimiz mekanınızı yerinde inceler; statik yük, elektrik altyapısı ve en uygun izleme mesafesini belirleyerek aynı gün anahtar teslim teklif sunar.
          </p>
        </div>

        {/* Form Kartı */}
        <div className="p-6 sm:p-10 rounded-3xl bg-slate-900/90 border border-slate-800 shadow-2xl backdrop-blur-xl">
          {isSubmitted ? (
            <div className="text-center py-12 space-y-5 animate-in zoom-in-95 duration-300">
              <div className="w-16 h-16 rounded-full bg-emerald-500/20 border border-emerald-500 text-emerald-400 flex items-center justify-center mx-auto">
                <CheckCircle2 className="w-8 h-8 stroke-[2.5]" />
              </div>
              <h3 className="text-2xl font-bold text-white">
                LED Ekran Keşif Talebiniz Alındı!
              </h3>
              <p className="text-sm text-slate-300 max-w-md mx-auto leading-relaxed">
                Talebiniz teknik proje ekibimize iletilmiştir. Mühendisimiz en geç 15 dakika içerisinde telefon numaranızdan sizinle iletişime geçecektir.
              </p>

              <div className="pt-4 flex flex-col sm:flex-row items-center justify-center gap-3">
                <button
                  type="button"
                  onClick={handleWhatsAppForward}
                  className="w-full sm:w-auto px-6 py-3 rounded-xl text-xs sm:text-sm font-bold text-white bg-emerald-600 hover:bg-emerald-500 flex items-center justify-center gap-2 shadow-lg shadow-emerald-600/25 transition-all"
                >
                  <MessageCircle className="w-4 h-4 fill-white" />
                  <span>Teklifi WhatsApp&apos;tan da Gönder</span>
                </button>

                <a
                  href="tel:+905372568756"
                  className="w-full sm:w-auto px-6 py-3 rounded-xl text-xs sm:text-sm font-bold text-slate-200 bg-slate-800 hover:bg-slate-700 flex items-center justify-center gap-2 transition-all"
                >
                  <Phone className="w-4 h-4 text-red-500" />
                  <span>Hemen Ara: 0537 256 87 56</span>
                </a>
              </div>
            </div>
          ) : (
            <form onSubmit={handleSubmit} className="space-y-6">
              {errorMessage && (
                <div className="p-4 rounded-xl bg-red-950/60 border border-red-800/80 text-red-300 text-xs font-semibold">
                  {errorMessage}
                </div>
              )}

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                {/* Ad Soyad */}
                <div className="space-y-1.5">
                  <label className="text-xs font-bold text-slate-300 flex items-center gap-1.5">
                    <User className="w-3.5 h-3.5 text-red-500" />
                    Adınız Soyadınız / Firma Unvanı *
                  </label>
                  <input
                    type="text"
                    required
                    value={formData.fullName}
                    onChange={(e) => setFormData({ ...formData, fullName: e.target.value })}
                    placeholder="Örn: Ahmet Yılmaz / Yılmazlar Düğün Salonu"
                    className="w-full bg-slate-950 border border-slate-800 rounded-xl px-4 py-3 text-sm text-white focus:outline-none focus:border-red-500 transition-colors"
                  />
                </div>

                {/* Telefon Numarası */}
                <div className="space-y-1.5">
                  <label className="text-xs font-bold text-slate-300 flex items-center gap-1.5">
                    <Phone className="w-3.5 h-3.5 text-red-500" />
                    Telefon Numaranız *
                  </label>
                  <input
                    type="tel"
                    required
                    value={formData.phone}
                    onChange={(e) => setFormData({ ...formData, phone: e.target.value })}
                    placeholder="05xx xxx xx xx"
                    className="w-full bg-slate-950 border border-slate-800 rounded-xl px-4 py-3 text-sm text-white focus:outline-none focus:border-red-500 transition-colors"
                  />
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                {/* İl / İlçe */}
                <div className="space-y-1.5">
                  <label className="text-xs font-bold text-slate-300 flex items-center gap-1.5">
                    <MapPin className="w-3.5 h-3.5 text-red-500" />
                    Proje Konumu (İl / İlçe)
                  </label>
                  <select
                    value={formData.city}
                    onChange={(e) => setFormData({ ...formData, city: e.target.value })}
                    className="w-full bg-slate-950 border border-slate-800 rounded-xl px-4 py-3 text-sm text-white focus:outline-none focus:border-red-500 transition-colors"
                  >
                    <option value="Amasya Merkez">Amasya Merkez</option>
                    <option value="Merzifon / Amasya">Merzifon / Amasya</option>
                    <option value="Suluova / Amasya">Suluova / Amasya</option>
                    <option value="Taşova / Amasya">Taşova / Amasya</option>
                    <option value="Gümüşhacıköy / Amasya">Gümüşhacıköy / Amasya</option>
                    <option value="Samsun ve İlçeleri">Samsun ve İlçeleri</option>
                    <option value="Çorum ve İlçeleri">Çorum ve İlçeleri</option>
                    <option value="Tokat ve İlçeleri">Tokat ve İlçeleri</option>
                    <option value="Diğer / Türkiye Geneli">Diğer / Türkiye Geneli</option>
                  </select>
                </div>

                {/* Ekran Türü */}
                <div className="space-y-1.5">
                  <label className="text-xs font-bold text-slate-300 flex items-center gap-1.5">
                    <Tv className="w-3.5 h-3.5 text-red-500" />
                    Tercih Edilen Ekran Kategorisi
                  </label>
                  <select
                    value={formData.screenType}
                    onChange={(e) => setFormData({ ...formData, screenType: e.target.value })}
                    className="w-full bg-slate-950 border border-slate-800 rounded-xl px-4 py-3 text-sm text-white focus:outline-none focus:border-red-500 transition-colors"
                  >
                    <option value="İç Mekan Sabit Ekran (P2.5 / P1.8)">İç Mekan Sabit Ekran (P2.5 / P1.8)</option>
                    <option value="Dış Mekan Cadde / Bina Cephesi (P4 / P5)">Dış Mekan Cadde / Bina Cephesi (P4 / P5)</option>
                    <option value="Sahne & Kiralık Rental Ekran (P3.91)">Sahne &amp; Kiralık Rental Ekran (P3.91)</option>
                    <option value="Cadde / Kavşak Totem Ekranı">Cadde / Kavşak Totem Ekranı</option>
                    <option value="Spor Salonu / Skorboard LED Ekranı">Spor Salonu / Skorboard LED Ekranı</option>
                    <option value="Özel / Mimari Proje Ekranı">Özel / Mimari Proje Ekranı</option>
                  </select>
                </div>
              </div>

              {/* Boyut Bilgisi */}
              <div className="space-y-1.5">
                <label className="text-xs font-bold text-slate-300 flex items-center gap-1.5">
                  <Layers className="w-3.5 h-3.5 text-red-500" />
                  Düşündüğünüz Ekran Boyutları (En x Boy)
                </label>
                <input
                  type="text"
                  value={formData.dimensions}
                  onChange={(e) => setFormData({ ...formData, dimensions: e.target.value })}
                  placeholder="Örn: 4.00m x 2.50m (10 m²) veya Mekanda Yerinde Ölçüm Yapılsın"
                  className="w-full bg-slate-950 border border-slate-800 rounded-xl px-4 py-3 text-sm text-white focus:outline-none focus:border-red-500 transition-colors"
                />
              </div>

              {/* Ek Notlar / 3D Tasarım Özeti */}
              <div className="space-y-1.5">
                <label className="text-xs font-bold text-slate-300">
                  Proje Detayları, Montaj Yeri veya Ek Talepleriniz
                </label>
                <textarea
                  rows={3}
                  value={formData.notes}
                  onChange={(e) => setFormData({ ...formData, notes: e.target.value })}
                  placeholder="Mekanın tavan yüksekliği, montaj yapılacak duvar veya çelik konstrüksiyon durumu vb."
                  className="w-full bg-slate-950 border border-slate-800 rounded-xl px-4 py-3 text-sm text-white focus:outline-none focus:border-red-500 transition-colors"
                />
              </div>

              {/* Gönder Butonu */}
              <button
                type="submit"
                disabled={isSubmitting}
                className="w-full py-4 rounded-xl text-sm sm:text-base font-bold text-white bg-red-600 hover:bg-red-500 active:scale-[0.98] shadow-xl shadow-red-600/30 transition-all flex items-center justify-center gap-2 cursor-pointer disabled:opacity-50"
              >
                {isSubmitting ? (
                  <>
                    <div className="w-4 h-4 border-2 border-white border-t-transparent rounded-full animate-spin" />
                    <span>Talebiniz İletiliyor...</span>
                  </>
                ) : (
                  <>
                    <Send className="w-4 h-4" />
                    <span>Ücretsiz Keşif &amp; Teklif Talebini Gönder</span>
                  </>
                )}
              </button>

              <div className="flex items-center justify-center gap-4 text-xs text-slate-500 pt-2">
                <span className="flex items-center gap-1">
                  <ShieldCheck className="w-3.5 h-3.5 text-emerald-400" />
                  2 Yıl Resmi Garanti
                </span>
                <span>•</span>
                <span>Anahtar Teslim Montaj</span>
                <span>•</span>
                <span>Novastar Orijinal İşlemci</span>
              </div>
            </form>
          )}
        </div>
      </div>
    </section>
  );
}
