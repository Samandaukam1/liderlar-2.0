import "server-only";
import type { Metadata } from "next";
import { canonical, loadSite } from "./site-data";
import type { Encyclopedia } from "./site-types";
import { moduleEnabled, type ModuleKey } from "./theme";

/**
 * TASHKILOT SAHIFASI METADATASI. Liderlar.uz layout'idagi har maydon shu yerda
 * qayta yoziladi: birortasi qolib ketsa, tashkilot domenida Liderlar.uz tavsifi
 * yoki kanonik manzili chiqib qolardi.
 */
export function siteMetadata(enc: Encyclopedia, ownHost: boolean): Metadata {
  const { identity } = enc.config;
  const title = identity.seoTitle || enc.name;
  const description = identity.seoDescription || enc.description?.slice(0, 170) || `${enc.name}: yetakchilar ensiklopediyasi.`;
  const image = identity.ogImageUrl ?? identity.bannerUrl ?? identity.logoUrl;
  const home = canonical(enc);
  return {
    metadataBase: new URL(home), applicationName: enc.name, title: { absolute: title, template: `%s | ${enc.shortName ?? enc.name}` }, description, keywords: null, icons: { icon: ownHost ? "/ikonka" : `/e/${enc.slug}/ikonka`, apple: identity.faviconUrl ?? undefined },
    openGraph: { type: "website", locale: "uz_UZ", siteName: enc.name, title, description, url: home, images: image ? [image] : [] },
    twitter: { card: image ? "summary_large_image" : "summary", title, description, images: image ? [image] : [] },
    robots: { index: true, follow: true },
  };
}

interface PageSeo { title: string; description?: string | null; image?: string | null; path: string; index?: boolean; type?: "article" | "profile" }

export function pageMetadata(enc: Encyclopedia, seo: PageSeo): Metadata {
  const description = seo.description?.replace(/\s+/g, " ").slice(0, 170) || undefined;
  const { identity } = enc.config;
  const image = seo.image ?? identity.ogImageUrl ?? identity.bannerUrl ?? identity.logoUrl;
  const url = canonical(enc, seo.path);
  return {
    title: seo.title, ...(description ? { description } : {}), alternates: { canonical: url },
    openGraph: { type: seo.type ?? "website", locale: "uz_UZ", siteName: enc.name, title: seo.title, description, url, images: image ? [image] : [] },
    twitter: { card: image ? "summary_large_image" : "summary", title: seo.title, description, images: image ? [image] : [] },
    ...(seo.index === false ? { robots: { index: false, follow: true } } : {}),
  };
}

/** Oddiy bo'lim sahifasi uchun. Modul o'chiq bo'lsa `loadSite` 404 beradi. */
export const sectionMetadata = (path: string, title: string, module?: ModuleKey) => async ({ params }: { params: Promise<{ slug: string }> }): Promise<Metadata> => {
  const { enc } = await loadSite(params, module);
  return pageMetadata(enc, { title, path });
};
export const linkedProfiles = (enc: Encyclopedia) => moduleEnabled(enc.modules, "biographies");
