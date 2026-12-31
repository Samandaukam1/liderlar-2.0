import type { Metadata } from "next";
import Link from "next/link";
import { ShieldCheck } from "lucide-react";
import { Empty, PageHead } from "@/components/encyclopedia/parts";
import { one, type SitePage, type SiteSearchPage } from "@/lib/encyclopedia/page-types";
import { linkedProfiles, pageMetadata } from "@/lib/encyclopedia/seo";
import { getCertificate, loadSite, siteHref } from "@/lib/encyclopedia/site-data";
import { formatDate } from "@/lib/encyclopedia/site-types";

export const dynamic = "force-dynamic";
export async function generateMetadata({ params }: SitePage): Promise<Metadata> {
  const { enc } = await loadSite(params, "certificates");
  return pageMetadata(enc, { title: "Sertifikatni tekshirish", path: "/sertifikatlar" });
}

export default async function CertificatesPage({ params, searchParams }: SiteSearchPage) {
  const site = await loadSite(params, "certificates");
  const code = one((await searchParams).kod).toUpperCase().slice(0, 40);
  const found = /^[A-Z0-9-]{4,40}$/.test(code) ? await getCertificate(site.enc, code) : null;
  return (
    <div className="e-page">
      <PageHead title="Sertifikatni tekshirish" text={`${site.enc.shortName ?? site.enc.name} bergan sertifikat haqiqiyligini uning kodi orqali tekshiring.`} />
      <form action={siteHref(site, "/sertifikatlar")} className="e-search">
        <ShieldCheck aria-hidden size={20} />
        <input name="kod" required minLength={4} maxLength={40} defaultValue={code} autoCapitalize="characters" spellCheck={false} placeholder="Sertifikat kodi" aria-label="Sertifikat kodi" />
        <button type="submit" className="e-btn">Tekshirish</button>
      </form>
      <div role="status">
        {found ? (
          <section className="e-card e-cert" data-status={found.status}>
            <p className="e-state">{found.status === "active" ? "Sertifikat haqiqiy" : "Bu sertifikat bekor qilingan"}</p>
            <h2>{found.title}</h2>
            {found.description && <p>{found.description}</p>}
            <dl className="e-facts">
              <div><dt>Egasi</dt><dd>{found.holderSlug && linkedProfiles(site.enc) ? <Link href={siteHref(site, `/yetakchilar/${found.holderSlug}`)}>{found.holder}</Link> : found.holder ?? "Ko‘rsatilmagan"}</dd></div>
              <div><dt>Berilgan sana</dt><dd>{formatDate(found.issuedOn)}</dd></div>
              <div><dt>Kodi</dt><dd>{found.code}</dd></div>
            </dl>
          </section>
        ) : code && <div style={{ marginTop: "1.8rem" }}><Empty title="Bunday sertifikat topilmadi" text="Kodni sertifikatdagidek, chiziqchalari bilan yozganingizni tekshiring." /></div>}
      </div>
    </div>
  );
}
