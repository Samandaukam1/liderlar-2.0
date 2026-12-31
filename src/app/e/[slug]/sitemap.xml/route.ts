import type { SitePage } from "@/lib/encyclopedia/page-types";
import { canonical, getSitemapRows, loadSite } from "@/lib/encyclopedia/site-data";
import { visibleMenu } from "@/lib/encyclopedia/theme";

export const revalidate = 3600;
const xml = (value: string) => value.replace(/[<>&'"]/g, (c) => `&#${c.charCodeAt(0)};`);

export async function GET(_request: Request, { params }: SitePage) {
  const { enc } = await loadSite(params);
  const { members, articles } = await getSitemapRows(enc);
  const urls: { path: string; at?: string | null }[] = [
    { path: "" }, ...visibleMenu(enc.config, enc.modules).map((item) => ({ path: item.path })),
    ...members.map((m) => ({ path: `/yetakchilar/${m.slug}`, at: m.at })), ...articles.map((a) => ({ path: `/maqolalar/${a.slug}`, at: a.at })),
  ];
  const body = urls.map(({ path, at }) => `<url><loc>${xml(canonical(enc, path))}</loc>${at ? `<lastmod>${new Date(at).toISOString()}</lastmod>` : ""}</url>`).join("\n");
  return new Response(`<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n${body}\n</urlset>`, { headers: { "content-type": "application/xml; charset=utf-8" } });
}
