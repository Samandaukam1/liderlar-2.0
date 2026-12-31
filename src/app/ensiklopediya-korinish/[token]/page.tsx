import type { Metadata } from "next";
import { ThemePreview } from "@/components/encyclopedia/theme-preview";
import { ENC_FONT_CLASS } from "@/lib/encyclopedia/fonts";
import { loadPreview } from "@/lib/encyclopedia/site-data";
import "@/components/encyclopedia/tenant.css";

export const dynamic = "force-dynamic";
export const metadata: Metadata = { title: { absolute: "Brend ko‘rinishi" }, robots: { index: false, follow: false }, referrer: "no-referrer" };

/** Admin paneldagi brend muharriri iframe'i. Kalit muddati o'tsa sahifa bo'sh emas, sababini aytadi. */
export default async function PreviewPage({ params }: { params: Promise<{ token: string }> }) {
  const preview = await loadPreview((await params).token);
  if (!preview) {
    return <main className="mx-auto flex min-h-dvh max-w-md flex-col items-center justify-center px-5 text-center"><h1 className="font-display text-2xl font-bold text-navy">Ko‘rinish muddati tugagan</h1><p className="mt-3 text-ink-soft">Paneldagi “Brendlash” sahifasini qayta oching.</p></main>;
  }
  return <ThemePreview enc={preview.enc} data={preview.data} fontClass={ENC_FONT_CLASS} />;
}
