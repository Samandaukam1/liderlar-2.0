import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import { notFound } from "next/navigation";
import { ArrowLeft } from "lucide-react";
import { RichBody } from "@/components/encyclopedia/rich-body";
import type { ArticlePage } from "@/lib/encyclopedia/page-types";
import { pageMetadata } from "@/lib/encyclopedia/seo";
import { canonical, getArticle, loadSite, siteHref } from "@/lib/encyclopedia/site-data";
import { formatDate } from "@/lib/encyclopedia/site-types";

export function generateStaticParams() { return []; }

async function load(params: ArticlePage["params"]) {
  const site = await loadSite(params, "articles");
  const article = await getArticle(site.enc, decodeURIComponent((await params).article).slice(0, 200));
  if (!article) notFound();
  return { site, article };
}
export async function generateMetadata({ params }: ArticlePage): Promise<Metadata> {
  const { site, article } = await load(params);
  return pageMetadata(site.enc, { title: article.title, description: article.excerpt, image: article.coverUrl, path: `/maqolalar/${article.slug}`, type: "article" });
}

export default async function TenantArticle({ params }: ArticlePage) {
  const { site, article } = await load(params);
  const schema = {
    "@context": "https://schema.org", "@type": "Article", headline: article.title, datePublished: article.publishedAt, image: article.coverUrl ?? undefined, url: canonical(site.enc, `/maqolalar/${article.slug}`),
    author: { "@type": article.authorName ? "Person" : "Organization", name: article.authorName ?? site.enc.name }, publisher: { "@type": "Organization", name: site.enc.name },
  };
  return (
    <div className="e-page">
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(schema).replace(/</g, "\\u003c") }} />
      <article className="e-article-page">
        <Link href={siteHref(site, "/maqolalar")} className="e-back"><ArrowLeft aria-hidden size={18} />Maqolalar</Link>
        <header>
          <h1>{article.title}</h1>
          {article.excerpt && <p className="e-lead">{article.excerpt}</p>}
          <small>{[article.authorName, formatDate(article.publishedAt)].filter(Boolean).join(", ")}</small>
        </header>
        {article.coverUrl && <div className="e-article-cover"><Image src={article.coverUrl} alt="" fill preload sizes="(max-width: 780px) 94vw, 736px" /></div>}
        <RichBody content={article.content} />
      </article>
    </div>
  );
}
