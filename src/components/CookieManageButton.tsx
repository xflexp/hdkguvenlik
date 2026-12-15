"use client";

import { Settings2 } from "lucide-react";
import { openCookiePreferencesModal } from "@/lib/cookies";

interface CookieManageButtonProps {
  className?: string;
  variant?: "primary" | "secondary" | "link";
  children?: React.ReactNode;
}

export default function CookieManageButton({
  className = "",
  variant = "primary",
  children,
}: CookieManageButtonProps) {
  const handleClick = () => {
    openCookiePreferencesModal();
  };

  if (variant === "link") {
    return (
      <button
        type="button"
        onClick={handleClick}
        className={`hover:text-slate-300 transition-colors text-left font-medium ${className}`}
      >
        {children || "Çerez Tercihlerini Yönet"}
      </button>
    );
  }

  if (variant === "secondary") {
    return (
      <button
        type="button"
        onClick={handleClick}
        className={`inline-flex items-center justify-center gap-2 px-4 py-2 rounded-xl text-xs sm:text-sm font-semibold text-slate-700 dark:text-slate-300 bg-slate-100 dark:bg-slate-800 hover:bg-slate-200 dark:hover:bg-slate-700 active:scale-[0.98] transition-all ${className}`}
      >
        <Settings2 className="w-4 h-4 text-red-600 dark:text-red-400" />
        <span>{children || "Çerez Tercihlerini Güncelle"}</span>
      </button>
    );
  }

  return (
    <button
      type="button"
      onClick={handleClick}
      className={`inline-flex items-center justify-center gap-2 px-5 py-2.5 rounded-xl text-xs sm:text-sm font-bold text-white bg-red-600 hover:bg-red-700 active:scale-[0.98] shadow-md shadow-red-600/25 transition-all ${className}`}
    >
      <Settings2 className="w-4 h-4" />
      <span>{children || "Çerez Tercihlerini Yönet"}</span>
    </button>
  );
}
