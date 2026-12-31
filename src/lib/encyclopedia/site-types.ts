import type { ModuleStates, ThemeConfig } from "./theme.ts";

/** Ommaviy sayt ma'lumoti: `encyclopedia_public_*` funksiyalari qaytaradigan shakl. */

export interface Encyclopedia {
  id: string;
  slug: string;
  name: string;
  shortName: string | null;
  typeName: string;
  countryCode: string | null;
  region: string | null;
  description: string | null;
  websiteUrl: string | null;
  email: string | null;
  phone: string | null;
  address: string | null;
  socials: Partial<Record<SocialKey, string>>;
  modules: ModuleStates;
  primaryHost: string | null;
  config: ThemeConfig;
}
export interface MemberCard { slug: string; full_name: string; avatar_url: string | null; headline: string | null; position_title: string | null; faculty: string | null; course: string | null; points: number | null; place: number | null }
export interface MemberProfile {
  slug: string; fullName: string; avatarUrl: string | null; shortBio: string | null; highlights: string[] | null; birthYear: string | null; birthPlace: string | null; currentLocation: string | null;
  education: string | null; field: string | null; languages: string[] | null; onLiderlar: boolean; updatedAt: string | null;
  membership: { position: string | null; faculty: string | null; course: string | null; group: string | null; bio: string | null; achievements: string[] | null; joinedAt: string | null; points: number | null };
  sections: { title: string; content: string }[]; links: { title: string; url: string }[]; certificates: { code: string; title: string; issuedOn: string }[];
}
export interface ArticleCard { slug: string; title: string; excerpt: string | null; cover_url: string | null; author_name: string | null; published_at: string }
export interface ArticleFull { slug: string; title: string; excerpt: string | null; content: string; coverUrl: string | null; authorName: string | null; publishedAt: string }
export interface EventCard { id: string; title: string; description: string | null; location: string | null; starts_at: string; ends_at: string | null; cover_url: string | null; registration_url: string | null; status: string }
export interface CertificateView { code: string; title: string; description: string | null; issuedOn: string; status: string; holder: string | null; holderSlug: string | null }
export interface SiteStats { members: number; faculties: number; articles: number | null; events: number | null }
export interface HomeData { stats: SiteStats | null; leaders: MemberCard[]; ranking: MemberCard[]; articles: ArticleCard[]; events: EventCard[] }
export interface Page<T> { rows: T[]; total: number }

export const SOCIAL_KEYS = ["telegram", "instagram", "youtube", "facebook", "linkedin", "x", "tiktok"] as const;
export type SocialKey = (typeof SOCIAL_KEYS)[number];
export const SOCIAL_LABELS: Record<SocialKey, string> = { telegram: "Telegram", instagram: "Instagram", youtube: "YouTube", facebook: "Facebook", linkedin: "LinkedIn", x: "X", tiktok: "TikTok" };

const MONTHS = ["yanvar", "fevral", "mart", "aprel", "may", "iyun", "iyul", "avgust", "sentabr", "oktabr", "noyabr", "dekabr"];
const parts = (value: string) => {
  // Toshkent vaqti (UTC+5, yozgi vaqt yo'q): server UTC da ishlaydi.
  const date = new Date(/^\d{4}-\d{2}-\d{2}$/.test(value) ? `${value}T00:00:00+05:00` : value);
  return Number.isNaN(date.getTime()) ? null : new Date(date.getTime() + 5 * 3600_000);
};
export function formatDate(value: string | null | undefined): string {
  const d = value ? parts(value) : null;
  return d ? `${d.getUTCFullYear()}-yil ${d.getUTCDate()}-${MONTHS[d.getUTCMonth()]}` : "";
}
export function formatTime(value: string): string {
  const d = parts(value);
  return d ? `${String(d.getUTCHours()).padStart(2, "0")}:${String(d.getUTCMinutes()).padStart(2, "0")}` : "";
}
export function dayAndMonth(value: string): { day: string; month: string } {
  const d = parts(value);
  return d ? { day: String(d.getUTCDate()), month: MONTHS[d.getUTCMonth()] } : { day: "", month: "" };
}
export const formatNumber = (value: number) => String(value).replace(/\B(?=(\d{3})+$)/g, " ");

export function initials(name: string): string {
  return name.replace(/[^\p{L}\p{N}\s]/gu, "").split(/\s+/).filter(Boolean).slice(0, 2).map((w) => w[0]).join("").toUpperCase() || "E";
}
/** "Fakultet, 3-kurs" kabi bitta qator. U+2060 — "3-" va "kurs" ikki qatorga ajralmasin. */
export const affiliation = (m: { position_title?: string | null; faculty?: string | null; course?: string | null }) => [m.position_title, m.faculty, m.course].filter(Boolean).join(", ").replace(/(\d)-(?=\p{L})/gu, "$1-\u2060");
