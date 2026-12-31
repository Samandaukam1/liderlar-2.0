import { Empty, PageHead, Pager, RankTable } from "@/components/encyclopedia/parts";
import { pageNumber, type SiteSearchPage } from "@/lib/encyclopedia/page-types";
import { linkedProfiles, sectionMetadata } from "@/lib/encyclopedia/seo";
import { getMembers, loadSite, siteHref } from "@/lib/encyclopedia/site-data";

export const dynamic = "force-dynamic";
export const generateMetadata = sectionMetadata("/reyting", "Reyting", "rankings");
const SIZE = 50;

export default async function RankingPage({ params, searchParams }: SiteSearchPage) {
  const site = await loadSite(params, "rankings");
  const page = pageNumber((await searchParams).sahifa);
  const { rows, total } = await getMembers(site.enc, "", "points", page, SIZE);
  return (
    <div className="e-page">
      <PageHead title="Reyting" text="Ballarni tashkilot administratorlari tasdiqlangan yutuqlar uchun beradi. Teng ball to‘plaganlar bir o‘rinda turadi." />
      {rows.length ? <><RankTable base={site.base} rows={rows} linked={linkedProfiles(site.enc)} caption="Ensiklopediya a’zolari reytingi" /><Pager page={page} size={SIZE} total={total} href={(n) => siteHref(site, `/reyting${n > 1 ? `?sahifa=${n}` : ""}`)} /></>
        : <Empty title="Reyting hali bo‘sh" text="Birinchi ball berilgach jadval shu yerda chiqadi." />}
    </div>
  );
}
