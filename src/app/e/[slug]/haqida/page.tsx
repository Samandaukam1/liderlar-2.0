import { ContactList } from "@/components/encyclopedia/home";
import { Empty, Logo, PageHead } from "@/components/encyclopedia/parts";
import type { SitePage } from "@/lib/encyclopedia/page-types";
import { sectionMetadata } from "@/lib/encyclopedia/seo";
import { loadSite } from "@/lib/encyclopedia/site-data";

export function generateStaticParams() { return []; }
export const generateMetadata = sectionMetadata("/haqida", "Tashkilot haqida");

export default async function AboutPage({ params }: SitePage) {
  const { enc } = await loadSite(params);
  const facts = [["To‘liq nomi", enc.name], ["Turi", enc.typeName], ["Hudud", enc.region], ["Manzil", enc.address]].filter((row): row is [string, string] => Boolean(row[1]));
  return (
    <div className="e-page">
      <PageHead title="Tashkilot haqida" />
      <div className="e-two">
        {enc.description ? <div className="e-text">{enc.description.split(/\n+/).map((line, i) => <p key={i} className={i === 0 ? "e-about-text" : undefined}>{line}</p>)}</div> : <Empty title="Ma’lumot tayyorlanmoqda" text="Tashkilot o‘zi haqida hali yozmagan." />}
        <aside className="e-card e-side"><Logo enc={enc} config={enc.config} size={64} /><dl className="e-facts" style={{ width: "100%" }}>{facts.map(([label, value]) => <div key={label}><dt>{label}</dt><dd>{value}</dd></div>)}</dl></aside>
      </div>
      <section className="e-section" style={{ paddingInline: 0 }}><ContactList enc={enc} /></section>
    </div>
  );
}
