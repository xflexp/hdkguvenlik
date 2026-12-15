"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { 
  ShieldCheck, 
  Cookie as CookieIcon, 
  Settings2, 
  X, 
  Check, 
  Lock, 
  Info, 
  ExternalLink 
} from "lucide-react";
import {
  CookiePreferences,
  DEFAULT_PREFERENCES,
  ACCEPT_ALL_PREFERENCES,
  REJECT_ALL_PREFERENCES,
  getStoredCookieConsent,
  saveCookieConsent,
} from "@/lib/cookies";

export default function CookieConsent() {
  const [mounted, setMounted] = useState(false);
  const [showBanner, setShowBanner] = useState(false);
  const [showModal, setShowModal] = useState(false);
  const [savedSuccess, setSavedSuccess] = useState(false);

  // Modal içindeki form state'i
  const [preferences, setPreferences] = useState<CookiePreferences>(DEFAULT_PREFERENCES);

  useEffect(() => {
    setMounted(true);

    const stored = getStoredCookieConsent();
    if (stored) {
      setPreferences(stored);
      setShowBanner(false);
    } else {
      // Daha önce onay vermemişse banner'ı hafif bir gecikmeyle aç
      const timer = setTimeout(() => {
        setShowBanner(true);
      }, 750);
      return () => clearTimeout(timer);
    }
  }, []);

  // Dışarıdan modal açma isteği (Örn: Footer veya Çerez Politikası sayfası linki)
  useEffect(() => {
    const handleOpenModal = () => {
      const stored = getStoredCookieConsent();
      if (stored) {
        setPreferences(stored);
      }
      setShowModal(true);
    };

    window.addEventListener("hdk-open-cookie-modal", handleOpenModal);
    return () => {
      window.removeEventListener("hdk-open-cookie-modal", handleOpenModal);
    };
  }, []);

  const handleAcceptAll = () => {
    const updated = saveCookieConsent(ACCEPT_ALL_PREFERENCES);
    setPreferences(updated);
    setShowBanner(false);
    setShowModal(false);
    showSuccessToast();
  };

  const handleRejectAll = () => {
    const updated = saveCookieConsent(REJECT_ALL_PREFERENCES);
    setPreferences(updated);
    setShowBanner(false);
    setShowModal(false);
    showSuccessToast();
  };

  const handleSaveCustom = () => {
    const updated = saveCookieConsent(preferences);
    setPreferences(updated);
    setShowBanner(false);
    setShowModal(false);
    showSuccessToast();
  };

  const showSuccessToast = () => {
    setSavedSuccess(true);
    setTimeout(() => {
      setSavedSuccess(false);
    }, 3000);
  };

  if (!mounted) return null;

  return (
    <>
      {/* BAŞARI BİLDİRİMİ (Toast) */}
      {savedSuccess && (
        <div className="fixed bottom-6 right-6 z-50 flex items-center gap-2.5 px-4 py-3 rounded-xl bg-slate-900 text-white dark:bg-white dark:text-slate-900 shadow-2xl border border-slate-700 dark:border-slate-300 animate-in fade-in slide-in-from-bottom-3 duration-300">
          <div className="w-5 h-5 rounded-full bg-emerald-500 text-white flex items-center justify-center shrink-0">
            <Check className="w-3.5 h-3.5 stroke-[3]" />
          </div>
          <span className="text-xs sm:text-sm font-medium">
            Çerez tercihleriniz başarıyla kaydedildi.
          </span>
        </div>
      )}

      {/* 1. ALT ÇEREZ BİLDİRİM BANNER'I */}
      {showBanner && !showModal && (
        <aside
          role="dialog"
          aria-label="Çerez ve Gizlilik Bildirimi"
          className="fixed bottom-4 left-4 right-4 sm:left-6 sm:right-auto sm:max-w-xl z-50 bg-white/95 dark:bg-slate-900/95 backdrop-blur-xl border border-slate-200/90 dark:border-slate-800 rounded-2xl p-5 shadow-2xl shadow-slate-900/20 dark:shadow-black/60 transition-all animate-in fade-in slide-in-from-bottom-5 duration-400"
        >
          <div className="flex items-start gap-3.5">
            <div className="w-10 h-10 rounded-xl bg-red-50 dark:bg-red-950/60 border border-red-200/70 dark:border-red-900/60 flex items-center justify-center text-red-600 dark:text-red-400 shrink-0">
              <CookieIcon className="w-5 h-5" />
            </div>

            <div className="flex-1 space-y-2">
              <div className="flex items-center justify-between gap-2">
                <h3 className="text-sm font-bold text-slate-900 dark:text-white flex items-center gap-1.5">
                  Çerez ve Gizlilik Tercihleriniz
                </h3>
                <span className="text-[10px] uppercase font-bold tracking-wider px-2 py-0.5 rounded-full bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-400">
                  KVKK Uyumlu
                </span>
              </div>

              <p className="text-xs text-slate-600 dark:text-slate-300 leading-relaxed">
                HDK Güvenlik olarak sitemizin temel işlevlerini sağlamak, güvenliği artırmak ve kullanıcı deneyiminizi geliştirmek için yasal mevzuata uygun çerezler (cookies) kullanıyoruz. Tercihlerinizi dilediğiniz zaman değiştirebilirsiniz.
              </p>

              <div className="flex items-center gap-3 text-xs pt-0.5">
                <Link
                  href="/cerez-politikasi"
                  className="font-semibold text-red-600 dark:text-red-400 hover:underline flex items-center gap-1"
                >
                  Çerez Politikası
                  <ExternalLink className="w-3 h-3" />
                </Link>
                <span className="text-slate-300 dark:text-slate-700">•</span>
                <Link
                  href="/kvkk"
                  className="text-slate-500 dark:text-slate-400 hover:text-slate-800 dark:hover:text-slate-200 hover:underline"
                >
                  KVKK Metni
                </Link>
              </div>

              {/* Butonlar */}
              <div className="flex flex-wrap items-center gap-2 pt-2">
                <button
                  type="button"
                  onClick={handleAcceptAll}
                  className="flex-1 sm:flex-none px-4 py-2 rounded-xl text-xs font-semibold text-white bg-red-600 hover:bg-red-700 active:scale-[0.98] shadow-md shadow-red-600/20 transition-all text-center"
                >
                  Tümünü Kabul Et
                </button>

                <button
                  type="button"
                  onClick={handleRejectAll}
                  className="flex-1 sm:flex-none px-3.5 py-2 rounded-xl text-xs font-semibold text-slate-700 dark:text-slate-300 bg-slate-100 dark:bg-slate-800 hover:bg-slate-200 dark:hover:bg-slate-700 active:scale-[0.98] transition-all text-center"
                >
                  Sadece Zorunlular
                </button>

                <button
                  type="button"
                  onClick={() => setShowModal(true)}
                  className="px-3 py-2 rounded-xl text-xs font-semibold text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-white hover:bg-slate-100 dark:hover:bg-slate-800 transition-all flex items-center justify-center gap-1"
                  title="Tercihleri Özelleştir"
                >
                  <Settings2 className="w-3.5 h-3.5" />
                  <span>Ayarlar</span>
                </button>
              </div>
            </div>
          </div>
        </aside>
      )}

      {/* 2. DETAYLI ÇEREZ AYARLARI MODALI */}
      {showModal && (
        <div
          role="dialog"
          aria-modal="true"
          aria-labelledby="cookie-settings-title"
          className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-950/70 backdrop-blur-sm animate-in fade-in duration-200"
        >
          <div className="w-full max-w-2xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-3xl shadow-2xl overflow-hidden flex flex-col max-h-[90vh] animate-in zoom-in-95 duration-200">
            {/* Modal Başlığı */}
            <div className="px-6 py-5 border-b border-slate-100 dark:border-slate-800 flex items-center justify-between bg-slate-50/50 dark:bg-slate-950/40">
              <div className="flex items-center gap-3">
                <div className="w-9 h-9 rounded-xl bg-red-100 dark:bg-red-950/80 border border-red-200 dark:border-red-900/60 flex items-center justify-center text-red-600 dark:text-red-400">
                  <Settings2 className="w-4 h-4" />
                </div>
                <div>
                  <h2
                    id="cookie-settings-title"
                    className="text-base sm:text-lg font-bold text-slate-900 dark:text-white"
                  >
                    Çerez ve Gizlilik Ayarları
                  </h2>
                  <p className="text-xs text-slate-500 dark:text-slate-400">
                    Hangi çerez kategorilerine izin vereceğinizi özelleştirebilirsiniz.
                  </p>
                </div>
              </div>

              <button
                type="button"
                onClick={() => setShowModal(false)}
                className="w-8 h-8 rounded-xl flex items-center justify-center text-slate-400 hover:text-slate-600 dark:hover:text-slate-200 hover:bg-slate-100 dark:hover:bg-slate-800 transition-colors"
                aria-label="Kapat"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            {/* Modal İçerik / Kategoriler (Scrollable) */}
            <div className="p-6 overflow-y-auto space-y-4 text-left divide-y divide-slate-100 dark:divide-slate-800/80">
              {/* Bilgilendirme Kutusu */}
              <div className="flex items-start gap-2.5 p-3.5 rounded-2xl bg-slate-50 dark:bg-slate-800/40 border border-slate-200/80 dark:border-slate-700/50 text-xs text-slate-600 dark:text-slate-300">
                <Info className="w-4 h-4 text-red-600 dark:text-red-400 shrink-0 mt-0.5" />
                <span>
                  6698 sayılı Kişisel Verilerin Korunması Kanunu (KVKK) gereğince, zorunlu çerezler haricindeki tüm çerezler açık rızanıza tabidir. Seçimlerinizi dilediğiniz zaman bu ekrandan veya sayfa altındaki bağlantıdan güncelleyebilirsiniz.
                </span>
              </div>

              {/* Kategori 1: Zorunlu Çerezler */}
              <div className="pt-4 flex items-start justify-between gap-4">
                <div className="space-y-1.5 flex-1">
                  <div className="flex items-center gap-2">
                    <h4 className="text-sm font-bold text-slate-900 dark:text-white">
                      Zorunlu Çerezler
                    </h4>
                    <span className="inline-flex items-center gap-1 text-[10px] font-bold uppercase tracking-wider px-2 py-0.5 rounded-full bg-slate-100 dark:bg-slate-800 text-slate-700 dark:text-slate-300 border border-slate-200 dark:border-slate-700">
                      <Lock className="w-2.5 h-2.5 text-slate-500" />
                      Her Zaman Etkin
                    </span>
                  </div>
                  <p className="text-xs text-slate-600 dark:text-slate-400 leading-relaxed">
                    Sitenin temel işlevlerini yürütmesi, form güvenliği, oturum yönetimi ve koyu/açık tema tercihinizin hatırlanması için zorunludur. Devre dışı bırakılamaz.
                  </p>
                  <div className="text-[11px] text-slate-400 dark:text-slate-500 font-mono">
                    Örnek: hdk_cookie_consent, hdk_theme, session_token
                  </div>
                </div>

                {/* Kilitli Toggle */}
                <div className="shrink-0 pt-1">
                  <div className="w-12 h-6 bg-red-600/90 rounded-full flex items-center justify-end px-1 cursor-not-allowed opacity-90">
                    <div className="w-4 h-4 rounded-full bg-white shadow-sm flex items-center justify-center">
                      <Lock className="w-2.5 h-2.5 text-red-600" />
                    </div>
                  </div>
                </div>
              </div>

              {/* Kategori 2: Analitik ve Performans Çerezleri */}
              <div className="pt-4 flex items-start justify-between gap-4">
                <div className="space-y-1.5 flex-1">
                  <div className="flex items-center gap-2">
                    <h4 className="text-sm font-bold text-slate-900 dark:text-white">
                      Analitik &amp; Performans Çerezleri
                    </h4>
                    <span className="text-[10px] font-semibold tracking-wider px-2 py-0.5 rounded-full bg-blue-50 dark:bg-blue-950/60 text-blue-700 dark:text-blue-300 border border-blue-200 dark:border-blue-900/60">
                      İsteğe Bağlı
                    </span>
                  </div>
                  <p className="text-xs text-slate-600 dark:text-slate-400 leading-relaxed">
                    Ziyaretçi sayılarını, en çok tercih edilen kamera setlerini ve sayfaların yüklenme hızlarını tamamen anonim olarak ölçümlememize yarar.
                  </p>
                  <div className="text-[11px] text-slate-400 dark:text-slate-500 font-mono">
                    Örnek: _ga, _gid, _gat, analytics_session
                  </div>
                </div>

                {/* Aktif/Pasif Toggle */}
                <div className="shrink-0 pt-1">
                  <button
                    type="button"
                    role="switch"
                    aria-checked={preferences.analytics}
                    onClick={() =>
                      setPreferences((prev) => ({
                        ...prev,
                        analytics: !prev.analytics,
                      }))
                    }
                    className={`w-12 h-6 rounded-full transition-colors relative flex items-center px-1 focus:outline-none focus:ring-2 focus:ring-red-500 ${
                      preferences.analytics
                        ? "bg-red-600"
                        : "bg-slate-300 dark:bg-slate-700"
                    }`}
                  >
                    <span
                      className={`w-4 h-4 rounded-full bg-white shadow-sm transition-transform ${
                        preferences.analytics ? "translate-x-6" : "translate-x-0"
                      }`}
                    />
                  </button>
                </div>
              </div>

              {/* Kategori 3: İşlevsel Çerezler */}
              <div className="pt-4 flex items-start justify-between gap-4">
                <div className="space-y-1.5 flex-1">
                  <div className="flex items-center gap-2">
                    <h4 className="text-sm font-bold text-slate-900 dark:text-white">
                      İşlevsel Çerezler
                    </h4>
                    <span className="text-[10px] font-semibold tracking-wider px-2 py-0.5 rounded-full bg-purple-50 dark:bg-purple-950/60 text-purple-700 dark:text-purple-300 border border-purple-200 dark:border-purple-900/60">
                      İsteğe Bağlı
                    </span>
                  </div>
                  <p className="text-xs text-slate-600 dark:text-slate-400 leading-relaxed">
                    Yapay zeka güvenlik danışmanı sohbet geçmişi, kamera kayıt depolama hesaplayıcısı ve kişiselleştirilmiş teklif tercihlerinizi hatırlar.
                  </p>
                  <div className="text-[11px] text-slate-400 dark:text-slate-500 font-mono">
                    Örnek: hdk_ai_chat, hdk_storage_calc, hdk_draft_quote
                  </div>
                </div>

                {/* Aktif/Pasif Toggle */}
                <div className="shrink-0 pt-1">
                  <button
                    type="button"
                    role="switch"
                    aria-checked={preferences.functional}
                    onClick={() =>
                      setPreferences((prev) => ({
                        ...prev,
                        functional: !prev.functional,
                      }))
                    }
                    className={`w-12 h-6 rounded-full transition-colors relative flex items-center px-1 focus:outline-none focus:ring-2 focus:ring-red-500 ${
                      preferences.functional
                        ? "bg-red-600"
                        : "bg-slate-300 dark:bg-slate-700"
                    }`}
                  >
                    <span
                      className={`w-4 h-4 rounded-full bg-white shadow-sm transition-transform ${
                        preferences.functional ? "translate-x-6" : "translate-x-0"
                      }`}
                    />
                  </button>
                </div>
              </div>

              {/* Kategori 4: Pazarlama ve Reklam Çerezleri */}
              <div className="pt-4 flex items-start justify-between gap-4">
                <div className="space-y-1.5 flex-1">
                  <div className="flex items-center gap-2">
                    <h4 className="text-sm font-bold text-slate-900 dark:text-white">
                      Pazarlama &amp; Hedefleme Çerezleri
                    </h4>
                    <span className="text-[10px] font-semibold tracking-wider px-2 py-0.5 rounded-full bg-amber-50 dark:bg-amber-950/60 text-amber-700 dark:text-amber-300 border border-amber-200 dark:border-amber-900/60">
                      İsteğe Bağlı
                    </span>
                  </div>
                  <p className="text-xs text-slate-600 dark:text-slate-400 leading-relaxed">
                    İlgi alanlarınıza uygun indirimli kamera paketleri ve kampanya duyuruları sunmak amacıyla iş ortaklarımız (Google, Meta vb.) tarafından yerleştirilebilir.
                  </p>
                  <div className="text-[11px] text-slate-400 dark:text-slate-500 font-mono">
                    Örnek: _fbp, _gcl_au, ads_pref
                  </div>
                </div>

                {/* Aktif/Pasif Toggle */}
                <div className="shrink-0 pt-1">
                  <button
                    type="button"
                    role="switch"
                    aria-checked={preferences.marketing}
                    onClick={() =>
                      setPreferences((prev) => ({
                        ...prev,
                        marketing: !prev.marketing,
                      }))
                    }
                    className={`w-12 h-6 rounded-full transition-colors relative flex items-center px-1 focus:outline-none focus:ring-2 focus:ring-red-500 ${
                      preferences.marketing
                        ? "bg-red-600"
                        : "bg-slate-300 dark:bg-slate-700"
                    }`}
                  >
                    <span
                      className={`w-4 h-4 rounded-full bg-white shadow-sm transition-transform ${
                        preferences.marketing ? "translate-x-6" : "translate-x-0"
                      }`}
                    />
                  </button>
                </div>
              </div>
            </div>

            {/* Modal Alt Butonları */}
            <div className="px-6 py-4 border-t border-slate-100 dark:border-slate-800 bg-slate-50/80 dark:bg-slate-950/60 flex flex-col sm:flex-row items-center justify-between gap-3">
              <div className="flex items-center gap-2 w-full sm:w-auto">
                <button
                  type="button"
                  onClick={handleRejectAll}
                  className="flex-1 sm:flex-none px-4 py-2.5 rounded-xl text-xs font-semibold text-slate-700 dark:text-slate-300 bg-slate-200/80 dark:bg-slate-800 hover:bg-slate-300 dark:hover:bg-slate-700 transition-colors text-center"
                >
                  Sadece Zorunluları Seç
                </button>
                <button
                  type="button"
                  onClick={handleAcceptAll}
                  className="flex-1 sm:flex-none px-4 py-2.5 rounded-xl text-xs font-semibold text-slate-900 dark:text-white bg-slate-100 dark:bg-slate-800/90 border border-slate-200 dark:border-slate-700 hover:bg-slate-200 dark:hover:bg-slate-700 transition-colors text-center"
                >
                  Tümünü Kabul Et
                </button>
              </div>

              <button
                type="button"
                onClick={handleSaveCustom}
                className="w-full sm:w-auto px-6 py-2.5 rounded-xl text-xs font-bold text-white bg-red-600 hover:bg-red-700 active:scale-[0.98] shadow-lg shadow-red-600/25 transition-all text-center flex items-center justify-center gap-1.5"
              >
                <Check className="w-3.5 h-3.5 stroke-[3]" />
                <span>Tercihlerimi Kaydet</span>
              </button>
            </div>
          </div>
        </div>
      )}
    </>
  );
}
