import type { Metadata } from "next";
import Link from "next/link";
import { ArrowLeft, ArrowUpRight, Check, Search } from "lucide-react";
import { OrgLogo } from "@/components/kabinet/org-logo";
import { WithdrawApplication } from "@/components/kabinet/withdraw-application";
import { LinkButton } from "@/components/ui/button";
import { EmptyState } from "@/components/ui/empty-state";
import { Input } from "@/components/ui/input";
import { Pagination } from "@/components/ui/pagination";
import { DIRECTORY_SIZE, getDirectory, getMyOverview, publicSite, type MyMembership } from "@/lib/encyclopedia/member-data";
import { one, pageNumber } from "@/lib/encyclopedia/page-types";
import { formatNumber } from "@/lib/encyclopedia/site-types";
import { cn, formatDateUz } from "@/lib/utils";

export const metadata: Metadata = { title: "Mening ensiklopediyalarim", robots: { index: false, follow: false } };
export const dynamic = "force-dynamic";

const MEMBER_STATUS: Record<string, { label: string; className: string }> = {
  approved: { label: "Tasdiqlangan", className: "bg-emerald-50 text-emerald-700" },
  pending: { label: "Körib çiqilmoqda", className: "bg-liderlar-blue/10 text-electric-blue" },
  suspended: { label: "Töxtatilgan", className: "bg-amber-50 text-amber-800" },
  rejected: { label: "Rad etilgan", className: "bg-rose-50 text-rose-700" },
  former_member: { label: "Sobiq a'zo", className: "bg-slate-100 text-slate-600" },
};
const APPLICATION_STATUS: Record<string, string> = { submitted: "Körib çiqilmoqda", needs_info: "Qöşimça ma'lumot kerak", rejected: "Rad etilgan" };

function Status({ status }: { status: string }) {
  const meta = MEMBER_STATUS[status] ?? MEMBER_STATUS.pending;
  return <span className={cn("inline-flex rounded-full px-2.5 py-0.5 text-xs font-semibold", meta.className)}>{meta.label}</span>;
}

function Membership({ m }: { m: MyMembership }) {
  const org = m.encyclopedia;
  const site = org.is_primary ? "/" : org.status === "active" ? publicSite(org) : null;
  const profile = m.is_published && m.member_slug ? (org.is_primary ? `/liderlar/${m.member_slug}` : org.status === "active" ? publicSite(org, `/yetakchilar/${m.member_slug}`) : null) : null;
  const facts = ([["Lavozimi", m.position_title], ["Fakultet", m.faculty], ["Kurs", m.course], ["Guruh", m.study_group], ["Qöşilgan sana", formatDateUz(m.joined_at)], ["Ball", m.points > 0 ? formatNumber(m.points) : null], ["Reytingdagi örni", m.rank && m.points > 0 ? `${formatNumber(m.rank)}-örin` : null]] as const).filter(([, value]) => value);
  return (
    <section className="rounded-3xl border border-brand-soft bg-white p-5 shadow-card sm:p-7" aria-label={org.name}>
      <div className="flex flex-wrap items-center gap-4">
        <OrgLogo name={org.short_name ?? org.name} url={org.logo_url} size={64} />
        <div className="min-w-0 flex-1"><h2 className="font-display text-xl font-bold text-navy sm:text-2xl">{org.name}</h2><div className="mt-1 flex flex-wrap items-center gap-2"><Status status={m.status} />{org.status !== "active" && <span className="text-xs text-ink-soft">Taşkilot sayti vaqtinça yopiq</span>}</div></div>
      </div>
      {facts.length > 0 && <dl className="mt-5 grid gap-x-8 sm:grid-cols-2">{facts.map(([label, value]) => <div key={label} className="flex justify-between gap-4 border-t border-border-soft py-2.5 text-sm"><dt className="text-ink-soft">{label}</dt><dd className="text-right font-semibold text-navy">{value}</dd></div>)}</dl>}
      {m.org_bio && <p className="mt-4 whitespace-pre-line text-sm leading-relaxed text-ink">{m.org_bio}</p>}
      {(m.achievements ?? []).length > 0 && <ul className="mt-4 space-y-1.5 text-sm text-ink">{m.achievements!.map((a) => <li key={a} className="flex gap-2"><Check className="mt-0.5 h-4 w-4 shrink-0 text-liderlar-blue" aria-hidden />{a}</li>)}</ul>}
      {!m.is_published && m.status === "approved" && <p className="mt-4 text-sm text-ink-soft">Sahifangiz hali e&apos;lon qilinmagan. Taşkilot administratori e&apos;lon qilgaç havola şu yerda çiqadi.</p>}
      {(profile || site) && <div className="mt-5 flex flex-wrap gap-2">
        {profile && <LinkButton href={profile} size="sm">Sahifamni oçiş<ArrowUpRight className="h-4 w-4" aria-hidden /></LinkButton>}
        {site && <LinkButton href={site} size="sm" variant="secondary">Ensiklopediya sayti</LinkButton>}
      </div>}
    </section>
  );
}

/**
 * MENING ENSIKLOPEDIYALARIM — bitta akkaunt, bir nechta a'zolik. Almashtirish
 * `?org=` orqali: havolani saqlab qo'yish va orqaga qaytish ishlaydi.
 */
export default async function MyEncyclopediasPage({ searchParams }: { searchParams: Promise<Record<string, string | string[] | undefined>> }) {
  const query = await searchParams;
  const q = one(query.q).slice(0, 80);
  const page = pageNumber(query.sahifa);
  const [overview, directory] = await Promise.all([getMyOverview(), getDirectory(q, page)]);
  const { memberships, applications } = overview;
  const selected = memberships.find((m) => m.encyclopedia.slug === one(query.org)) ?? memberships[0];
  const joined = new Set(memberships.filter((m) => ["approved", "suspended"].includes(m.status)).map((m) => m.encyclopedia.slug));
  const waiting = new Set(applications.filter((a) => a.status !== "rejected").map((a) => a.encyclopedia.slug));

  return (
    <div className="space-y-6">
      <div>
        <Link href="/kabinet" className="inline-flex min-h-11 items-center gap-1.5 text-sm font-semibold text-liderlar-blue"><ArrowLeft className="h-4 w-4" aria-hidden />Kabinet</Link>
        <h1 className="mt-1 font-display text-2xl font-bold text-navy sm:text-3xl">Mening ensiklopediyalarim</h1>
        <p className="mt-2 text-sm text-ink-soft">Bitta akkaunt bilan bir neçta taşkilot ensiklopediyasiga a&apos;zo bölasiz. Har birining profili, balli va holati alohida.</p>
      </div>
      {one(query.yuborildi) === "1" && <p role="status" className="rounded-2xl bg-emerald-50 px-4 py-3 text-sm font-semibold text-emerald-700">Arizangiz yuborildi. Javob kelgaç holati şu sahifada yangilanadi.</p>}

      {memberships.length > 1 && (
        <nav aria-label="Ensiklopediyani tanlaş" className="-mx-4 flex gap-2 overflow-x-auto px-4 pb-1 sm:mx-0 sm:flex-wrap sm:px-0">
          {memberships.map((m) => (
            <Link key={m.id} href={`/kabinet/ensiklopediyalar?org=${m.encyclopedia.slug}`} scroll={false} aria-current={m === selected ? "page" : undefined} className={cn("flex min-h-12 shrink-0 items-center gap-2.5 rounded-full border py-1.5 pl-1.5 pr-4 text-sm font-semibold transition", m === selected ? "border-liderlar-blue bg-liderlar-blue/10 text-navy" : "border-brand-soft bg-white text-ink-soft hover:border-liderlar-blue/50")}>
              <OrgLogo name={m.encyclopedia.short_name ?? m.encyclopedia.name} url={m.encyclopedia.logo_url} size={34} />{m.encyclopedia.short_name ?? m.encyclopedia.name}
            </Link>
          ))}
        </nav>
      )}
      {selected ? <Membership m={selected} /> : <EmptyState title="Hali birorta ensiklopediyaga a'zo emassiz" description="Quyidagi röyxatdan taşkilotingizni toping va ariza topşiring." />}

      {applications.length > 0 && (
        <section>
          <h2 className="font-display text-xl font-bold text-navy">Arizalarim</h2>
          <ul className="mt-3 space-y-3">
            {applications.map((a) => (
              <li key={a.id} className="flex flex-wrap items-center gap-3 rounded-2xl border border-brand-soft bg-white px-5 py-4">
                <div className="min-w-0 flex-1"><p className="font-semibold text-navy">{a.encyclopedia.name}</p><p className="text-sm text-ink-soft">{APPLICATION_STATUS[a.status] ?? a.status}{a.submitted_at ? `, ${formatDateUz(a.submitted_at)}` : ""}</p>{a.review_note && <p className="mt-1.5 text-sm text-ink">{a.review_note}</p>}</div>
                {a.status !== "rejected" ? <WithdrawApplication id={a.id} name={a.encyclopedia.name} /> : <LinkButton href={`/azolik/${a.encyclopedia.slug}`} size="sm" variant="secondary">Qayta topşiriş</LinkButton>}
              </li>
            ))}
          </ul>
        </section>
      )}

      <section>
        <h2 className="font-display text-xl font-bold text-navy">Yangi ensiklopediyaga qöşiliş</h2>
        <form className="mt-3 flex gap-2" role="search">
          <Input name="q" type="search" maxLength={80} defaultValue={q} placeholder="Taşkilot nomi" aria-label="Taşkilotni qidiriş" />
          <button type="submit" aria-label="Qidiriş" className="flex h-11 w-11 shrink-0 items-center justify-center rounded-full bg-gradient-blue text-white"><Search className="h-5 w-5" aria-hidden /></button>
        </form>
        {directory.rows.length === 0 ? <EmptyState className="mt-4" title={q ? "Bunday taşkilot topilmadi" : "Hali oçiq ensiklopediya yöq"} description={q ? "Nomning bir qismini yozib köring." : "Taşkilotlar ensiklopediyasini oçgaç şu yerda çiqadi."} /> : (
          <ul className="mt-4 grid gap-3 md:grid-cols-2">
            {directory.rows.map((org) => (
              <li key={org.slug} className="flex items-center gap-4 rounded-2xl border border-brand-soft bg-white p-4">
                <OrgLogo name={org.short_name ?? org.name} url={org.logo_url} />
                <div className="min-w-0 flex-1"><Link href={publicSite(org)} className="font-semibold text-navy hover:text-liderlar-blue">{org.name}</Link><p className="text-sm text-ink-soft">{[org.type_name, org.region].filter(Boolean).join(", ")}</p></div>
                {joined.has(org.slug) ? <span className="text-sm font-semibold text-emerald-700">A&apos;zosiz</span> : waiting.has(org.slug) ? <span className="text-sm text-ink-soft">Ariza yuborilgan</span> : org.accepts_applications ? <LinkButton href={`/azolik/${org.slug}`} size="sm" variant="secondary">Ariza</LinkButton> : <span className="text-sm text-ink-soft">Ariza yopiq</span>}
              </li>
            ))}
          </ul>
        )}
        <Pagination className="mt-5" page={page} totalPages={Math.ceil(directory.total / DIRECTORY_SIZE)} buildHref={(n) => `/kabinet/ensiklopediyalar?${new URLSearchParams({ ...(q ? { q } : {}), sahifa: String(n) })}`} />
      </section>
    </div>
  );
}
