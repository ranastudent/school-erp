"use client";

// Language (বাং / EN) and light / dark theme switches. Both are remembered in cookies for a year.
import { useEffect, useState, useTransition } from "react";
import { useRouter } from "next/navigation";
import { LANG_COOKIE, THEME_COOKIE, type Lang } from "@/lib/i18n";
import { useLang, useT } from "./I18nProvider";

const YEAR = 60 * 60 * 24 * 365;
const setCookie = (name: string, value: string) => {
  document.cookie = `${name}=${value}; path=/; max-age=${YEAR}; samesite=lax`;
};

export function LanguageSwitch() {
  const lang = useLang();
  const t = useT();
  const router = useRouter();
  const [pending, start] = useTransition();
  const pick = (l: Lang) => {
    if (l === lang) return;
    setCookie(LANG_COOKIE, l);
    document.documentElement.lang = l;
    start(() => router.refresh());
  };
  return (
    <div
      role="group"
      aria-label={t.prefs.language}
      className={`relative inline-flex rounded-full border border-slate-200 bg-slate-100 p-0.5 text-xs font-semibold ${pending ? "opacity-70" : ""}`}
    >
      <span
        aria-hidden="true"
        className={`absolute inset-y-0.5 w-[calc(50%-2px)] rounded-full bg-white shadow transition-transform duration-300 ease-out ${lang === "en" ? "translate-x-full" : "translate-x-0"}`}
      />
      {(["bn", "en"] as const).map((l) => (
        <button
          key={l}
          type="button"
          lang={l}
          aria-pressed={lang === l}
          onClick={() => pick(l)}
          className={`relative z-10 w-10 rounded-full py-1 transition-colors ${lang === l ? "text-blue-700" : "text-slate-500 hover:text-slate-800"}`}
        >
          {l === "bn" ? "বাং" : "EN"}
        </button>
      ))}
    </div>
  );
}

export function ThemeSwitch() {
  const t = useT();
  const [dark, setDark] = useState<boolean | null>(null);
  useEffect(() => setDark(document.documentElement.classList.contains("dark")), []);
  const toggle = () => {
    const next = !document.documentElement.classList.contains("dark");
    const root = document.documentElement;
    root.classList.add("theme-anim");
    root.classList.toggle("dark", next);
    root.style.colorScheme = next ? "dark" : "light";
    setCookie(THEME_COOKIE, next ? "dark" : "light");
    setDark(next);
    window.setTimeout(() => root.classList.remove("theme-anim"), 400);
  };
  const label = dark ? t.prefs.toLight : t.prefs.toDark;
  return (
    <button
      type="button"
      onClick={toggle}
      aria-label={label}
      title={label}
      data-testid="theme-toggle"
      className="group relative grid h-8 w-8 place-items-center overflow-hidden rounded-full border border-slate-200 bg-slate-100 text-slate-700 transition hover:scale-105 hover:border-blue-300 active:scale-95"
    >
      {/* The icon follows the "dark" class (CSS), so the first paint is already right. */}
      {/* sun */}
      <svg
        aria-hidden="true"
        viewBox="0 0 24 24"
        className="absolute h-4 w-4 text-amber-500 transition-all duration-500 dark:-translate-y-6 dark:rotate-90 dark:opacity-0"
        fill="none"
        stroke="currentColor"
        strokeWidth="2"
        strokeLinecap="round"
      >
        <circle cx="12" cy="12" r="4" fill="currentColor" />
        <path d="M12 2v2M12 20v2M4.9 4.9l1.4 1.4M17.7 17.7l1.4 1.4M2 12h2M20 12h2M4.9 19.1l1.4-1.4M17.7 6.3l1.4-1.4" />
      </svg>
      {/* moon */}
      <svg
        aria-hidden="true"
        viewBox="0 0 24 24"
        className="absolute h-4 w-4 translate-y-6 -rotate-90 text-indigo-300 opacity-0 transition-all duration-500 dark:translate-y-0 dark:rotate-0 dark:opacity-100"
        fill="currentColor"
      >
        <path d="M21 12.8A9 9 0 1 1 11.2 3a7 7 0 0 0 9.8 9.8Z" />
      </svg>
    </button>
  );
}

export function Prefs() {
  return (
    <div className="flex items-center gap-2">
      <LanguageSwitch />
      <ThemeSwitch />
    </div>
  );
}
