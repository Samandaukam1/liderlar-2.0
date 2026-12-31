"use client";

import { Suspense } from "react";
import Link from "next/link";
import { useSearchParams } from "next/navigation";

const className = "font-semibold text-liderlar-blue";
type Props = { href: string; children: React.ReactNode };

function WithNext({ href, children }: Props) {
  const next = useSearchParams().get("next");
  return <Link href={next ? `${href}?next=${encodeURIComponent(next)}` : href} className={className}>{children}</Link>;
}

/** Kirish va ro'yxatdan o'tish orasida `?next=` yo'qolmaydi. Statik HTML'da oddiy havola turadi. */
export function AuthSwitchLink(props: Props) {
  return <Suspense fallback={<Link href={props.href} className={className}>{props.children}</Link>}><WithNext {...props} /></Suspense>;
}
