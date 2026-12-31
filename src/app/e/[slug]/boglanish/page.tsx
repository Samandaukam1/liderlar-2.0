import { ContactList } from "@/components/encyclopedia/home";
import { Empty, PageHead, Socials } from "@/components/encyclopedia/parts";
import type { SitePage } from "@/lib/encyclopedia/page-types";
import { sectionMetadata } from "@/lib/encyclopedia/seo";
import { loadSite } from "@/lib/encyclopedia/site-data";

export function generateStaticParams() { return []; }
export const generateMetadata = sectionMetadata("/boglanish", "Bog‘lanish");

export default async function ContactPage({ params }: SitePage) {
  const { enc } = await loadSite(params);
  const any = enc.phone || enc.email || enc.address || enc.websiteUrl || Object.keys(enc.socials).length;
  return (
    <div className="e-page">
      <PageHead title="Bog‘lanish" text={any ? `Savol va takliflaringizni ${enc.shortName ?? enc.name} vakillariga yuboring.` : undefined} />
      {any ? <div className="e-contact"><ContactList enc={enc} /><Socials enc={enc} /></div> : <Empty title="Aloqa ma’lumoti kiritilmagan" text="Tashkilot aloqa ma’lumotlarini hali qo‘shmagan." />}
    </div>
  );
}
