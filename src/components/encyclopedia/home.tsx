import Image from "next/image";
import Link from "next/link";
import { ArrowRight, Globe, Mail, MapPin, Phone, Search } from "lucide-react";
import { tenantHref } from "@/lib/encyclopedia/hosts";
import { BLOCKS, moduleEnabled, type BlockKey, type ThemeConfig } from "@/lib/encyclopedia/theme";
import { affiliation, formatNumber, initials, type Encyclopedia, type HomeData } from "@/lib/encyclopedia/site-types";
import { ArticleTile, EventTile, MemberRow, MemberTile, Portrait, RankTable, SectionHead, Socials } from "./parts";

export interface HomeProps {
  enc: Encyclopedia;
  config: ThemeConfig;
  data: HomeData;
  base: string;
  /** Brend muharriri: ma'lumotsiz blok yashirilmaydi, o'rni izoh bilan ko'rinadi. */
  editing?: boolean;
}
type BlockProps = HomeProps & { layout: string };

const place = (enc: Encyclopedia) => [enc.typeName, enc.region].filter(Boolean).join(", ");
const host = (url: string) => { try { return new URL(url).hostname.replace(/^www\./, ""); } catch { return url; } };
const Note = ({ block }: { block: BlockKey }) => <div className="e-section e-editing"><p>“{BLOCKS.find((b) => b.key === block)!.label}” bloki: ma’lumot qo‘shilgach shu yerda chiqadi.</p></div>;

function Hero({ enc, config, data, base, layout }: BlockProps) {
  const { bannerUrl, heroTitle, heroText } = config.identity;
  const faces = [...data.leaders, ...data.ranking].filter((m, i, all) => m.avatar_url && all.findIndex((x) => x.slug === m.slug) === i).slice(0, 5);
  const catalogue = moduleEnabled(enc.modules, "candidates");
  const text = heroText || enc.description;
  return (
    <section className="e-hero" data-layout={layout} data-banner={bannerUrl ? "" : undefined}>
      {layout === "banner" && bannerUrl && <Image src={bannerUrl} alt="" fill preload sizes="100vw" className="e-hero-bg" />}
      <div className="e-hero-in">
        <div className="e-hero-text">
          <h1>{heroTitle || enc.name}</h1>
          {text && <p className="e-hero-lead">{text}</p>}
          {catalogue && (
            <form action={tenantHref(base, "/yetakchilar")} className="e-search e-enter" role="search">
              <Search aria-hidden size={20} />
              <input name="q" type="search" maxLength={80} placeholder="Ism yoki yo‘nalish" aria-label="Yetakchini qidirish" />
              <button type="submit" className="e-btn">Qidirish</button>
            </form>
          )}
          {place(enc) && <p className="e-hero-place">{place(enc)}</p>}
        </div>
        {layout !== "banner" && (
          <div className="e-hero-art e-enter" aria-hidden>
            {bannerUrl ? <span className="e-hero-photo"><Image src={bannerUrl} alt="" fill preload sizes="(max-width: 900px) 94vw, 560px" /></span>
              : faces.length >= 3 ? <span className="e-mosaic" data-count={faces.length}>{faces.map((m) => <Portrait key={m.slug} name={m.full_name} url={m.avatar_url} sizes="(max-width: 900px) 40vw, 240px" />)}</span>
                : <span className="e-plate">{initials(enc.shortName ?? enc.name)}</span>}
          </div>
        )}
      </div>
    </section>
  );
}

function Stats({ data, layout, editing }: BlockProps) {
  const s = data.stats;
  const items = s ? ([["Yetakchi", s.members], ["Yo‘nalish", s.faculties], ["Maqola", s.articles], ["Tadbir", s.events]] as const).filter(([, value]) => value) : [];
  if (!items.length) return editing ? <Note block="stats" /> : null;
  return (
    <section className="e-stats" data-layout={layout} aria-label="Ko‘rsatkichlar">
      <dl className="e-stats-in">{items.map(([label, value], i) => <div key={label} className="e-reveal" style={{ "--i": i } as React.CSSProperties}><dt>{label}</dt><dd>{formatNumber(value!)}</dd></div>)}</dl>
    </section>
  );
}

function Leaders({ enc, data, base, layout, editing }: BlockProps) {
  if (!data.leaders.length) return editing ? <Note block="leaders" /> : null;
  const linked = moduleEnabled(enc.modules, "biographies");
  const rows = layout === "spotlight" ? data.leaders.slice(0, 5) : data.leaders;
  return (
    <section className="e-section">
      <SectionHead title="Yetakchilar" href={tenantHref(base, "/yetakchilar")} />
      {layout === "list"
        ? <ul className="e-rows">{rows.map((m, i) => <MemberRow key={m.slug} base={base} member={m} index={i} linked={linked} />)}</ul>
        : <ul className="e-members" data-layout={layout}>{rows.map((m, i) => <MemberTile key={m.slug} base={base} member={m} index={i} linked={linked} large={layout === "spotlight" && i === 0} />)}</ul>}
    </section>
  );
}

function Ranking({ enc, data, base, layout, editing }: BlockProps) {
  const rows = data.ranking.filter((m) => (m.points ?? 0) > 0);
  if (!rows.length) return editing ? <Note block="ranking" /> : null;
  const linked = moduleEnabled(enc.modules, "biographies");
  const podium = layout === "podium" && rows.length >= 3;
  const rest = podium ? rows.slice(3) : rows;
  return (
    <section className="e-section">
      <SectionHead title="Reyting" href={tenantHref(base, "/reyting")} more="To‘liq reyting" />
      {podium && (
        <ol className="e-podium">
          {rows.slice(0, 3).map((m, i) => (
            <li key={m.slug} className="e-reveal" style={{ "--i": i } as React.CSSProperties} data-place={i + 1}>
              <Portrait name={m.full_name} url={m.avatar_url} sizes="160px" />
              {linked ? <Link href={tenantHref(base, `/yetakchilar/${m.slug}`)}>{m.full_name}</Link> : <strong>{m.full_name}</strong>}
              <small>{affiliation(m)}</small>
              <p><b>{m.place}</b><span>{formatNumber(m.points ?? 0)} ball</span></p>
            </li>
          ))}
        </ol>
      )}
      {rest.length > 0 && <RankTable base={base} rows={rest} linked={linked} caption="Eng ko‘p ball to‘plaganlar" />}
    </section>
  );
}

function Articles({ data, base, layout, editing }: BlockProps) {
  if (!data.articles.length) return editing ? <Note block="articles" /> : null;
  const rows = data.articles.slice(0, layout === "cards" ? 3 : 5);
  return (
    <section className="e-section">
      <SectionHead title="Maqolalar" href={tenantHref(base, "/maqolalar")} />
      <ul className="e-articles" data-layout={layout}>{rows.map((a, i) => <ArticleTile key={a.slug} base={base} article={a} index={i} large={layout === "feature" && i === 0} />)}</ul>
    </section>
  );
}

function Events({ data, base, layout, editing }: BlockProps) {
  if (!data.events.length) return editing ? <Note block="events" /> : null;
  return (
    <section className="e-section">
      <SectionHead title="Tadbirlar" href={tenantHref(base, "/tadbirlar")} />
      <ul className="e-events" data-layout={layout}>{data.events.map((e, i) => <EventTile key={e.id} event={e} index={i} />)}</ul>
    </section>
  );
}

function About({ enc, base, layout, editing }: BlockProps) {
  if (!enc.description) return editing ? <Note block="about" /> : null;
  const facts = [["Turi", enc.typeName], ["Hudud", enc.region], ["Manzil", enc.address]].filter(([, value]) => value);
  return (
    <section className="e-section e-about" data-layout={layout}>
      <SectionHead title="Tashkilot haqida" href={tenantHref(base, "/haqida")} more="Batafsil" />
      <div className="e-about-in e-reveal">
        <p className="e-about-text">{enc.description}</p>
        {layout === "split" && facts.length > 0 && <dl className="e-facts">{facts.map(([label, value]) => <div key={label}><dt>{label}</dt><dd>{value}</dd></div>)}</dl>}
      </div>
    </section>
  );
}

function Join({ enc, base, layout }: BlockProps) {
  return (
    <section className="e-join" data-layout={layout}>
      <div className="e-join-in e-reveal">
        <div><h2>Ensiklopediyaga qo‘shiling</h2><p>Arizani {enc.shortName ?? enc.name} administratorlari ko‘rib chiqadi. Tasdiqlangach sahifangiz shu yerda ochiladi.</p></div>
        <Link href={tenantHref(base, "/ariza")} className="e-btn">Ariza qoldirish<ArrowRight aria-hidden size={18} /></Link>
      </div>
    </section>
  );
}

export function ContactList({ enc }: { enc: Encyclopedia }) {
  const items = [
    enc.phone && { icon: Phone, label: "Telefon", value: enc.phone, href: `tel:${enc.phone.replace(/[^\d+]/g, "")}` },
    enc.email && { icon: Mail, label: "Email", value: enc.email, href: `mailto:${enc.email}` },
    enc.address && { icon: MapPin, label: "Manzil", value: enc.address, href: null },
    enc.websiteUrl && { icon: Globe, label: "Rasmiy sayt", value: host(enc.websiteUrl), href: enc.websiteUrl },
  ].filter((x) => !!x);
  if (!items.length) return null;
  return <ul className="e-contacts">{items.map((x, i) => <li key={x.label} className="e-reveal" style={{ "--i": i } as React.CSSProperties}><x.icon aria-hidden size={20} /><span><small>{x.label}</small>{x.href ? <a href={x.href} {...(x.href.startsWith("http") ? { target: "_blank", rel: "noopener noreferrer" } : {})}>{x.value}</a> : <b>{x.value}</b>}</span></li>)}</ul>;
}

function Contact({ enc, layout, editing }: BlockProps) {
  if (!enc.phone && !enc.email && !enc.address && !enc.websiteUrl) return editing ? <Note block="contact" /> : null;
  return <section className="e-section e-contact" data-layout={layout}><SectionHead title="Bog‘lanish" /><ContactList enc={enc} /><Socials enc={enc} /></section>;
}

const VIEWS: Record<BlockKey, (props: BlockProps) => React.ReactNode> = { hero: Hero, stats: Stats, leaders: Leaders, ranking: Ranking, articles: Articles, events: Events, about: About, join: Join, contact: Contact };

export function HomeView(props: HomeProps) {
  const { enc, config } = props;
  const blocks = config.blocks.filter((b) => b.enabled && moduleEnabled(enc.modules, BLOCKS.find((d) => d.key === b.key)!.module));
  return (
    <>
      {/* Kirish bloki o'chirilgan bo'lsa ham sahifada bitta h1 qoladi. */}
      {!blocks.some((b) => b.key === "hero") && <h1 className="e-sr">{enc.name}</h1>}
      {blocks.map((b) => { const View = VIEWS[b.key]; return <View key={b.key} {...props} layout={b.layout} />; })}
    </>
  );
}
