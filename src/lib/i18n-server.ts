import "server-only";
import { cookies } from "next/headers";
import { LANG_COOKIE, THEME_COOKIE, messages, toLang, type Lang, type Messages } from "./i18n";

export async function getLang(): Promise<Lang> {
  return toLang((await cookies()).get(LANG_COOKIE)?.value);
}

export async function getT(): Promise<{ lang: Lang; t: Messages }> {
  const lang = await getLang();
  return { lang, t: messages(lang) };
}

/** "light" / "dark" when the visitor picked one; null = follow the device. */
export async function getTheme(): Promise<"light" | "dark" | null> {
  const v = (await cookies()).get(THEME_COOKIE)?.value;
  return v === "light" || v === "dark" ? v : null;
}
