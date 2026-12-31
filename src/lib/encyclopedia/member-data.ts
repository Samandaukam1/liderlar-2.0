import "server-only";
import { cache } from "react";
import { createClient } from "@/lib/supabase/server";
import { createAdminClient } from "@/lib/supabase/admin";
import { createPublicClient } from "@/lib/supabase/public";
import { safeAssetUrl } from "./theme";

/** KABINET: a'zoliklar. Bazadagi funksiya faqat `auth.uid()` ga tegishli qatorlarni qaytaradi. */

export interface MyMembership {
  id: string; status: string; is_published: boolean; joined_at: string | null; position_title: string | null; faculty: string | null; course: string | null; study_group: string | null; org_bio: string | null;
  achievements: string[] | null; points: number; rank: number | null; member_slug: string | null;
  encyclopedia: { id: string; slug: string; name: string; short_name: string | null; is_primary: boolean; status: string; logo_url: string | null; host: string | null };
}
export interface MyApplication { id: string; status: string; submitted_at: string | null; review_note: string | null; encyclopedia: { slug: string; name: string } }
export interface MyOverview { memberships: MyMembership[]; applications: MyApplication[] }

export const getMyOverview = cache(async (): Promise<MyOverview> => {
  const { data, error } = await (await createClient()).rpc("encyclopedia_my_overview");
  if (error) throw new Error(error.message);
  const overview = data as MyOverview;
  return { ...overview, memberships: overview.memberships.map((m) => ({ ...m, encyclopedia: { ...m.encyclopedia, logo_url: safeAssetUrl(m.encyclopedia.logo_url) } })) };
});

export interface DirectoryItem { slug: string; name: string; short_name: string | null; type_name: string; region: string | null; logo_url: string | null; host: string | null; accepts_applications: boolean; total: number }
export const DIRECTORY_SIZE = 12;
export async function getDirectory(query: string, page: number, size = DIRECTORY_SIZE): Promise<{ rows: DirectoryItem[]; total: number }> {
  const { data, error } = await createPublicClient().rpc("encyclopedia_directory", { p_query: query || null, p_limit: size, p_offset: (page - 1) * size });
  if (error) throw new Error(error.message);
  const rows = ((data ?? []) as DirectoryItem[]).map((row) => ({ ...row, logo_url: safeAssetUrl(row.logo_url) }));
  return { rows, total: Number(rows[0]?.total ?? 0) };
}

/** Ariza qaysi ism bilan ketishi — bazadagi `encyclopedia_apply` bilan bir xil tartibda. */
export async function getApplicantName(userId: string): Promise<{ name: string | null; hasProfile: boolean }> {
  const db = createAdminClient();
  const [{ data: candidates }, { data: profile }] = await Promise.all([
    db.from("candidates").select("full_name, status").eq("user_id", userId).is("deleted_at", null).order("created_at").limit(10),
    db.from("profiles").select("full_name").eq("id", userId).maybeSingle(),
  ]);
  const candidate = candidates?.find((c) => c.status === "published") ?? candidates?.[0];
  return { name: ((candidate?.full_name ?? profile?.full_name) as string | undefined) ?? null, hasProfile: Boolean(candidate) };
}

export const publicSite = (org: { slug: string; host: string | null }, path = "") => (org.host ? `https://${org.host}${path}` : `/e/${org.slug}${path}`);
