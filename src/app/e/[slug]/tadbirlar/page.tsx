import Link from "next/link";
import { Empty, EventTile, PageHead, Pager } from "@/components/encyclopedia/parts";
import { one, pageNumber, type SiteSearchPage } from "@/lib/encyclopedia/page-types";
import { sectionMetadata } from "@/lib/encyclopedia/seo";
import { getEvents, loadSite, siteHref } from "@/lib/encyclopedia/site-data";

export const dynamic = "force-dynamic";
export const generateMetadata = sectionMetadata("/tadbirlar", "Tadbirlar", "events");

export default async function EventsPage({ params, searchParams }: SiteSearchPage) {
  const site = await loadSite(params, "events");
  const query = await searchParams;
  const past = one(query.davr) === "otgan";
  const page = pageNumber(query.sahifa);
  const { rows, total } = await getEvents(site.enc, past, page);
  const href = (isPast: boolean, n = 1) => {
    const search = new URLSearchParams({ ...(isPast ? { davr: "otgan" } : {}), ...(n > 1 ? { sahifa: String(n) } : {}) });
    return siteHref(site, `/tadbirlar${search.size ? `?${search}` : ""}`);
  };
  return (
    <div className="e-page">
      <PageHead title="Tadbirlar" />
      <nav className="e-toolbar e-tabs" aria-label="Davr">
        <span className="e-tabs"><Link href={href(false)} aria-current={past ? undefined : "page"}>Kutilayotgan</Link><Link href={href(true)} aria-current={past ? "page" : undefined}>O‘tgan</Link></span>
      </nav>
      {rows.length ? <><ul className="e-events">{rows.map((e, i) => <EventTile key={e.id} event={e} index={i % 2} past={past} />)}</ul><Pager page={page} size={12} total={total} href={(n) => href(past, n)} /></>
        : <Empty title={past ? "O‘tgan tadbir yo‘q" : "Rejalashtirilgan tadbir yo‘q"} text={past ? undefined : "Yangi tadbir e’lon qilinganda shu yerda chiqadi."} />}
    </div>
  );
}
