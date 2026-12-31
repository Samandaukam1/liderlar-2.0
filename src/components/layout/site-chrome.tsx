"use client";

import { useSelectedLayoutSegment } from "next/navigation";

/** Tashkilot sayti va brend ko'rinishi o'z header/footer'i bilan ochiladi. */
const OWN_SHELL = new Set(["e", "ensiklopediya-korinish"]);

/**
 * LIDERLAR.UZ QOBIG'I. Marshrut segmentiga qaraydi, manzilga emas: tashkilot
 * domenida brauzer `/reyting` ni ko'rsatadi, segment esa baribir `e`.
 */
export function SiteChrome({ header, footer, children }: { header: React.ReactNode; footer: React.ReactNode; children: React.ReactNode }) {
  if (OWN_SHELL.has(useSelectedLayoutSegment() ?? "")) return <>{children}</>;
  return (
    <>
      {header}
      <main className="flex-1 pb-24 lg:pb-0">{children}</main>
      {footer}
    </>
  );
}
