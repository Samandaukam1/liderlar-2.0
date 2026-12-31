import type { Metadata } from "next";
import Link from "next/link";
import { notFound, redirect } from "next/navigation";
import { OrgLogo } from "@/components/kabinet/org-logo";
import { EncyclopediaApplyForm } from "@/components/kabinet/encyclopedia-apply-form";
import { LinkButton } from "@/components/ui/button";
import { EmptyState } from "@/components/ui/empty-state";
import { getSessionUser } from "@/lib/auth/session";
import { getApplicantName, getMyOverview, publicSite } from "@/lib/encyclopedia/member-data";
import type { SitePage } from "@/lib/encyclopedia/page-types";
import { getEncyclopedia } from "@/lib/encyclopedia/site-data";
import { moduleEnabled } from "@/lib/encyclopedia/theme";

export const dynamic = "force-dynamic";
export const metadata: Metadata = { title: "Ensiklopediyaga a'zo böliş", robots: { index: false, follow: false } };

/** Mavjud Liderlar.uz akkaunti bilan a'zolik arizasi. Yangi akkaunt yaratilmaydi. */
export default async function JoinPage({ params }: SitePage) {
  const { slug } = await params;
  const enc = await getEncyclopedia(slug);
  if (!enc) notFound();
  const user = await getSessionUser();
  if (!user) redirect(`/kirish?next=/azolik/${enc.slug}`);
  const [overview, applicant] = await Promise.all([getMyOverview(), getApplicantName(user.id)]);
  const member = overview.memberships.find((m) => m.encyclopedia.id === enc.id && ["approved", "suspended"].includes(m.status));
  const waiting = overview.applications.find((a) => a.encyclopedia.slug === enc.slug && ["submitted", "needs_info"].includes(a.status));
  const open = moduleEnabled(enc.modules, "applications");
  const cabinet = <LinkButton href={`/kabinet/ensiklopediyalar?org=${enc.slug}`} size="sm">Kabinetda köriş</LinkButton>;

  return (
    <div className="mx-auto max-w-2xl px-4 py-8 sm:px-6">
      <div className="flex items-center gap-4">
        <OrgLogo name={enc.shortName ?? enc.name} url={enc.config.identity.logoUrl} size={64} />
        <div className="min-w-0">
          <h1 className="font-display text-2xl font-bold text-navy sm:text-3xl">{enc.name}</h1>
          <p className="text-sm text-ink-soft">{[enc.typeName, enc.region].filter(Boolean).join(", ")}{" · "}<Link href={publicSite({ slug: enc.slug, host: enc.primaryHost })} className="font-semibold text-liderlar-blue">Saytini köriş</Link></p>
        </div>
      </div>
      <div className="mt-6">
        {member ? <EmptyState title="Siz allaqaçon a'zosiz" description={member.status === "suspended" ? "A'zoligingiz vaqtinça töxtatilgan. Tafsilotini taşkilot administratoridan söraşingiz mumkin." : "Profilingiz va reytingingizni kabinetda körasiz."} action={cabinet} />
          : waiting ? <EmptyState title="Arizangiz körib çiqilmoqda" description="Taşkilot administratori javob bergaç holati kabinetingizda yangilanadi." action={cabinet} />
            : !open ? <EmptyState title="Hozir ariza qabul qilinmayapti" description="Taşkilot arizalar bölimini oçganda şu sahifada forma paydo böladi." />
              : (
                <section className="rounded-3xl border border-brand-soft bg-white p-5 shadow-card sm:p-7">
                  <p className="mb-5 rounded-xl bg-ice px-4 py-3 text-sm text-ink">
                    Ariza <b>{applicant.name ?? user.email}</b> nomidan yuboriladi. {applicant.hasProfile ? "Tasdiqlansa, Liderlar.uz dagi profilingiz şu ensiklopediyaga ham qöşiladi." : "Tasdiqlansa, taşkilot siz uçun biografik sahifa oçadi."}
                  </p>
                  <EncyclopediaApplyForm slug={enc.slug} organization={enc.name} />
                </section>
              )}
      </div>
    </div>
  );
}
