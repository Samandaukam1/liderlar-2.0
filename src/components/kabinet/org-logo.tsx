import Image from "next/image";
import { initials } from "@/lib/encyclopedia/site-types";

export function OrgLogo({ name, url, size = 48 }: { name: string; url: string | null; size?: number }) {
  return (
    <span className="flex shrink-0 items-center justify-center overflow-hidden rounded-2xl border border-brand-soft bg-white font-display font-bold text-liderlar-blue" style={{ width: size, height: size }}>
      {url ? <Image src={url} alt="" width={size} height={size} className="h-full w-full object-contain p-1" /> : <span aria-hidden>{initials(name)}</span>}
    </span>
  );
}
