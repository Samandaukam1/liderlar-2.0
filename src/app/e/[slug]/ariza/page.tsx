import Link from "next/link";
import { ApplyForm } from "@/components/encyclopedia/apply-form";
import { PageHead } from "@/components/encyclopedia/parts";
import { SITE_URL } from "@/lib/constants";
import { consentText } from "@/lib/encyclopedia/apply";
import type { SitePage } from "@/lib/encyclopedia/page-types";
import { sectionMetadata } from "@/lib/encyclopedia/seo";
import { loadSite, siteHref } from "@/lib/encyclopedia/site-data";
import { submitApplication } from "./actions";

export function generateStaticParams() { return []; }
export const generateMetadata = sectionMetadata("/ariza", "Ariza qoldirish", "applications");

export default async function ApplyPage({ params }: SitePage) {
  const site = await loadSite(params, "applications");
  const { enc } = site;
  return (
    <div className="e-page">
      <PageHead title="Ariza qoldirish" text={`${enc.name} ensiklopediyasiga qo‘shilish uchun ma’lumotlaringizni yuboring.`} />
      <div className="e-two">
        <ApplyForm action={submitApplication.bind(null, (await params).slug)} consent={consentText(enc.name)} done={<Link href={siteHref(site)} className="e-btn2">Bosh sahifaga</Link>} />
        <aside className="e-card e-side">
          <h2>Liderlar akkauntingiz bormi?</h2>
          <p>Akkauntingiz bilan kiring: ismingiz va profilingiz tayyor turadi, ariza holatini kabinetda kuzatasiz. Bitta akkaunt bilan bir nechta ensiklopediyaga a’zo bo‘lish mumkin.</p>
          <a href={`${SITE_URL}/azolik/${enc.slug}`} className="e-btn2">Akkaunt bilan davom etish</a>
        </aside>
      </div>
    </div>
  );
}
