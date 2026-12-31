"use client";

import { useEffect } from "react";
import { useSelectedLayoutSegments } from "next/navigation";

/**
 * SCROLL BILAN PAYDO BO'LISH. Bitta kuzatuvchi butun sahifa uchun.
 *
 * Element server HTML'ida KO'RINADIGAN holda keladi. Faqat ekrandan pastdagisi
 * JS yuklangach yashiriladi — JS ishlamasa yoki kechiksa kontent yo'qolmaydi
 * va ko'z oldida miltillamaydi. Harakatni kamaytirish so'ralgan bo'lsa umuman
 * ishlamaydi.
 */
export function RevealRuntime({ replay }: { replay?: string }) {
  const segments = useSelectedLayoutSegments().join("/");
  useEffect(() => {
    const root = document.querySelector<HTMLElement>(".enc");
    if (!root || root.dataset.reveal !== "on" || matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    const observer = new IntersectionObserver((entries) => {
      for (const entry of entries) if (entry.isIntersecting) { entry.target.removeAttribute("data-wait"); observer.unobserve(entry.target); }
    }, { rootMargin: "0px 0px -8% 0px" });
    const items = [...root.querySelectorAll<HTMLElement>(".e-reveal")].filter((el) => el.getBoundingClientRect().top > innerHeight * 0.95);
    for (const el of items) { el.dataset.wait = ""; observer.observe(el); }
    return () => { observer.disconnect(); for (const el of items) el.removeAttribute("data-wait"); };
  }, [segments, replay]);
  return null;
}
