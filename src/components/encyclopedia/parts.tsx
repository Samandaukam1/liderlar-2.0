import Image from "next/image";
import Link from "next/link";
import { ArrowUpRight, CalendarDays, MapPin } from "lucide-react";
import { tenantHref } from "@/lib/encyclopedia/hosts";
import type { ThemeConfig } from "@/lib/encyclopedia/theme";
import {
  affiliation, dayAndMonth, formatDate, formatNumber, formatTime, initials, SOCIAL_KEYS, SOCIAL_LABELS,
  type ArticleCard, type Encyclopedia, type EventCard, type MemberCard,
} from "@/lib/encyclopedia/site-types";

/*
 * TASHKILOT SAYTI QISMLARI. Server sahifasi ham, brend muharriridagi jonli
 * ko'rinish (brauzer) ham shu komponentlarni chizadi — `server-only` narsa
 * import qilinmaydi. Ko'rinish `tenant.css` da, rang va o'lcham o'zgaruvchilarda.
 */

/** Ketma-ket paydo bo'lish tartibi (`--i`). */
const order = (i: number) => ({ "--i": Math.min(i, 8) }) as React.CSSProperties;

export function Logo({ enc, config, size = 44 }: { enc: Encyclopedia; config: ThemeConfig; size?: number }) {
  const { logoUrl, logoDarkUrl } = config.identity;
  if (!logoUrl && !logoDarkUrl) return <span className="e-monogram" aria-hidden>{initials(enc.shortName ?? enc.name)}</span>;
  const image = (src: string, className: string) => <Image src={src} alt="" width={size * 4} height={size * 2} className={className} style={{ height: size }} sizes="200px" />;
  return (
    <span className="e-logo" data-pair={logoUrl && logoDarkUrl ? "" : undefined}>
      {image((logoUrl ?? logoDarkUrl)!, "e-logo-light")}
      {logoUrl && logoDarkUrl && image(logoDarkUrl, "e-logo-dark")}
    </span>
  );
}

export function Portrait({ name, url, sizes, priority }: { name: string; url: string | null; sizes: string; priority?: boolean }) {
  return (
    <span className="e-portrait">
      {url ? <Image src={url} alt={name} fill sizes={sizes} preload={priority} /> : <span aria-hidden>{initials(name)}</span>}
    </span>
  );
}

export function SectionHead({ title, href, more = "Barchasi" }: { title: string; href?: string; more?: string }) {
  return (
    <div className="e-head">
      <h2>{title}</h2>
      {href && <Link href={href} className="e-more">{more}<ArrowUpRight aria-hidden size={16} /></Link>}
    </div>
  );
}

export function PageHead({ title, text, children }: { title: string; text?: string | null; children?: React.ReactNode }) {
  return <header className="e-page-head"><h1>{title}</h1>{text && <p>{text}</p>}{children}</header>;
}

export function MemberTile({ base, member, index = 0, linked, large }: { base: string; member: MemberCard; index?: number; linked: boolean; large?: boolean }) {
  const body = (
    <>
      <Portrait name={member.full_name} url={member.avatar_url} sizes={large ? "(max-width: 720px) 92vw, 560px" : "(max-width: 720px) 46vw, 280px"} />
      <span className="e-member-text">
        <strong>{member.full_name}</strong>
        <small>{affiliation(member) || member.headline || "Ensiklopediya a’zosi"}</small>
        {large && member.headline && <span className="e-member-line">{member.headline}</span>}
      </span>
    </>
  );
  return (
    <li className="e-reveal" style={order(index)} data-large={large ? "" : undefined}>
      {linked ? <Link href={tenantHref(base, `/yetakchilar/${member.slug}`)} className="e-card e-member">{body}</Link> : <div className="e-card e-member">{body}</div>}
    </li>
  );
}

/** Ma'lumotnoma ko'rsatkichi: alifbo ro'yxati ko'rinishidagi qator. */
export function MemberRow({ base, member, index = 0, linked }: { base: string; member: MemberCard; index?: number; linked: boolean }) {
  const body = <><Portrait name={member.full_name} url={member.avatar_url} sizes="56px" /><strong>{member.full_name}</strong><small>{affiliation(member) || member.headline}</small></>;
  return <li className="e-reveal" style={order(index)}>{linked ? <Link href={tenantHref(base, `/yetakchilar/${member.slug}`)} className="e-row">{body}</Link> : <div className="e-row">{body}</div>}</li>;
}

export function RankTable({ base, rows, linked, caption }: { base: string; rows: MemberCard[]; linked: boolean; caption: string }) {
  return (
    <div className="e-card e-table-card e-reveal">
      <table className="e-table">
        <caption className="e-sr">{caption}</caption>
        <thead><tr><th scope="col">O‘rin</th><th scope="col">Yetakchi</th><th scope="col" className="e-wide">Yo‘nalishi</th><th scope="col" className="e-num">Ball</th></tr></thead>
        <tbody>
          {rows.map((m) => (
            <tr key={m.slug}>
              <td className="e-place">{m.place}</td>
              <th scope="row"><span className="e-who"><Portrait name={m.full_name} url={m.avatar_url} sizes="44px" />{linked ? <Link href={tenantHref(base, `/yetakchilar/${m.slug}`)}>{m.full_name}</Link> : m.full_name}</span></th>
              <td className="e-wide">{affiliation(m)}</td>
              <td className="e-num">{formatNumber(m.points ?? 0)}</td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}

export function ArticleTile({ base, article, index = 0, large, heading: Heading = "h3" }: { base: string; article: ArticleCard; index?: number; large?: boolean; heading?: "h2" | "h3" }) {
  return (
    <li className="e-reveal" style={order(index)} data-large={large ? "" : undefined}>
      <Link href={tenantHref(base, `/maqolalar/${article.slug}`)} className="e-card e-article">
        {article.cover_url && <span className="e-cover"><Image src={article.cover_url} alt="" fill sizes={large ? "(max-width: 900px) 94vw, 700px" : "(max-width: 720px) 94vw, 380px"} /></span>}
        <span className="e-article-text">
          <Heading>{article.title}</Heading>
          {article.excerpt && <span className="e-excerpt">{article.excerpt}</span>}
          <small>{[article.author_name, formatDate(article.published_at)].filter(Boolean).join(", ")}</small>
        </span>
      </Link>
    </li>
  );
}

export function EventTile({ event, index = 0, past }: { event: EventCard; index?: number; past?: boolean }) {
  const date = dayAndMonth(event.starts_at);
  const cancelled = event.status === "cancelled";
  return (
    <li className="e-reveal" style={order(index)}>
      <article className="e-card e-event" data-cancelled={cancelled ? "" : undefined}>
        <p className="e-date" aria-hidden><b>{date.day}</b>{date.month}</p>
        <div className="e-event-text">
          <h3>{event.title}</h3>
          <p className="e-meta"><span><CalendarDays aria-hidden size={15} />{formatDate(event.starts_at)}, {formatTime(event.starts_at)}</span>{event.location && <span><MapPin aria-hidden size={15} />{event.location}</span>}</p>
          {event.description && <p className="e-event-body">{event.description}</p>}
          {cancelled ? <p className="e-cancelled">Tadbir bekor qilingan</p> : event.registration_url && !past && <a className="e-btn2" href={event.registration_url} target="_blank" rel="noopener noreferrer">Ro‘yxatdan o‘tish<ArrowUpRight aria-hidden size={16} /></a>}
        </div>
      </article>
    </li>
  );
}

/** Tarmoq belgilari: brend logotiplari o'rniga qisqa yozuv, uni ekran o'quvchi ham to'g'ri o'qiydi. */
export function Socials({ enc }: { enc: Encyclopedia }) {
  const items = SOCIAL_KEYS.filter((key) => enc.socials[key]);
  if (!items.length) return null;
  return <ul className="e-socials" aria-label="Ijtimoiy tarmoqlar">{items.map((key) => <li key={key}><a href={enc.socials[key]} target="_blank" rel="noopener noreferrer">{SOCIAL_LABELS[key]}</a></li>)}</ul>;
}

export function Empty({ title, text, children }: { title: string; text?: string; children?: React.ReactNode }) {
  return <div className="e-card e-empty"><h2>{title}</h2>{text && <p>{text}</p>}{children}</div>;
}

export function Pager({ page, size, total, href }: { page: number; size: number; total: number; href: (page: number) => string }) {
  const last = Math.max(1, Math.ceil(total / size));
  if (last <= 1) return null;
  const pages = [...new Set([1, page - 1, page, page + 1, last])].filter((n) => n >= 1 && n <= last);
  return (
    <nav className="e-pager" aria-label="Sahifalar">
      {page > 1 && <Link href={href(page - 1)} rel="prev">Oldingi</Link>}
      {pages.map((n, i) => <span key={n}>{i > 0 && n - pages[i - 1] > 1 && <i aria-hidden>…</i>}<Link href={href(n)} aria-current={n === page ? "page" : undefined} aria-label={`${n}-sahifa`}>{n}</Link></span>)}
      {page < last && <Link href={href(page + 1)} rel="next">Keyingi</Link>}
    </nav>
  );
}
