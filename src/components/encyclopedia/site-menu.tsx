"use client";

import { useEffect, useRef } from "react";
import Link from "next/link";
import { useParams, useSelectedLayoutSegment } from "next/navigation";
import { Menu, X } from "lucide-react";
import { parseTenantParam, tenantHref } from "@/lib/encyclopedia/hosts";

export interface MenuLink { key: string; label: string; href: string; segment: string }

/*
 * Joriy bo'lim manzildan emas, marshrut segmentidan aniqlanadi: tashkilot
 * domenida brauzer manzili va serverdagi yo'l farq qiladi (rewrite), segment
 * esa ikkalasida bir xil — gidratsiya buzilmaydi.
 */
export function NavLinks({ links }: { links: MenuLink[] }) {
  const segment = useSelectedLayoutSegment();
  return <>{links.map((link) => <Link key={link.key} href={link.href} aria-current={segment === link.segment ? "page" : undefined}>{link.label}</Link>)}</>;
}

export function MobileMenu({ links, cabinetHref, name }: { links: MenuLink[]; cabinetHref: string | null; name: string }) {
  const dialog = useRef<HTMLDialogElement>(null);
  const segment = useSelectedLayoutSegment();
  useEffect(() => { dialog.current?.close(); }, [segment]);
  const close = () => dialog.current?.close();
  return (
    <>
      <button type="button" className="e-menu-btn" aria-label="Menyuni ochish" onClick={() => dialog.current?.showModal()}><Menu aria-hidden size={22} /></button>
      <dialog ref={dialog} className="e-sheet" aria-label="Menyu" onClick={(e) => { if (e.target === dialog.current) close(); }}>
        <div className="e-sheet-in">
          <div className="e-sheet-top"><strong>{name}</strong><button type="button" className="e-menu-btn" aria-label="Menyuni yopish" onClick={close}><X aria-hidden size={22} /></button></div>
          <nav aria-label="Mobil menyu" onClick={(e) => { if ((e.target as HTMLElement).closest("a")) close(); }}>
            <NavLinks links={links} />
            {cabinetHref && <a href={cabinetHref}>Shaxsiy kabinet</a>}
          </nav>
        </div>
      </dialog>
    </>
  );
}

/** 404 sahifasi `params` olmaydi: havola boshi marshrutdan aniqlanadi. */
export function HomeLink() {
  const tenant = parseTenantParam(String(useParams<{ slug: string }>().slug ?? ""));
  return <Link href={tenantHref(tenant?.base ?? "")} className="e-btn">Bosh sahifaga</Link>;
}
