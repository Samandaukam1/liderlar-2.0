import type { Metadata } from "next";
import { HomeView } from "@/components/encyclopedia/home";
import type { SitePage } from "@/lib/encyclopedia/page-types";
import { canonical, getHome, loadSite } from "@/lib/encyclopedia/site-data";

export function generateStaticParams() { return []; }
export async function generateMetadata({ params }: SitePage): Promise<Metadata> {
  const { enc } = await loadSite(params);
  return { alternates: { canonical: canonical(enc) } };
}

export default async function TenantHome({ params }: SitePage) {
  const { enc, base } = await loadSite(params);
  const schema = {
    "@context": "https://schema.org", "@type": "Organization", name: enc.name, url: canonical(enc), logo: enc.config.identity.logoUrl ?? undefined, description: enc.description ?? undefined, email: enc.email ?? undefined, telephone: enc.phone ?? undefined,
    sameAs: [enc.websiteUrl, ...Object.values(enc.socials)].filter(Boolean),
  };
  return (
    <>
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(schema).replace(/</g, "\\u003c") }} />
      <HomeView enc={enc} config={enc.config} data={await getHome(enc)} base={base} />
    </>
  );
}
