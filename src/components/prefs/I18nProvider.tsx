"use client";

import { createContext, useContext } from "react";
import { messages, type Lang, type Messages } from "@/lib/i18n";

const Ctx = createContext<Lang>("bn");

export function I18nProvider({ lang, children }: { lang: Lang; children: React.ReactNode }) {
  return <Ctx.Provider value={lang}>{children}</Ctx.Provider>;
}

export function useLang(): Lang {
  return useContext(Ctx);
}

export function useT(): Messages {
  return messages(useContext(Ctx));
}
