/** `PageProps<>` o'rniga: toza klonda `next typegen` siz ham `tsc` o'tsin. */
export interface SitePage { params: Promise<{ slug: string }> }
export interface SiteSearchPage extends SitePage { searchParams: Promise<Record<string, string | string[] | undefined>> }
export interface MemberPage { params: Promise<{ slug: string; member: string }> }
export interface ArticlePage { params: Promise<{ slug: string; article: string }> }

export const one = (value: string | string[] | undefined) => (typeof value === "string" ? value.trim() : "");
export const pageNumber = (value: string | string[] | undefined) => { const n = Number.parseInt(one(value), 10); return Number.isFinite(n) && n > 0 ? Math.min(n, 2000) : 1; };
