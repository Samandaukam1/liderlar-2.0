import type { Metadata, Viewport } from "next";
import { RevealRuntime } from "@/components/encyclopedia/reveal";
import { SiteFooter, SiteHeader } from "@/components/encyclopedia/site-shell";
import { ENC_FONT_CLASS } from "@/lib/encyclopedia/fonts";
import type { SitePage } from "@/lib/encyclopedia/page-types";
import { siteMetadata } from "@/lib/encyclopedia/seo";
import { loadSite } from "@/lib/encyclopedia/site-data";
import { pageBackgroundCss, themeAttributes, themeColors, themeStyleSheet } from "@/lib/encyclopedia/theme";
import "@/components/encyclopedia/tenant.css";

/*
 * Bosh sahifa, profil, maqola va matnli sahifalar birinchi ochilishda
 * tayyorlanib keshlanadi (ISR), keyin admin saqlashi bilan yangilanadi: har
 * birida `generateStaticParams` bor. U shu layout'ga KO'CHIRILMASIN — aks holda
 * `searchParams` o'qiydigan ro'yxat sahifalari ishlab chiqarishda 500 beradi.
 */
export const revalidate = 300;

export async function generateMetadata({ params }: SitePage): Promise<Metadata> {
  const { enc, ownHost } = await loadSite(params);
  return siteMetadata(enc, ownHost);
}
export async function generateViewport({ params }: SitePage): Promise<Viewport> {
  const { enc } = await loadSite(params);
  return { themeColor: themeColors(enc.config, enc.config.mode === "dark" ? "dark" : "light").primary };
}

export default async function TenantLayout({ children, params }: SitePage & { children: React.ReactNode }) {
  const { enc, base } = await loadSite(params);
  const { config } = enc;
  return (
    <div className={`enc ${ENC_FONT_CLASS}`} {...themeAttributes(config)}>
      {/* Matn faqat `normalizeTheme` o'tkazgan kalit, son va #rrggbb ranglardan tuziladi. */}
      <style dangerouslySetInnerHTML={{ __html: `${themeStyleSheet(config)}\n${pageBackgroundCss(config)}` }} />
      <a href="#asosiy" className="e-skip">Asosiy qismga o‘tish</a>
      <SiteHeader enc={enc} config={config} base={base} />
      <main id="asosiy">{children}</main>
      <SiteFooter enc={enc} config={config} base={base} />
      <RevealRuntime />
    </div>
  );
}
