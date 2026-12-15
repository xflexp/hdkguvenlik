import { PITCH_OPTIONS } from "./led-types";
import { HelpCircle, Eye, Sun, Layers, CheckCircle2, ChevronRight } from "lucide-react";

export default function LedComparisonTable() {
  return (
    <section id="kiyaslama" className="py-16 lg:py-24 bg-slate-900/60 text-white border-t border-slate-900 relative">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="text-center max-w-3xl mx-auto mb-14">
          <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-slate-800 border border-slate-700 text-slate-300 text-xs font-semibold uppercase tracking-wider mb-4">
            <HelpCircle className="w-3.5 h-3.5 text-blue-400" />
            Doğru Seçim Rehberi
          </div>
          <h2 className="text-3xl sm:text-4xl font-extrabold text-white tracking-tight mb-4">
            P Değeri (Pitch) Nedir?{" "}
            <span className="bg-gradient-to-r from-red-500 via-rose-400 to-red-600 bg-clip-text text-transparent">
              Hangi Ekranı Seçmelisiniz?
            </span>
          </h2>
          <p className="text-sm sm:text-base text-slate-400 leading-relaxed">
            &ldquo;P&rdquo; harfi iki LED diyot arasındaki milimetre cinsinden mesafeyi (Pitch) ifade eder. P değeri küçüldükçe görüntü netleşir ve izleyici ekrana daha çok yaklaşabilir.
          </p>
        </div>

        {/* Tablo Konteyneri */}
        <div className="overflow-x-auto rounded-3xl border border-slate-800 bg-slate-950/80 shadow-2xl">
          <table className="w-full text-left text-xs sm:text-sm">
            <thead className="bg-slate-900 text-slate-200 font-bold border-b border-slate-800">
              <tr>
                <th className="p-4 sm:p-5">Piksel Modeli (Pitch)</th>
                <th className="p-4 sm:p-5">Ortam Türü</th>
                <th className="p-4 sm:p-5">Min. İzleme Mesafesi</th>
                <th className="p-4 sm:p-5">Optimum Mesafe</th>
                <th className="p-4 sm:p-5">Piksel Yoğunluğu</th>
                <th className="p-4 sm:p-5">Parlaklık (Nits)</th>
                <th className="p-4 sm:p-5 min-w-[220px]">Önerilen Kullanım Yeri</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-800/80">
              {PITCH_OPTIONS.map((p) => (
                <tr
                  key={p.id}
                  className="hover:bg-slate-900/60 transition-colors group"
                >
                  <td className="p-4 sm:p-5 font-bold text-white flex items-center gap-2">
                    <span className="w-2 h-2 rounded-full bg-red-500 group-hover:scale-125 transition-transform" />
                    <span className="group-hover:text-red-400 transition-colors">{p.name}</span>
                  </td>

                  <td className="p-4 sm:p-5">
                    <span
                      className={`px-2.5 py-1 rounded-full text-[11px] font-semibold border ${
                        p.environment === "indoor"
                          ? "bg-blue-950/60 border-blue-800/60 text-blue-300"
                          : "bg-amber-950/60 border-amber-800/60 text-amber-300"
                      }`}
                    >
                      {p.environment === "indoor" ? "İç Mekan (Indoor)" : "Dış Mekan (IP65)"}
                    </span>
                  </td>

                  <td className="p-4 sm:p-5 font-mono font-bold text-emerald-400">
                    {p.minDistance} metre
                  </td>

                  <td className="p-4 sm:p-5 font-mono text-slate-300">
                    {p.optimumDistance}
                  </td>

                  <td className="p-4 sm:p-5 font-mono text-slate-300">
                    {p.pixelsPerM2.toLocaleString("tr-TR")} px/m²
                  </td>

                  <td className="p-4 sm:p-5 font-mono text-amber-300 font-semibold">
                    {p.brightnessNits} cd/m²
                  </td>

                  <td className="p-4 sm:p-5 text-slate-400 text-xs">
                    {p.idealUsage}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>

        {/* Önemli Bilgilendirme Notu */}
        <div className="mt-8 p-6 rounded-2xl bg-gradient-to-r from-red-950/40 via-slate-900/80 to-slate-900/80 border border-red-900/40 flex flex-col sm:flex-row items-center justify-between gap-6">
          <div className="space-y-1">
            <h4 className="text-base font-bold text-white flex items-center gap-2">
              <CheckCircle2 className="w-5 h-5 text-red-500" />
              Doğru Pitch Seçimi Bütçenizi Korur
            </h4>
            <p className="text-xs sm:text-sm text-slate-400 max-w-2xl leading-relaxed">
              İzleyicilerin en az 5-6 metre uzaktan bakacağı bir mekanda P1.5 gibi ultra pahalı modeller yerine P2.5 veya P3 tercih etmek aynı görsel etkiyi yarı fiyatına almanızı sağlar. Uzman mühendislerimiz mekanınıza özel ücretsiz keşif yapmaktadır.
            </p>
          </div>

          <a
            href="tel:+905372568756"
            className="px-6 py-3 rounded-xl bg-red-600 hover:bg-red-500 text-white text-xs sm:text-sm font-bold transition-all shadow-lg shadow-red-600/25 shrink-0 whitespace-nowrap"
          >
            Mühendisimize Danışın: 0537 256 87 56
          </a>
        </div>
      </div>
    </section>
  );
}
