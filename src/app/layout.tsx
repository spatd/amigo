import type { Metadata } from "next";
import { cookies } from "next/headers";
import { Fredoka, Nunito } from "next/font/google";
import { I18nProvider } from "@/lib/i18n/provider";
import { DEFAULT_LOCALE, LOCALE_COOKIE, isLocale } from "@/lib/i18n/config";
import "./globals.css";

const fredoka = Fredoka({ subsets: ["latin"], weight: ["500", "600", "700"], variable: "--font-fredoka", display: "swap" });
// Fredoka has no Cyrillic, so Russian and Kazakh headings fall back to Nunito, which does.
const nunito = Nunito({ subsets: ["latin", "cyrillic", "cyrillic-ext"], weight: ["500", "600", "700", "800", "900"], variable: "--font-nunito", display: "swap" });

export const metadata: Metadata = {
  title: "AMIGO — growing at your own pace",
  description: "A supportive space for children to explore goals, practice everyday skills, and celebrate their own progress.",
};

export default async function RootLayout({ children }: Readonly<{ children: React.ReactNode }>) {
  const saved = (await cookies()).get(LOCALE_COOKIE)?.value;
  const locale = isLocale(saved) ? saved : DEFAULT_LOCALE;
  return <html lang={locale} className={`${fredoka.variable} ${nunito.variable}`}><body><I18nProvider initialLocale={locale}>{children}</I18nProvider></body></html>;
}
