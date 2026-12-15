"use client";

import { useState } from "react";
import Link from "next/link";
import { 
  Phone, 
  MessageCircle, 
  Sparkles, 
  Menu, 
  X, 
  ChevronRight, 
  ShieldCheck, 
  Sliders, 
  Tv, 
  Layers, 
  Grid3X3,
  ArrowLeft
} from "lucide-react";

export default function LedNavbar() {
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

  const navLinks = [
    { name: "3D Stüdyo", href: "#3d-studio" },
    { name: "📸 AI Mekan Simülatörü", href: "#ai-simulator" },
    { name: "LED Ürünleri", href: "#urunler" },
    { name: "Pitch Kıyaslama", href: "#kiyaslama" },
    { name: "Teklif Al", href: "#led-teklif-formu" },
  ];

  return (
    <header className="fixed top-0 left-0 right-0 z-50 bg-slate-950/90 backdrop-blur-xl border-b border-slate-800/90 text-white transition-all">
      {/* Üst İnce Bilgi Bandı */}
      <div className="bg-gradient-to-r from-red-950/60 via-slate-900 to-red-950/60 border-b border-slate-800/60 px-4 py-1.5 text-[11px] sm:text-xs">
        <div className="max-w-7xl mx-auto flex items-center justify-between">
          <div className="flex items-center gap-2">
            <span className="flex h-2 w-2 relative">
              <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-red-400 opacity-75" />
              <span className="relative inline-flex rounded-full h-2 w-2 bg-red-500" />
            </span>
            <span className="text-slate-300 font-medium hidden sm:inline">
              HDK LED Ekran Sistemleri • Amasya, Samsun, Tokat, Çorum &amp; Tüm Türkiye
            </span>
            <span className="text-slate-300 font-medium sm:hidden">
              HDK LED Ekran Sistemleri
            </span>
          </div>

          <div className="flex items-center gap-4">
            <Link
              href="/"
              className="text-slate-400 hover:text-white transition-colors flex items-center gap-1 font-semibold group"
              title="Kamera & Alarm Sistemleri Ana Sayfası"
            >
              <ArrowLeft className="w-3 h-3 group-hover:-translate-x-0.5 transition-transform text-red-500" />
              <span>Kamera &amp; Alarm Sitesine Git</span>
            </Link>

            <span className="text-slate-700 hidden md:inline">|</span>

            <a
              href="tel:+905372568756"
              className="hidden md:inline-flex items-center gap-1.5 text-slate-300 hover:text-white font-mono font-bold"
            >
              <Phone className="w-3 h-3 text-red-500" />
              0537 256 87 56
            </a>
          </div>
        </div>
      </div>

      {/* Ana Navbar */}
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 h-20 flex items-center justify-between">
        {/* LOGO: HDK LED TEKNOLOJİLERİ */}
        <Link href="/led-ekran" className="flex items-center gap-3 group select-none">
          <div className="bg-white px-2.5 py-1 rounded-xl shadow-md inline-flex items-center border border-slate-200">
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img
              src="/images/hdk-logo.png"
              alt="HDK LED Ekran Sistemleri"
              style={{ height: "36px" }}
              className="w-auto object-contain transition-transform group-hover:scale-[1.03]"
            />
          </div>
          <div className="flex flex-col justify-center border-l border-slate-800 pl-3 shrink-0">
            <span className="text-sm sm:text-base font-black tracking-tight text-white group-hover:text-red-400 transition-colors leading-tight">
              LED TEKNOLOJİLERİ
            </span>
            <span className="text-[10px] sm:text-[11px] font-bold tracking-wider text-red-500 uppercase leading-tight flex items-center gap-1">
              <span className="w-1.5 h-1.5 rounded-full bg-red-500 animate-pulse" />
              3D Stüdyo &amp; Dev Ekranlar
            </span>
          </div>
        </Link>

        {/* Masaüstü Menü Linkleri */}
        <nav className="hidden lg:flex items-center gap-6">
          {navLinks.map((link) => (
            <a
              key={link.name}
              href={link.href}
              className="text-xs sm:text-sm font-semibold text-slate-300 hover:text-white hover:text-red-400 transition-colors"
            >
              {link.name}
            </a>
          ))}
        </nav>

        {/* Sağ Butonlar */}
        <div className="hidden sm:flex items-center gap-3">
          <a
            href="https://wa.me/905372568756?text=Merhaba%20HDK%20LED%20Ekran%2C%20web%20sitenizden%20ula%C5%9F%C4%B1yorum.%20LED%20ekran%20projemiz%20i%C3%A7in%20bilgi%20ve%20fiyat%20teklifi%20almak%20istiyorum."
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl text-xs font-bold text-white bg-emerald-600 hover:bg-emerald-500 shadow-lg shadow-emerald-600/20 active:scale-[0.98] transition-all"
          >
            <MessageCircle className="w-4 h-4 fill-white" />
            <span>WhatsApp</span>
          </a>

          <a
            href="#3d-studio"
            className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl text-xs font-bold text-white bg-red-600 hover:bg-red-700 shadow-lg shadow-red-600/25 active:scale-[0.98] transition-all"
          >
            <Sparkles className="w-3.5 h-3.5" />
            <span>3D Tasarla</span>
          </a>
        </div>

        {/* Mobil Menü Butonu */}
        <button
          type="button"
          onClick={() => setMobileMenuOpen((prev) => !prev)}
          className="lg:hidden p-2 rounded-xl text-slate-400 hover:text-white hover:bg-slate-900 border border-slate-800 transition-colors"
          aria-label="Menüyü Aç"
        >
          {mobileMenuOpen ? <X className="w-6 h-6" /> : <Menu className="w-6 h-6" />}
        </button>
      </div>

      {/* Mobil Açılır Menü */}
      {mobileMenuOpen && (
        <div className="lg:hidden bg-slate-950 border-b border-slate-800 px-4 pt-3 pb-6 space-y-3 animate-in slide-in-from-top-2 duration-200">
          <div className="space-y-1">
            {navLinks.map((link) => (
              <a
                key={link.name}
                href={link.href}
                onClick={() => setMobileMenuOpen(false)}
                className="block px-3 py-2.5 rounded-xl text-sm font-semibold text-slate-300 hover:text-white hover:bg-slate-900 transition-colors"
              >
                {link.name}
              </a>
            ))}
          </div>

          <div className="pt-3 border-t border-slate-800 flex flex-col gap-2">
            <a
              href="https://wa.me/905372568756?text=Merhaba%20HDK%20LED%20Ekran%2C%20web%20sitenizden%20ula%C5%9F%C4%B1yorum.%20LED%20ekran%20projemiz%20i%C3%A7in%20bilgi%20ve%20fiyat%20teklifi%20almak%20istiyorum."
              target="_blank"
              rel="noopener noreferrer"
              className="w-full py-3 rounded-xl text-xs font-bold text-white bg-emerald-600 flex items-center justify-center gap-2"
            >
              <MessageCircle className="w-4 h-4 fill-white" />
              <span>WhatsApp ile Hızlı Ulaşın</span>
            </a>

            <a
              href="tel:+905372568756"
              className="w-full py-3 rounded-xl text-xs font-bold text-slate-200 bg-slate-900 border border-slate-800 flex items-center justify-center gap-2"
            >
              <Phone className="w-4 h-4 text-red-500" />
              <span>Hemen Arayın: 0537 256 87 56</span>
            </a>

            <Link
              href="/"
              className="w-full py-2.5 text-center text-xs text-slate-400 hover:text-white"
            >
              ← HDK Güvenlik Kamera ve Alarm Sistemleri Sitesi
            </Link>
          </div>
        </div>
      )}
    </header>
  );
}
