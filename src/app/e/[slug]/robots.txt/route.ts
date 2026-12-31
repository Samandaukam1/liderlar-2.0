import type { SitePage } from "@/lib/encyclopedia/page-types";
import { canonical, loadSite } from "@/lib/encyclopedia/site-data";

export const revalidate = 300;
export async function GET(_request: Request, { params }: SitePage) {
  const { enc } = await loadSite(params);
  return new Response(`User-agent: *\nAllow: /\n\nSitemap: ${canonical(enc, "/sitemap.xml")}\n`, { headers: { "content-type": "text/plain; charset=utf-8" } });
}
