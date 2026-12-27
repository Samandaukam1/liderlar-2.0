"use client";

import { createContext, useContext, useState, useEffect } from "react";
import { CandidateToc, type CandidateTocItem } from "./candidate-toc";
import { CertificateDeck } from "./certificate-deck";
import { MediaGallery, type MediaItem } from "@/components/ui/media-gallery";
import { Timeline, type TimelineEntry } from "@/components/ui/timeline";

const Availability = createContext({
  visible: true,
  setVisible: (() => {}) as (visible: boolean) => void,
});

export function AchievementProvider({
  children,
}: {
  children: React.ReactNode;
}) {
  const [visible, setVisible] = useState(true);
  return (
    <Availability.Provider value={{ visible, setVisible }}>
      {children}
    </Availability.Provider>
  );
}

export function ProfileContents({ items }: { items: CandidateTocItem[] }) {
  const { visible } = useContext(Availability);
  return (
    <CandidateToc
      items={
        visible
          ? items
          : items.filter((item) => item.id !== "faoliyat-yutuqlar")
      }
    />
  );
}

export function AchievementSection({
  images: initial,
  entries,
}: {
  images: MediaItem[];
  entries: TimelineEntry[];
}) {
  const { setVisible } = useContext(Availability);
  const [failed, setFailed] = useState<string[]>([]);
  const images = initial.filter((image) => !failed.includes(image.url));
  function fail(url: string) {
    setFailed((prev) => (prev.includes(url) ? prev : [...prev, url]));
  }
  const visible = !!(images.length || entries.length);
  useEffect(() => {
    setVisible(visible);
  }, [setVisible, visible]);
  if (!images.length && !entries.length) return null;

  const certificates = images.filter((image) => !image.caption);
  if (certificates.length > 1) {
    const other = images.filter((image) => image.caption);
    return (
      <section id="faoliyat-yutuqlar" className="scroll-mt-20 space-y-5">
        <CertificateDeck items={certificates} onUnavailable={fail} />
        {other.length > 0 && (
          <MediaGallery items={other} onUnavailable={fail} documents />
        )}
        <Timeline entries={entries} />
      </section>
    );
  }
  const single = images.length === 1 && !images[0].caption && !entries.length;
  return (
    <section id="faoliyat-yutuqlar" className="scroll-mt-20 space-y-5">
      <h2
        id="achievement-title"
        className={
          single ? "sr-only" : "font-display text-xl font-bold text-navy"
        }
      >
        Faoliyat va yutuqlar
      </h2>
      {images.length > 0 && (
        <MediaGallery
          items={images}
          onUnavailable={fail}
          documents
          featured={single}
        />
      )}
      <Timeline entries={entries} />
    </section>
  );
}
