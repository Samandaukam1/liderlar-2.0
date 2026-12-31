import Link from "next/link";
import { Search } from "lucide-react";
import { Empty, MemberTile, PageHead, Pager } from "@/components/encyclopedia/parts";
import { one, pageNumber, type SiteSearchPage } from "@/lib/encyclopedia/page-types";
import { linkedProfiles, sectionMetadata } from "@/lib/encyclopedia/seo";
import { getMembers, loadSite, PAGE_SIZE, siteHref } from "@/lib/encyclopedia/site-data";
import { formatNumber } from "@/lib/encyclopedia/site-types";

export const dynamic = "force-dynamic";
export const generateMetadata = sectionMetadata("/yetakchilar", "Yetakchilar", "candidates");

export default async function LeadersPage({ params, searchParams }: SiteSearchPage) {
  const site = await loadSite(params, "candidates");
  const query = await searchParams;
  const q = one(query.q).slice(0, 80);
  const sort = one(query.tartib) === "nom" ? "name" : "recent";
  const page = pageNumber(query.sahifa);
  const { rows, total } = await getMembers(site.enc, q, sort, page);
  const href = (next: { tartib?: string; sahifa?: number }) => {
    const search = new URLSearchParams({ ...(q ? { q } : {}), ...((next.tartib ?? (sort === "name" ? "nom" : "")) ? { tartib: next.tartib ?? "nom" } : {}), ...(next.sahifa && next.sahifa > 1 ? { sahifa: String(next.sahifa) } : {}) });
    if (next.tartib === "") search.delete("tartib");
    return siteHref(site, `/yetakchilar${search.size ? `?${search}` : ""}`);
  };
  return (
    <div className="e-page">
      <PageHead title="Yetakchilar" />
      <div className="e-toolbar">
        <form action={siteHref(site, "/yetakchilar")} className="e-search" role="search">
          <Search aria-hidden size={20} />
          <input name="q" type="search" maxLength={80} defaultValue={q} placeholder="Ism, fakultet yoki lavozim" aria-label="Yetakchini qidirish" />
          <button type="submit" className="e-btn">Qidirish</button>
        </form>
        <nav className="e-tabs" aria-label="Tartib">
          <Link href={href({ tartib: "" })} aria-current={sort === "recent" ? "page" : undefined}>Yangi qo‘shilganlar</Link>
          <Link href={href({ tartib: "nom" })} aria-current={sort === "name" ? "page" : undefined}>Alifbo bo‘yicha</Link>
        </nav>
      </div>
      {rows.length ? (
        <>
          <p className="e-count" role="status">{q ? `“${q}” bo‘yicha ${formatNumber(total)} ta natija` : `${formatNumber(total)} ta yetakchi`}</p>
          <ul className="e-members">{rows.map((m, i) => <MemberTile key={m.slug} base={site.base} member={m} index={i % 4} linked={linkedProfiles(site.enc)} />)}</ul>
          <Pager page={page} size={PAGE_SIZE} total={total} href={(n) => href({ sahifa: n })} />
        </>
      ) : q ? <Empty title="Hech kim topilmadi" text={`“${q}” bo‘yicha natija yo‘q. Ismning bir qismini yozib ko‘ring.`}><Link href={siteHref(site, "/yetakchilar")} className="e-btn2">Hammasini ko‘rish</Link></Empty>
        : page > 1 ? <Empty title="Bu sahifa bo‘sh"><Link href={href({})} className="e-btn2">Birinchi sahifaga</Link></Empty>
          : <Empty title="Hali yetakchi qo‘shilmagan" text="Tasdiqlangan a’zolar shu yerda chiqadi." />}
    </div>
  );
}
