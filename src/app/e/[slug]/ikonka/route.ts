import type { SitePage } from "@/lib/encyclopedia/page-types";
import { loadSite } from "@/lib/encyclopedia/site-data";
import { initials } from "@/lib/encyclopedia/site-types";
import { readableOn, themeColors } from "@/lib/encyclopedia/theme";

export const revalidate = 300;

/** Brauzer belgisi: yuklangan favicon, bo'lmasa asosiy rangdagi bosh harflar. */
export async function GET(_request: Request, { params }: SitePage) {
  const { enc } = await loadSite(params);
  const { faviconUrl } = enc.config.identity;
  if (faviconUrl) return new Response(null, { status: 307, headers: { location: faviconUrl, "cache-control": "public, max-age=3600" } });
  const { primary } = themeColors(enc.config, "light");
  const text = initials(enc.shortName ?? enc.name).replace(/[^\p{L}\p{N}]/gu, "");
  const svg = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 64 64"><rect width="64" height="64" rx="14" fill="${primary}"/><text x="32" y="33" dominant-baseline="central" text-anchor="middle" font-family="system-ui,sans-serif" font-size="${text.length > 1 ? 28 : 36}" font-weight="700" fill="${readableOn(primary)}">${text}</text></svg>`;
  return new Response(svg, { headers: { "content-type": "image/svg+xml", "cache-control": "public, max-age=3600", "content-security-policy": "default-src 'none'" } });
}
