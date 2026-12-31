import "server-only";
import { createHash } from "node:crypto";
import { cache } from "react";
import { unstable_cache } from "next/cache";
import { notFound } from "next/navigation";
import { SITE_URL } from "@/lib/constants";
import { PUBLIC_LIST_REVALIDATE_SECONDS } from "@/lib/data/public-cache";
import { createAdminClient } from "@/lib/supabase/admin";
import { createPublicClient } from "@/lib/supabase/public";
import { parseTenantParam, SLUG, tenantHref, type TenantParam } from "./hosts";
import { moduleEnabled, normalizeTheme, type ModuleKey } from "./theme";
import type { ArticleCard, ArticleFull, CertificateView, Encyclopedia, EventCard, HomeData, MemberCard, MemberProfile, Page, SiteStats } from "./site-types";

/**
 * TASHKILOT SAYTI MA'LUMOTI.
 *
 * Hammasi `encyclopedia_public_*` funksiyalaridan, anon rol bilan: tenant
 * faolligi, modul va nashr holatini BAZA tekshiradi, bu qatlam emas. Har
 * kesh yozuvi tashkilot ID si va o'z tegi bilan ajratilgan, shuning uchun bir
 * tashkilot ma'lumoti boshqasining keshidan chiqmaydi.
 */
export const encyclopediaTag = (idOrSlug: string) => `encyclopedia:${idOrSlug}`;

type Db = ReturnType<typeof createPublicClient>;

async function call<T>(db: Db, name: string, args: Record<string, unknown>): Promise<T> {
  const { data, error } = await db.rpc(name, args);
  if (error) throw new Error(`${name}: ${error.message}`);
  return data as T;
}
const cached = <T,>(tenant: string, part: string, load: () => Promise<T>, seconds = PUBLIC_LIST_REVALIDATE_SECONDS): Promise<T> =>
  unstable_cache(load, ["encyclopedia", tenant, part], { revalidate: seconds, tags: [encyclopediaTag(tenant)] })();

/** Tashkilot kiritgan havola: faqat http(s). Admin tekshiradi, bu — ikkinchi qulf. */
const webUrl = (value: unknown): string | null => (typeof value === "string" && /^https?:\/\//i.test(value) ? value : null);

type RawConfig = Omit<Encyclopedia, "config"> & { branding: unknown };
function toEncyclopedia(raw: RawConfig | null): Encyclopedia | null {
  if (!raw) return null;
  const { branding, ...rest } = raw;
  const socials = Object.fromEntries(Object.entries(rest.socials ?? {}).filter(([, url]) => webUrl(url)));
  return { ...rest, websiteUrl: webUrl(rest.websiteUrl), socials, modules: rest.modules ?? {}, config: normalizeTheme(branding) };
}

export const getEncyclopedia = cache(async (slug: string): Promise<Encyclopedia | null> =>
  SLUG.test(slug) ? toEncyclopedia(await cached(slug, "config", () => call<RawConfig | null>(createPublicClient(), "encyclopedia_public_config", { p_slug: slug }))) : null);

export interface Site extends TenantParam { enc: Encyclopedia }

/** Har sahifa va layout boshida. Faol bo'lmagan tashkilot — 404. */
export async function loadSite(params: Promise<{ slug: string }>, module?: ModuleKey): Promise<Site> {
  const tenant = parseTenantParam((await params).slug);
  const enc = tenant && (await getEncyclopedia(tenant.slug));
  if (!tenant || !enc || !moduleEnabled(enc.modules, module)) notFound();
  return { ...tenant, enc };
}

/** Qidiruv tizimi uchun yagona manzil: o'z domeni bo'lsa o'sha, bo'lmasa liderlar.uz/e/<slug>. */
export const siteOrigin = (enc: Encyclopedia) => (enc.primaryHost ? `https://${enc.primaryHost}` : `${SITE_URL}/e/${enc.slug}`);
export const canonical = (enc: Encyclopedia, path = "") => `${siteOrigin(enc)}${path}`;
export const siteHref = (site: Site, path = "") => tenantHref(site.base, path);

const page = <T extends { total: number }>(rows: T[] | null): Page<Omit<T, "total">> => ({ rows: (rows ?? []).map((row) => { const { total, ...rest } = row; void total; return rest; }), total: Number(rows?.[0]?.total ?? 0) });

export type MemberSort = "recent" | "name" | "points";
export const PAGE_SIZE = 24;

const loadMembers = async (db: Db, id: string, query: string, sort: MemberSort, limit: number, offset: number) =>
  page(await call<(MemberCard & { total: number })[]>(db, "encyclopedia_public_members", { p_encyclopedia: id, p_query: query || null, p_sort: sort, p_limit: limit, p_offset: offset }));
const loadArticles = async (db: Db, id: string, limit: number, offset: number) => page(await call<(ArticleCard & { total: number })[]>(db, "encyclopedia_public_articles", { p_encyclopedia: id, p_limit: limit, p_offset: offset }));
const loadEvents = async (db: Db, id: string, past: boolean, limit: number, offset: number) => page((await call<(EventCard & { total: number })[]>(db, "encyclopedia_public_events", { p_encyclopedia: id, p_past: past, p_limit: limit, p_offset: offset }))?.map((e) => ({ ...e, registration_url: webUrl(e.registration_url) })) ?? null);

/** Qidiruv natijasi keshlanmaydi: har so'z alohida kalit bo'lib keshni to'ldirardi. */
export const getMembers = (enc: Encyclopedia, query: string, sort: MemberSort, pageNo: number, size = PAGE_SIZE): Promise<Page<MemberCard>> => {
  const load = () => loadMembers(createPublicClient(), enc.id, query, sort, size, (pageNo - 1) * size);
  return query ? load() : cached(enc.id, `members:${sort}:${size}:${pageNo}`, load);
};
export const getMember = (enc: Encyclopedia, slug: string) => cached(enc.id, `member:${slug}`, () => call<MemberProfile | null>(createPublicClient(), "encyclopedia_public_member", { p_encyclopedia: enc.id, p_slug: slug }));
export const getArticles = (enc: Encyclopedia, pageNo: number, size = 12): Promise<Page<ArticleCard>> => cached(enc.id, `articles:${size}:${pageNo}`, () => loadArticles(createPublicClient(), enc.id, size, (pageNo - 1) * size));
export const getArticle = (enc: Encyclopedia, slug: string) => cached(enc.id, `article:${slug}`, () => call<ArticleFull | null>(createPublicClient(), "encyclopedia_public_article", { p_encyclopedia: enc.id, p_slug: slug }));
export const getEvents = (enc: Encyclopedia, past: boolean, pageNo: number, size = 12): Promise<Page<EventCard>> => cached(enc.id, `events:${past}:${size}:${pageNo}`, () => loadEvents(createPublicClient(), enc.id, past, size, (pageNo - 1) * size));
export const getCertificate = (enc: Encyclopedia, code: string) => call<CertificateView | null>(createPublicClient(), "encyclopedia_public_certificate", { p_encyclopedia: enc.id, p_code: code });
export const getSitemapRows = (enc: Encyclopedia) => cached(enc.id, "sitemap", () => call<{ members: { slug: string; at: string | null }[]; articles: { slug: string; at: string | null }[] }>(createPublicClient(), "encyclopedia_public_sitemap", { p_encyclopedia: enc.id }), 3600);

/** Bitta blok yiqilsa, bosh sahifaning qolgani ochiladi. */
async function soft<T>(promise: Promise<T>, fallback: T): Promise<T> {
  try { return await promise; } catch (error) { console.error("[ensiklopediya] blok yuklanmadi:", error instanceof Error ? error.message : String(error)); return fallback; }
}
async function loadHome(db: Db, enc: Encyclopedia): Promise<HomeData> {
  const wants = (key: string, module: ModuleKey) => moduleEnabled(enc.modules, module) && enc.config.blocks.some((b) => b.key === key && b.enabled);
  const empty = { rows: [], total: 0 };
  const [stats, leaders, ranking, articles, events] = await Promise.all([
    wants("stats", "statistics") ? call<SiteStats | null>(db, "encyclopedia_public_stats", { p_encyclopedia: enc.id }) : null,
    wants("leaders", "candidates") ? loadMembers(db, enc.id, "", "recent", 8, 0) : empty,
    wants("ranking", "rankings") ? loadMembers(db, enc.id, "", "points", 7, 0) : empty,
    wants("articles", "articles") ? loadArticles(db, enc.id, 5, 0) : empty,
    wants("events", "events") ? loadEvents(db, enc.id, false, 4, 0) : empty,
  ]);
  return { stats, leaders: leaders.rows, ranking: ranking.rows, articles: articles.rows, events: events.rows };
}
const NO_DATA: HomeData = { stats: null, leaders: [], ranking: [], articles: [], events: [] };
export const getHome = (enc: Encyclopedia) => soft(cached(enc.id, `home:${enc.config.blocks.filter((b) => b.enabled).map((b) => b.key).join(".")}`, () => loadHome(createPublicClient(), enc)), NO_DATA);

/**
 * BREND QORALAMASI — admin paneldagi iframe uchun. Kalit bir martalik emas,
 * lekin 2 soatlik va bazada faqat SHA-256 xeshi turadi. Keshlanmaydi. Hamma
 * blok ma'lumoti olinadi: muharrirda o'chiq blok ham yoqib ko'rilishi mumkin.
 */
export async function loadPreview(token: string): Promise<{ enc: Encyclopedia; data: HomeData } | null> {
  if (!/^[A-Za-z0-9_-]{43}$/.test(token)) return null;
  const db = createAdminClient();
  const { data: row, error } = await db.from("encyclopedia_preview_tokens").select("encyclopedia_id, encyclopedias(slug)").eq("token_hash", createHash("sha256").update(token).digest("hex")).gt("expires_at", new Date().toISOString()).maybeSingle();
  if (error) throw new Error(error.message);
  const slug = (row?.encyclopedias as unknown as { slug: string } | null)?.slug;
  const enc = slug ? toEncyclopedia(await call<RawConfig | null>(db, "encyclopedia_public_config", { p_slug: slug, p_preview: true })) : null;
  if (!enc) return null;
  const everything = { ...enc, config: { ...enc.config, blocks: enc.config.blocks.map((b) => ({ ...b, enabled: true })) } };
  return { enc, data: await soft(loadHome(db, everything), NO_DATA) };
}
