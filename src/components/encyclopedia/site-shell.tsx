import Link from "next/link";
import { SITE_URL } from "@/lib/constants";
import { tenantHref } from "@/lib/encyclopedia/hosts";
import { moduleEnabled, visibleMenu, type ThemeConfig } from "@/lib/encyclopedia/theme";
import type { Encyclopedia } from "@/lib/encyclopedia/site-types";
import { Logo, Socials } from "./parts";
import { MobileMenu, NavLinks, type MenuLink } from "./site-menu";

interface ShellProps { enc: Encyclopedia; config: ThemeConfig; base: string }

const linksOf = ({ enc, config, base }: ShellProps): MenuLink[] =>
  visibleMenu(config, enc.modules).map((item) => ({ key: item.key, label: item.label, href: tenantHref(base, item.path), segment: item.path.slice(1) }));
export const cabinetUrl = (enc: Encyclopedia) => (moduleEnabled(enc.modules, "cabinet") ? `${SITE_URL}/kabinet/ensiklopediyalar?org=${enc.slug}` : null);

export function SiteHeader(props: ShellProps) {
  const links = linksOf(props);
  const apply = links.find((l) => l.key === "apply");
  const cabinet = cabinetUrl(props.enc);
  const name = props.enc.shortName ?? props.enc.name;
  return (
    <header className="e-header">
      <div className="e-header-in">
        <Link href={tenantHref(props.base)} className="e-brand" aria-label={`${props.enc.name}: bosh sahifa`}>
          <Logo enc={props.enc} config={props.config} />
          <span>{name}</span>
        </Link>
        <nav className="e-nav" aria-label="Asosiy menyu"><NavLinks links={links.filter((l) => l !== apply)} /></nav>
        <div className="e-header-end">
          {cabinet && <a href={cabinet} className="e-cabinet">Kabinet</a>}
          {apply && <Link href={apply.href} className="e-btn e-apply">{apply.label}</Link>}
          <MobileMenu links={links} cabinetHref={cabinet} name={name} />
        </div>
      </div>
    </header>
  );
}

export function SiteFooter(props: ShellProps) {
  const { enc } = props;
  const links = linksOf(props);
  return (
    <footer className="e-footer">
      <div className="e-footer-in">
        <div className="e-footer-brand">
          <Logo enc={enc} config={props.config} />
          <strong>{enc.name}</strong>
          {enc.address && <p>{enc.address}</p>}
        </div>
        {links.length > 0 && <nav aria-label="Quyi menyu"><ul>{links.map((l) => <li key={l.key}><Link href={l.href}>{l.label}</Link></li>)}</ul></nav>}
        <div className="e-footer-contact">
          {enc.phone && <a href={`tel:${enc.phone.replace(/[^\d+]/g, "")}`}>{enc.phone}</a>}
          {enc.email && <a href={`mailto:${enc.email}`}>{enc.email}</a>}
          <Socials enc={enc} />
        </div>
      </div>
      <p className="e-footer-note">© {new Date().getFullYear()} {enc.name}. <a href={SITE_URL}>Liderlar.uz</a> platformasida ishlaydi.</p>
    </footer>
  );
}
