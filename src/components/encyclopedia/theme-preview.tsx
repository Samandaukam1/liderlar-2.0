"use client";

import { useEffect, useMemo, useState } from "react";
import { normalizeTheme, pageBackgroundCss, themeAttributes, themeStyleSheet, type ThemeConfig } from "@/lib/encyclopedia/theme";
import type { Encyclopedia, HomeData } from "@/lib/encyclopedia/site-types";
import { HomeView } from "./home";
import { RevealRuntime } from "./reveal";
import { SiteFooter, SiteHeader } from "./site-shell";

/**
 * JONLI KO'RINISH. Admin panel qoralamani `postMessage` bilan yuboradi.
 *
 * Faqat ota oynadan kelgan xabar o'qiladi va `normalizeTheme` dan o'tadi:
 * noma'lum kalit, CSS yoki begona rasm manzili bu yerdan o'tmaydi. Sahifa
 * maxfiy ma'lumot qaytarib yubormaydi, faqat "tayyorman" deydi.
 */
export function ThemePreview({ enc, data, fontClass }: { enc: Encyclopedia; data: HomeData; fontClass: string }) {
  const [config, setConfig] = useState<ThemeConfig>(enc.config);
  useEffect(() => {
    const onMessage = (event: MessageEvent) => {
      const message = event.data as { type?: unknown; config?: unknown; mode?: unknown } | null;
      if (window.parent === window || event.source !== window.parent || message?.type !== "liderlar:theme") return;
      const next = normalizeTheme(message.config);
      setConfig({ ...next, mode: message.mode === "dark" ? "dark" : "light" });
    };
    window.addEventListener("message", onMessage);
    if (window.parent !== window) window.parent.postMessage({ type: "liderlar:ready" }, "*");
    return () => window.removeEventListener("message", onMessage);
  }, []);
  const css = useMemo(() => `${themeStyleSheet(config)}\n${pageBackgroundCss(config)}`, [config]);
  // Harakat sozlamasi o'zgarsa paydo bo'lish qaytadan o'ynaydi.
  const replay = JSON.stringify(config.motion);
  // Havolalar bosilmaydi; `#` — Next ularni oldindan yuklab, boshqa sahifalarga so'rov yubormasin.
  const base = "#";
  return (
    <div
      className={`enc ${fontClass}`} {...themeAttributes(config)} key={replay}
      onClickCapture={(e) => { if ((e.target as HTMLElement).closest("a")) { e.preventDefault(); e.stopPropagation(); } }}
      onSubmitCapture={(e) => { e.preventDefault(); e.stopPropagation(); }}
    >
      <style dangerouslySetInnerHTML={{ __html: css }} />
      <SiteHeader enc={enc} config={config} base={base} />
      <main id="asosiy"><HomeView enc={enc} config={config} data={data} base={base} editing /></main>
      <SiteFooter enc={enc} config={config} base={base} />
      <RevealRuntime replay={replay} />
    </div>
  );
}
