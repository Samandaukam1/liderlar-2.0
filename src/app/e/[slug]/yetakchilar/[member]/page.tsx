import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { ArrowLeft, ArrowUpRight } from "lucide-react";
import { Portrait } from "@/components/encyclopedia/parts";
import { SITE_URL } from "@/lib/constants";
import type { MemberPage } from "@/lib/encyclopedia/page-types";
import { pageMetadata } from "@/lib/encyclopedia/seo";
import { canonical, getMember, loadSite, siteHref } from "@/lib/encyclopedia/site-data";
import { formatDate, formatNumber } from "@/lib/encyclopedia/site-types";

export function generateStaticParams() { return []; }

async function load(params: MemberPage["params"]) {
  const site = await loadSite(params, "biographies");
  const member = await getMember(site.enc, decodeURIComponent((await params).member).slice(0, 200));
  if (!member) notFound();
  return { site, member };
}

export async function generateMetadata({ params }: MemberPage): Promise<Metadata> {
  const { site, member } = await load(params);
  return pageMetadata(site.enc, { title: member.fullName, description: member.membership.bio ?? member.shortBio, image: member.avatarUrl, path: `/yetakchilar/${member.slug}`, type: "profile" });
}

const Paragraphs = ({ text }: { text: string }) => <>{text.split(/\n+/).filter((line) => line.trim()).map((line, i) => <p key={i}>{line}</p>)}</>;

export default async function LeaderPage({ params }: MemberPage) {
  const { site, member } = await load(params);
  const { membership: m } = member;
  const facts = [
    ["Lavozimi", m.position], ["Fakultet", m.faculty], ["Kurs", m.course], ["Guruh", m.group], ["Yo‘nalishi", member.field], ["Ta’limi", member.education], ["Tug‘ilgan yili", member.birthYear], ["Tug‘ilgan joyi", member.birthPlace],
    ["Yashash joyi", member.currentLocation], ["Tillar", member.languages?.join(", ")], ["Ball", m.points ? formatNumber(m.points) : null], ["Qo‘shilgan", formatDate(m.joinedAt)],
  ].filter((row): row is [string, string] => Boolean(row[1]));
  const highlights = [...new Set([...(m.achievements ?? []), ...(member.highlights ?? [])])];
  const schema = { "@context": "https://schema.org", "@type": "Person", name: member.fullName, url: canonical(site.enc, `/yetakchilar/${member.slug}`), image: member.avatarUrl ?? undefined, affiliation: { "@type": "Organization", name: site.enc.name }, sameAs: member.links.map((l) => l.url) };
  return (
    <div className="e-page">
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(schema).replace(/</g, "\\u003c") }} />
      <Link href={siteHref(site, "/yetakchilar")} className="e-back"><ArrowLeft aria-hidden size={18} />Yetakchilar</Link>
      <article className="e-profile">
        <aside>
          <Portrait name={member.fullName} url={member.avatarUrl} sizes="(max-width: 900px) 288px, 336px" priority />
          {facts.length > 0 && <dl className="e-facts">{facts.map(([label, value]) => <div key={label}><dt>{label}</dt><dd>{value}</dd></div>)}</dl>}
        </aside>
        <div className="e-text">
          <header>
            <h1>{member.fullName}</h1>
            {member.shortBio && <p className="e-lead">{member.shortBio}</p>}
          </header>
          {m.bio && <section><h2>{site.enc.shortName ?? site.enc.name} haqida va faoliyati</h2><Paragraphs text={m.bio} /></section>}
          {highlights.length > 0 && <section><h2>Yutuqlari</h2><ul className="e-list">{highlights.map((text) => <li key={text}>{text}</li>)}</ul></section>}
          {member.sections.map((s, i) => <section key={i}><h2>{s.title}</h2><Paragraphs text={s.content} /></section>)}
          {member.certificates.length > 0 && <section><h2>Sertifikatlari</h2><ul className="e-links">{member.certificates.map((c) => <li key={c.code}><Link href={siteHref(site, `/sertifikatlar?kod=${encodeURIComponent(c.code)}`)}>{c.title}, {formatDate(c.issuedOn)}</Link></li>)}</ul></section>}
          {(member.links.length > 0 || member.onLiderlar) && (
            <section><h2>Havolalar</h2><ul className="e-links">
              {member.links.map((l) => <li key={l.url}><a href={l.url} target="_blank" rel="noopener noreferrer nofollow ugc">{l.title}<ArrowUpRight aria-hidden size={16} /></a></li>)}
              {member.onLiderlar && <li><a href={`${SITE_URL}/liderlar/${member.slug}`}>Liderlar.uz dagi sahifasi<ArrowUpRight aria-hidden size={16} /></a></li>}
            </ul></section>
          )}
        </div>
      </article>
    </div>
  );
}
