export type CookieCategory = "necessary" | "analytics" | "marketing" | "functional";

export interface CookiePreferences {
  necessary: boolean; // Her zaman true
  analytics: boolean;
  marketing: boolean;
  functional: boolean;
  updatedAt: string;
  version: string;
}

export const COOKIE_CONSENT_KEY = "hdk_cookie_consent";
export const COOKIE_POLICY_VERSION = "2026.1";

export const DEFAULT_PREFERENCES: CookiePreferences = {
  necessary: true,
  analytics: false,
  marketing: false,
  functional: false,
  updatedAt: new Date().toISOString(),
  version: COOKIE_POLICY_VERSION,
};

export const ACCEPT_ALL_PREFERENCES: CookiePreferences = {
  necessary: true,
  analytics: true,
  marketing: true,
  functional: true,
  updatedAt: new Date().toISOString(),
  version: COOKIE_POLICY_VERSION,
};

export const REJECT_ALL_PREFERENCES: CookiePreferences = {
  necessary: true,
  analytics: false,
  marketing: false,
  functional: false,
  updatedAt: new Date().toISOString(),
  version: COOKIE_POLICY_VERSION,
};

/**
 * Tarayıcıda kayıtlı olan çerez tercihlerini okur.
 */
export function getStoredCookieConsent(): CookiePreferences | null {
  if (typeof window === "undefined") return null;

  try {
    const raw = localStorage.getItem(COOKIE_CONSENT_KEY);
    if (!raw) return null;
    const parsed = JSON.parse(raw);
    if (parsed && typeof parsed === "object" && parsed.necessary === true) {
      return parsed as CookiePreferences;
    }
  } catch {
    // JSON parse hatası durumunda null döner
  }
  return null;
}

/**
 * Çerez tercihlerini hem localStorage hem de 1 yıllık HTTP çerezi olarak kaydeder.
 */
export function saveCookieConsent(prefs: Partial<CookiePreferences>): CookiePreferences {
  const data: CookiePreferences = {
    necessary: true,
    analytics: Boolean(prefs.analytics),
    marketing: Boolean(prefs.marketing),
    functional: Boolean(prefs.functional),
    updatedAt: new Date().toISOString(),
    version: COOKIE_POLICY_VERSION,
  };

  if (typeof window !== "undefined") {
    try {
      localStorage.setItem(COOKIE_CONSENT_KEY, JSON.stringify(data));
      
      // 365 günlük çerez kaydı (HTTPS üzerinde Secure bayrağı ile)
      const maxAge = 60 * 60 * 24 * 365;
      const secureAttr = window.location.protocol === "https:" ? "; Secure" : "";
      document.cookie = `${COOKIE_CONSENT_KEY}=${encodeURIComponent(
        JSON.stringify(data)
      )}; path=/; max-age=${maxAge}; SameSite=Lax${secureAttr}`;
    } catch (e) {
      console.error("Çerez tercihleri kaydedilemedi:", e);
    }

    // Uygulama geneline anlık tercih değişikliği bildir
    window.dispatchEvent(
      new CustomEvent("hdk-cookie-consent-updated", { detail: data })
    );
  }

  return data;
}

/**
 * Sayfanın herhangi bir yerinden (Footer, Çerez Politikası sayfası vb.)
 * çerez ayarları penceresini açmak için tetikleyici event fırlatır.
 */
export function openCookiePreferencesModal(): void {
  if (typeof window === "undefined") return;
  window.dispatchEvent(new CustomEvent("hdk-open-cookie-modal"));
}
