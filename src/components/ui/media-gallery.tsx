"use client";

import * as React from "react";
import { Award, Maximize2 } from "lucide-react";
import Image from "next/image";
import { Modal } from "@/components/ui/modal";

export type MediaItem = {
  id: string;
  url: string;
  alt?: string;
  caption?: string | null;
  date?: string;
  description?: string | null;
};

export function MediaGallery({
  items,
  documents = false,
  featured = false,
  onUnavailable,
}: {
  items: MediaItem[];
  documents?: boolean;
  featured?: boolean;
  onUnavailable?: (url:string) => void;
}) {
  const [active, setActive] = React.useState<MediaItem | null>(null);

  if (items.length === 0) return null;

  const layout = !documents
    ? "grid-cols-2 gap-3 sm:grid-cols-3 md:grid-cols-4"
    : items.length === 1
      ? "mx-auto w-full max-w-[19rem] grid-cols-1"
      : "grid-cols-2 gap-4 sm:gap-5";

  return (
    <>
      {featured ? (
        <button
          type="button"
          onClick={() => setActive(items[0])}
          aria-label={`${items[0].alt || "Sertifikat"} rasmini kattalashtirish`}
          className="group relative grid w-full cursor-zoom-in grid-cols-[1fr_44%] items-center gap-3 overflow-hidden rounded-[22px] border border-brand-soft bg-linear-to-br from-white via-white to-sky-100 px-4 py-5 text-left shadow-sm transition-colors hover:border-liderlar-blue/50 focus-visible:outline-2 focus-visible:outline-liderlar-blue sm:px-7 sm:py-6"
        >
          <span className="flex flex-col items-start gap-3">
            <span className="grid size-10 place-items-center rounded-full bg-sky-50 text-liderlar-blue">
              <Award size={23} aria-hidden />
            </span>
            <span
              aria-hidden
              className="max-w-[9ch] font-display text-2xl font-bold leading-tight text-navy sm:text-3xl"
            >
              Faoliyat va yutuqlar
            </span>
            <Maximize2 size={17} aria-hidden className="mt-2 text-ink-soft group-hover:text-liderlar-blue" />
          </span>
          <Image
            src={items[0].url}
                  onError={onUnavailable ? () => onUnavailable(items[0].url) : undefined}
            alt={items[0].alt ?? "Sertifikat"}
            unoptimized
            width={720}
            height={1009}
            className="h-auto w-full max-w-[11rem] justify-self-center rounded-[4px] shadow-[0_6px_18px_rgba(12,54,83,0.14)] ring-1 ring-navy/10 motion-safe:transition-transform motion-safe:group-hover:scale-[1.025]"
          />
        </button>
      ) : (
        <div className={`grid ${layout}`}>
          {items.map((item) => (
            <button
              key={item.id}
              onClick={() => setActive(item)}
              type="button"
              className={
                documents
                  ? "w-full cursor-zoom-in self-start text-left focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-liderlar-blue"
                  : "group self-start overflow-hidden rounded-lg border border-brand-soft bg-white text-left"
              }
            >
              <span className={documents ? "block" : "relative block aspect-square"}>
                <Image
                  src={item.url}
                  onError={onUnavailable ? () => onUnavailable(item.url) : undefined}
                  unoptimized={item.url.startsWith("/api/public/certificate-image/")}
                  alt={item.alt ?? item.caption ?? "Galereya rasmi"}
                  {...(documents ? { width: 720, height: 1009 } : { fill: true })}
                  sizes={documents ? "304px" : "200px"}
                  className={
                    documents
                      ? "block h-auto w-full rounded-[6px] shadow-[0_4px_16px_rgba(12,54,83,0.12)] ring-1 ring-navy/10 motion-safe:transition-transform motion-safe:hover:-translate-y-1"
                      : "object-cover transition-transform duration-200 group-hover:scale-105"
                  }
                />
              </span>
              {documents && (item.caption || item.date || item.description) && (
                <span className="block border-t border-brand-soft p-3">
                  <span className="block break-words text-sm font-semibold text-navy">{item.caption}</span>
                  {item.date && <span className="mt-1 block text-xs text-ink-soft">{item.date}</span>}
                  {item.description && (
                    <span className="mt-2 line-clamp-2 text-xs text-ink-soft">{item.description}</span>
                  )}
                </span>
              )}
            </button>
          ))}
        </div>
      )}
      <Modal open={!!active} onClose={() => setActive(null)} className="max-w-2xl p-2">
        {active && (
          <div
            className={
              documents ? "relative h-[70dvh] w-full" : "relative aspect-video w-full overflow-hidden rounded-md"
            }
          >
            <Image
              src={active.url}
              unoptimized={active.url.startsWith("/api/public/certificate-image/")}
              alt={active.alt ?? active.caption ?? ""}
              fill
              sizes="(max-width: 768px) 100vw, 900px"
              className="object-contain"
            />
          </div>
        )}
        {active?.caption && <p className="mt-3 px-2 text-sm text-ink-soft">{active.caption}</p>}
        {active?.description && <p className="px-2 text-sm text-ink-soft">{active.description}</p>}
      </Modal>
    </>
  );
}
