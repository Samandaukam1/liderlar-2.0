import type { Metadata } from "next";
import { buildIconsMetadata, getSiteBranding } from "@/lib/branding";
import { Cormorant_Garamond, Manrope } from "next/font/google";
import "./globals.css";
import { SITE_NAME, SITE_URL } from "@/lib/constants";
import { SiteChrome } from "@/components/layout/site-chrome";
import { SiteHeader, MobileTopBar } from "@/components/layout/site-header";
import { isFeatureEnabled } from "@/lib/vip/entitlement-service";
import { SiteFooter } from "@/components/layout/site-footer";
import { MobileNav } from "@/components/layout/mobile-nav";
import { AIFloatingButton } from "@/components/ai/ai-floating-button";
import { CornerVideoPlayer } from "@/components/corner-video/corner-video-player";
import { ToastProvider } from "@/components/ui/toast";
import { getAiAssistantSettings } from "@/lib/data/ai-assistant-settings";
import { getCornerVideoSettings } from "@/lib/data/corner-video-settings";

const manrope = Manrope({
  variable: "--font-manrope",
  subsets: ["latin", "latin-ext", "cyrillic"],
  display: "swap",
});

const cormorant = Cormorant_Garamond({
  variable: "--font-cormorant",
  subsets: ["latin", "latin-ext", "cyrillic"],
  weight: "variable",
  style: ["normal", "italic"],
  display: "swap",
});

/**
 * Metadata DINAMIK, chunki favicon ADMIN PANELDAN keladi.
 *
 * Statik `metadata` bo'lganda admin yuklagan yangi logo faqat
 * keyingi deploy'dan keyin ko'rinardi.
 *
 * ESLATMA: `src/app/favicon.ico` ATAYLAB `public/` ga ko'chirildi.
 * U app segmentida tursa, Next avtomatik `<link rel="icon">` qo'shadi
 * va bizning ikonkalarimiz bilan IKKITA raqobatchi teg paydo bo'lardi
 * — qaysi biri g'olib chiqishi brauzerga bog'liq bo'lib qolardi.
 * Endi manba bitta, `public/favicon.ico` esa `/favicon.ico` ni
 * to'g'ridan-to'g'ri so'ragan eski klientlar uchun zaxira.
 */
export async function generateMetadata(): Promise<Metadata> {
  const branding = await getSiteBranding();
  return {
  metadataBase: new URL(SITE_URL),
  icons: buildIconsMetadata(branding),
  title: {
    default: `${SITE_NAME} — Özbekiston yetakçi yoşlari ensiklopediyasi`,
    template: `%s — ${SITE_NAME}`,
  },
  description:
    "Liderlar.uz — Özbekistonning faol, iqtidorli va yetakçi yoşlarini birlaştiruvçi raqamli ensiklopediya, reyting platformasi va media markaz.",
  keywords: [
    "Liderlar.uz",
    "Özbekiston yoşlari",
    "liderlar reytingi",
    "yoş liderlar",
    "Liderlar Online",
  ],
  openGraph: {
    type: "website",
    locale: "uz_UZ",
    siteName: SITE_NAME,
    title: `${SITE_NAME} — Özbekiston yetakçi yoşlari ensiklopediyasi`,
    description:
      "Özbekistonning faol, iqtidorli va yetakçi yoşlarini birlaştiruvçi raqamli ensiklopediya va media markaz.",
    url: SITE_URL,
  },
  twitter: {
    card: "summary_large_image",
    title: `${SITE_NAME}`,
    description:
      "Özbekistonning faol, iqtidorli va yetakçi yoşlarini birlaştiruvçi raqamli ensiklopediya.",
  },
  robots: {
    index: true,
    follow: true,
  },
  };
}

export const viewport = {
  themeColor: "#13BCE4",
};

export default async function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  /*
   * LIDERLAR ONLINE FLAGI.
   *
   * Layout'da o'qiladi, chunki menyu har sahifada ko'rinadi. Flag
   * xizmati 30 soniya keshlaydi, ya'ni bu har so'rovda yangi
   * so'rov qilmaydi.
   */
  const onlineEnabled = await isFeatureEnabled("liderlar_online.enabled").catch(() => false);

  const [aiAssistantSettings, cornerVideoSettings] = await Promise.all([
    getAiAssistantSettings(),
    getCornerVideoSettings(),
  ]);
  return (
    <html
      lang="uz"
      className={`${manrope.variable} ${cormorant.variable} h-full antialiased`}
    >
      <body className="min-h-full flex flex-col bg-ice text-ink">
        <ToastProvider>
          <SiteChrome
            header={<><SiteHeader onlineEnabled={onlineEnabled} /><MobileTopBar /></>}
            footer={
              <>
                <SiteFooter />
                <MobileNav />
                <AIFloatingButton initialSettings={aiAssistantSettings} />
                <CornerVideoPlayer initialSettings={cornerVideoSettings} />
              </>
            }
          >
            {children}
          </SiteChrome>
        </ToastProvider>
      </body>
    </html>
  );
}
