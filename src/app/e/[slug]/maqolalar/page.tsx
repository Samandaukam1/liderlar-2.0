import { ArticleTile, Empty, PageHead, Pager } from "@/components/encyclopedia/parts";
import { pageNumber, type SiteSearchPage } from "@/lib/encyclopedia/page-types";
import { sectionMetadata } from "@/lib/encyclopedia/seo";
import { getArticles, loadSite, siteHref } from "@/lib/encyclopedia/site-data";

export const dynamic = "force-dynamic";
export const generateMetadata = sectionMetadata("/maqolalar", "Maqolalar", "articles");

export default async function ArticlesPage({ params, searchParams }: SiteSearchPage) {
  const site = await loadSite(params, "articles");
  const page = pageNumber((await searchParams).sahifa);
  const { rows, total } = await getArticles(site.enc, page);
  return (
    <div className="e-page">
      <PageHead title="Maqolalar" />
      {rows.length ? <><ul className="e-articles">{rows.map((a, i) => <ArticleTile key={a.slug} base={site.base} article={a} index={i % 3} heading="h2" />)}</ul><Pager page={page} size={12} total={total} href={(n) => siteHref(site, `/maqolalar${n > 1 ? `?sahifa=${n}` : ""}`)} /></>
        : <Empty title="Hali maqola yo‘q" text="Tahririyat e’lon qilgan maqolalar shu yerda chiqadi." />}
    </div>
  );
}
