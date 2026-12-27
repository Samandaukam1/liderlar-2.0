"use client";

import { useLayoutEffect, useRef, useState } from "react";
import Image from "next/image";
import { Award, ChevronLeft, ChevronRight, Maximize2, X } from "lucide-react";
import { flushSync } from "react-dom";
import { useReducedMotion } from "framer-motion";
import type { MediaItem } from "@/components/ui/media-gallery";

export function CertificateDeck({ items, onUnavailable }: { items: MediaItem[]; onUnavailable: (url:string)=>void }) {
  const [index, setIndex] = useState(0);
  const viewer = useRef<HTMLDialogElement>(null);
  const reduced = useReducedMotion();
  const [open, setOpen] = useState(false);
  const start = useRef<{ x: number; y: number } | null>(null);
  const dragged = useRef(false);
  const [ratios, setRatios] = useState<Record<string, number>>({});
  const cards = useRef(new Map<string, HTMLImageElement>());
  const count = items.length;
  const current = index % count;
  const item = items[current];

  function move(step: number) {
    setIndex((i) => (i + step + count) % count);
  }

  const shade = useRef<HTMLDivElement>(null);
  const origin = useRef<DOMRect | undefined>(undefined);
  const opening = useRef<Animation | null>(null);

  useLayoutEffect(() => {
    if (!open) return;
    const dialog = viewer.current!;
    const overflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    dialog.showModal();
    const thumb = origin.current;
    const canvas = dialog.querySelector("canvas[role=img]");
    const background = shade.current;
    if (thumb && canvas && background && !window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
      const box = canvas.getBoundingClientRect();
      const dx = thumb.left + thumb.width / 2 - box.left - box.width / 2;
      const dy = thumb.top + thumb.height / 2 - box.top - box.height / 2;
      const options = { duration: 420, easing: "cubic-bezier(.22,.65,.24,1)" };
      opening.current = canvas.animate([
        { transform: `translate(${dx}px,${dy}px) scale(${thumb.width / box.width})` },
        { transform: "translate(0,0) scale(1)" },
      ], options);
      background.animate([{opacity: 0}, {opacity: 1}], options);
    }
    return () => {
      opening.current?.cancel();
      dialog.close();
      document.body.style.overflow = overflow;
    };
  }, [open]);

  const arrow =
    "grid size-11 place-items-center rounded-full border border-white/20 bg-white/10 text-white transition hover:bg-white/25 active:scale-95 focus-visible:outline-2 focus-visible:outline-white";
  const track = useRef<HTMLSpanElement>(null);
  const busy = useRef(false);
  const gesture = useRef<{ x: number; y: number; axis?: "x" | "y" } | null>(
    null,
  );

  function settle(step: number, dismiss = false) {
    const strip = track.current;
    const background = shade.current;
    if (!strip || !background || busy.current) return;
    opening.current?.finish();
    busy.current = true;
    gesture.current = null;
    let target = `translateX(${-step * 100}%)`;
    if (dismiss) {
      const thumb = cards.current.get(item.url)?.getBoundingClientRect();
      const canvas = strip.querySelector("canvas[role=img]");
      if (thumb && canvas?.clientWidth) {
        const box = strip.parentElement!.getBoundingClientRect();
        const x = thumb.left + thumb.width / 2 - box.left - box.width / 2;
        const y = thumb.top + thumb.height / 2 - box.top - box.height / 2;
        target = `translate(${x}px,${y}px) scale(${thumb.width / canvas.clientWidth})`;
      }
    }
    if (dismiss || strip.style.transform.startsWith("translateY")) {
      strip
        .querySelectorAll<HTMLElement>("[data-neighbor]")
        .forEach((el) => (el.style.visibility = "hidden"));
    }
    const options = {
      duration: reduced ? 0 : dismiss ? 420 : step ? 360 : 320,
      easing: dismiss
        ? "cubic-bezier(.32,.12,.22,1)"
        : "cubic-bezier(.24,.55,.24,1)",
      fill: "forwards" as const,
    };
    const slide = strip.animate(
      [{ transform: strip.style.transform || "none" }, { transform: target }],
      options,
    );
    const fade = background.animate(
      [
        { opacity: background.style.opacity || "1" },
        { opacity: dismiss ? 0 : 1 },
      ],
      options,
    );
    slide.onfinish = () => {
      if (strip.isConnected) {
        flushSync(() => {
          if (dismiss) setOpen(false);
          else if (step) move(step);
        });
      }
      strip
        .querySelectorAll<HTMLElement>("[data-neighbor]")
        .forEach((el) => (el.style.visibility = ""));
      slide.cancel();
      fade.cancel();
      strip.style.transform = "";
      background.style.opacity = "";
      busy.current = false;
    };
  }

  const pan = {
    onPointerDown(e: React.PointerEvent<HTMLButtonElement>) {
      if (!e.isPrimary || e.button !== 0 || busy.current) return;
      e.currentTarget.setPointerCapture(e.pointerId);
      gesture.current = { x: e.clientX, y: e.clientY };
    },
    onPointerMove(e: React.PointerEvent<HTMLButtonElement>) {
      const g = gesture.current;
      if (!g || !e.isPrimary) return;
      const x = e.clientX - g.x,
        y = e.clientY - g.y;
      if (!g.axis && Math.max(Math.abs(x), Math.abs(y)) < 6) return;
      g.axis ??= Math.abs(x) > Math.abs(y) ? "x" : "y";
      const progress = Math.min(1, Math.abs(y) / e.currentTarget.clientHeight);
      const vertical = g.axis === "y";
      if (vertical)
        track
          .current!.querySelectorAll<HTMLElement>("[data-neighbor]")
          .forEach((el) => (el.style.visibility = "hidden"));
      track.current!.style.transform = vertical
        ? `translateY(${y}px) scale(${1 - progress * 0.55})`
        : `translateX(${x}px)`;
      shade.current!.style.opacity = String(vertical ? 1 - progress * 0.85 : 1);
    },
    onPointerUp(e: React.PointerEvent<HTMLButtonElement>) {
      const g = gesture.current;
      if (!g || !e.isPrimary) return;
      const dx = e.clientX - g.x,
        dy = e.clientY - g.y;
      if (!g.axis) return settle(1);
      if (g.axis === "y")
        return settle(
          0,
          Math.abs(dy) > Math.min(80, e.currentTarget.clientHeight * 0.13),
        );
      settle(
        Math.abs(dx) > Math.min(65, e.currentTarget.clientWidth * 0.16)
          ? dx < 0
            ? 1
            : -1
          : 0,
      );
    },
    onPointerCancel() {
      if (gesture.current) settle(0);
    },
    onClick(e: React.MouseEvent) {
      if (!e.detail) settle(1);
    },
  };

  const swipe = {
    onPointerDown(event: React.PointerEvent<HTMLButtonElement>) {
      if (!event.isPrimary || event.button !== 0) return;
      event.currentTarget.setPointerCapture(event.pointerId);
      start.current = { x: event.clientX, y: event.clientY };
      dragged.current = false;
    },
    onPointerCancel() {
      start.current = null;
    },
    onPointerUp(event: React.PointerEvent<HTMLButtonElement>) {
      if (!start.current || !event.isPrimary) return;
      const dx = event.clientX - start.current.x;
      const dy = event.clientY - start.current.y;
      start.current = null;
      if (Math.abs(dx) > 30 && Math.abs(dx) > Math.abs(dy)) {
        dragged.current = true;
        move(dx < 0 ? 1 : -1);
      }
    },
    onClick(event: React.MouseEvent) {
      if (!dragged.current || !event.detail) move(1);
      dragged.current = false;
    },
  };

  const control =
    "grid size-9 shrink-0 place-items-center rounded-full border border-brand-soft bg-white text-navy hover:bg-sky-50";
  const navigation = (
    <div className="flex items-center justify-center gap-1.5">
      <button
        type="button"
        className={control}
        aria-label="Oldingi sertifikat"
        onClick={() => move(-1)}
      >
        <ChevronLeft size={17} />
      </button>
      <span
        aria-live="polite"
        className="min-w-9 text-center text-xs font-semibold tabular-nums text-navy"
      >
        {current + 1} / {count}
      </span>
      <button
        type="button"
        className={control}
        aria-label="Keyingi sertifikat"
        onClick={() => move(1)}
      >
        <ChevronRight size={17} />
      </button>
    </div>
  );

  return (
    <>
      <div
        className="grid grid-cols-[minmax(7.5rem,40%)_1fr] items-center overflow-hidden rounded-[22px] border border-brand-soft bg-linear-to-br from-white via-white to-sky-100 px-3 py-6 shadow-sm sm:px-6 sm:py-8"
        onKeyDown={(e) => {
          if (open) return;
          if (e.key === "ArrowLeft") move(-1);
          if (e.key === "ArrowRight") move(1);
        }}
      >
        <div className="flex flex-col items-start gap-3">
          <span className="grid size-10 place-items-center rounded-full bg-sky-50 text-liderlar-blue">
            <Award size={23} />
          </span>
          <h2 className="max-w-[9ch] font-display text-xl font-bold leading-tight text-navy sm:text-3xl">
            Faoliyat va yutuqlar
          </h2>
          {navigation}
        </div>
        <div className="relative isolate">
          <button
            type="button"
            {...swipe}
            aria-label="Sertifikatlarni varaqlash"
            className="relative block aspect-[1.12] w-full touch-pan-y cursor-pointer select-none"
          >
            {items.map((card, i) => {
              const depth = (i - current + count) % count;
              // Keep decoded cards mounted and preload the previous card for reverse swipes.
              if (depth > 2 && depth !== count - 1 && !ratios[card.url])
                return null;
              const layer = Math.min(depth, 2);
              const ratio = ratios[card.url] ?? 720 / 1009;
              const width = Math.min(94, (90 * ratio) / 1.12);
              const wide = ratio > 1;
              const scale = depth === 0 ? 1 : 0.89 - layer * 0.045;
              return (
                <Image
                  key={card.id}
                  ref={(node) => {
                    if (node) cards.current.set(card.url, node);
                    else cards.current.delete(card.url);
                  }}
                  src={card.url}
                  onError={() => onUnavailable(card.url)}
                  alt={depth ? "" : (card.alt ?? "Sertifikat")}
                  unoptimized
                  draggable={false}
                  onLoad={({ currentTarget: img }) => {
                    const ratio = img.naturalWidth / img.naturalHeight;
                    if (Number.isFinite(ratio) && ratio > 0) {
                      setRatios((old) =>
                        old[card.url] === ratio
                          ? old
                          : { ...old, [card.url]: ratio },
                      );
                    }
                  }}
                  width={720}
                  height={1009}
                  className="pointer-events-none absolute top-1/2 left-1/2 h-auto rounded-[5px] bg-white shadow-[0_5px_16px_#11335826] ring-1 ring-navy/10 motion-safe:transition-transform motion-safe:duration-300 motion-safe:ease-out"
                  style={{
                    zIndex: Math.max(0, 3 - depth),
                    width: `${width}%`,
                    transform: `translate(${wide ? -50 : -41 - layer * 12}%, ${-50 - layer * 3}%) rotate(${depth === 0 ? 0 : -layer * 10}deg) scale(${scale})`,
                    opacity: ratios[card.url] && depth <= 2 ? 1 : 0,
                  }}
                />
              );
            })}
          </button>
          <button
            type="button"
            aria-label="Sertifikatni kattalashtirish"
            className={control + " absolute -right-1 -bottom-2 z-10 shadow-sm"}
            onClick={() => {
              origin.current = cards.current.get(item.url)?.getBoundingClientRect();
              setOpen(true);
            }}
          >
            <Maximize2 size={16} />
          </button>
        </div>
      </div>
      <dialog
        ref={viewer}
        aria-label="Sertifikatlar"
        className="fixed inset-0 m-auto h-dvh max-h-none w-screen max-w-none overflow-hidden bg-transparent text-white backdrop:bg-transparent"
        onCancel={(e) => {
          e.preventDefault();
          settle(0, true);
        }}
        onClick={(e) => {
          if (e.target === e.currentTarget) settle(0, true);
        }}
        onKeyDown={(e) => {
          if (e.key === "ArrowLeft") settle(-1);
          if (e.key === "ArrowRight") settle(1);
        }}
      >
        {open && (
          <>
            <div
              ref={shade}
              onClick={() => settle(0, true)}
              className="absolute inset-0 bg-[#03182e]/90 backdrop-blur-md"
            />
            <button
              type="button"
              aria-label="Yopish"
              onClick={() => settle(0, true)}
              className={
                arrow + " absolute right-4 top-3 z-10 sm:right-6 sm:top-5"
              }
            >
              <X size={21} />
            </button>
            <button
              type="button"
              {...pan}
              aria-label="Kattalashtirilgan sertifikatlarni varaqlash"
              className="absolute inset-x-0 inset-y-16 touch-pinch-zoom select-none sm:inset-y-14"
            >
              <span
                ref={track}
                className="pointer-events-none absolute inset-0"
              >
                {[-1, 0, 1].map((offset) => {
                  const card = items[(current + offset + count) % count];
                  return (
                    <span
                      key={card.id + (count === 2 ? offset : "")}
                      className="absolute inset-0 flex items-center justify-center px-3 sm:px-24"
                      data-neighbor={offset !== 0 || undefined}
                      style={{ transform: `translateX(${offset * 100}%)` }}
                      aria-hidden={offset !== 0}
                    >
                      {ratios[card.url] ? (
                        <canvas
                          role={offset === 0 ? "img" : "presentation"}
                          aria-label={card.alt ?? "Sertifikat"}
                          className="pointer-events-none h-auto w-auto max-h-full max-w-full rounded-[4px] shadow-2xl"
                          ref={(canvas) => {
                            const source = cards.current.get(card.url);
                            if (!canvas || !source?.naturalWidth) return;
                            const scale = Math.min(
                              1,
                              2400 /
                                Math.max(
                                  source.naturalWidth,
                                  source.naturalHeight,
                                ),
                            );
                            canvas.width = Math.round(
                              source.naturalWidth * scale,
                            );
                            canvas.height = Math.round(
                              source.naturalHeight * scale,
                            );
                            canvas
                              .getContext("2d")
                              ?.drawImage(
                                source,
                                0,
                                0,
                                canvas.width,
                                canvas.height,
                              );
                          }}
                        />
                      ) : (
                        <span className="size-8 animate-spin rounded-full border-2 border-white/30 border-t-white" />
                      )}
                    </span>
                  );
                })}
              </span>
            </button>
            <div className="pointer-events-none absolute inset-x-0 bottom-4 flex items-center justify-center gap-6 sm:inset-y-0 sm:justify-between sm:px-6">
              <button
                type="button"
                aria-label="Oldingi sertifikat"
                className={arrow + " pointer-events-auto"}
                onClick={() => settle(-1)}
              >
                <ChevronLeft size={24} />
              </button>
              <span
                aria-live="polite"
                className="flex items-center gap-2 text-sm font-semibold tabular-nums sm:absolute sm:bottom-5 sm:left-1/2 sm:-translate-x-1/2"
              >
                {current + 1} <span className="text-white/50">/</span>{" "}
                <span className="text-white/75">{count}</span>
              </span>
              <button
                type="button"
                aria-label="Keyingi sertifikat"
                className={arrow + " pointer-events-auto"}
                onClick={() => settle(1)}
              >
                <ChevronRight size={24} />
              </button>
            </div>
          </>
        )}
      </dialog>
    </>
  );
}
