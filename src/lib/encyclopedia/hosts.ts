/**
 * QAYSI MANZIL QAYSI SAYT — SOF MODUL.
 *
 * Liderlar.uz va ensiklopediyalar bitta deploy'da turadi. Ichki yo'l:
 *   /e/<slug>/...   — liderlar.uz ostidagi ko'rinish (domen ulanmagan bo'lsa ham ochiladi);
 *   /e/~<slug>/...  — tashkilotning o'z domeni. Faqat `proxy.ts` yozadi.
 * Ikkisi alohida keshlanadi, chunki ichki havolalar farq qiladi.
 */

export const HOST_PROBE_PATH = "/.well-known/liderlar-host";
export const TENANT_PREFIX = "/e";
const OWN_HOST = "~";
export const SLUG = /^(?!.*--)[a-z0-9][a-z0-9-]{1,38}[a-z0-9]$/;

/** `Host` sarlavhasi -> toza nom. Yaroqsiz bo'lsa `null`. */
export function normalizeHost(value: string | null | undefined): string | null {
  const host = (value ?? "").trim().toLowerCase().replace(/:\d+$/, "").replace(/\.$/, "");
  return host && host.length <= 253 && /^(\[[0-9a-f:]+\]|[a-z0-9.-]+)$/.test(host) ? host : null;
}

/**
 * Liderlar.uz ning o'zi (preview va mahalliy muhit ham). Noma'lum domen bu
 * yerga TUSHMAYDI: begona domenda Liderlar.uz nusxasi ochilib qolmaydi.
 */
export function isMainHost(host: string | null, siteHost = "liderlar.uz"): boolean {
  if (!host) return false;
  if (host === siteHost || host === `www.${siteHost}` || host === "liderlar.uz" || host === "www.liderlar.uz") return true;
  return host.endsWith(".vercel.app") || host === "localhost" || host === "127.0.0.1" || host === "[::1]" || /^(10|192\.168|172\.(1[6-9]|2\d|3[01]))\.[\d.]+$/.test(host);
}

export const ownHostPath = (slug: string, pathname: string) => `${TENANT_PREFIX}/${OWN_HOST}${slug}${pathname === "/" ? "" : pathname}`;

/** Liderlar.uz ostida `/e/~slug` tashqaridan ochilmasin. */
export const isInternalTenantPath = (pathname: string) => /^\/e\/(~|%7e)/i.test(pathname);

export interface TenantParam { slug: string; base: string; ownHost: boolean }

/** `[slug]` marshrut parametri -> slug va havolalar boshi. */
export function parseTenantParam(raw: string): TenantParam | null {
  let value = raw;
  try { value = decodeURIComponent(raw); } catch { return null; }
  const ownHost = value.startsWith(OWN_HOST);
  const slug = ownHost ? value.slice(1) : value;
  return SLUG.test(slug) ? { slug, base: ownHost ? "" : `${TENANT_PREFIX}/${slug}`, ownHost } : null;
}

export const tenantHref = (base: string, path = "") => `${base}${path}` || "/";

/** Tashkilot domenida ochilgan umumiy sahifalar liderlar.uz ga yuboriladi: kirish va kabinet bitta joyda. */
export function mainSiteRedirect(pathname: string, slug: string): string | null {
  if (pathname === "/kabinet" || pathname.startsWith("/kabinet/") || pathname === "/kirish") return `/kabinet/ensiklopediyalar?org=${slug}`;
  if (pathname === "/azolik") return `/azolik/${slug}`;
  return null;
}
