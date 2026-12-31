"use server";

import { headers } from "next/headers";
import { networkHash } from "@/lib/analytics/network-hash";
import { SITE_URL } from "@/lib/constants";
import { applyErrorText, fieldErrors, readApplication, siteApplicationSchema, type ApplyState } from "@/lib/encyclopedia/apply";
import { resolveHost } from "@/lib/encyclopedia/host-resolver";
import { isMainHost, normalizeHost, parseTenantParam } from "@/lib/encyclopedia/hosts";
import { takeSlot } from "@/lib/encyclopedia/rate-limit";
import { getEncyclopedia } from "@/lib/encyclopedia/site-data";
import { createAdminClient } from "@/lib/supabase/admin";

/**
 * Akkauntsiz ariza. Tashkilot MANZILDAN aniqlanadi: uning o'z domenida
 * formadagi slug e'tiborga olinmaydi. Faollik, modul, rozilik va takroriy
 * telefon raqamini baza yana bir bor tekshiradi.
 */
export async function submitApplication(param: string, _previous: ApplyState, form: FormData): Promise<ApplyState> {
  const values = readApplication(form);
  const fail = (message: string, errors?: Record<string, string>): ApplyState => ({ status: "error", message, errors, values });
  const requestHeaders = await headers();
  const host = normalizeHost(requestHeaders.get("host"));
  const slug = isMainHost(host, new URL(SITE_URL).hostname) ? parseTenantParam(param)?.slug : host ? (await resolveHost(host))?.slug : undefined;
  const enc = slug ? await getEncyclopedia(slug) : null;
  if (!enc) return fail("Bu ensiklopediya hozir ariza qabul qilmayapti.");
  // Tuzoq maydon: odam ko'rmaydi, bot to'ldiradi. Botga xato aytilmaydi.
  if (form.get("website")) return { status: "sent" };
  const parsed = siteApplicationSchema.safeParse(values);
  if (!parsed.success) return fail("Belgilangan maydonlarni tekshiring.", fieldErrors(parsed.error));
  if (!takeSlot(`apply:${networkHash(requestHeaders) ?? "?"}`, 6, 10 * 60_000)) return fail("Juda ko‘p urinish. 10 daqiqadan keyin qayta yuboring.");
  const { data, error } = await createAdminClient().rpc("encyclopedia_submit_site_form", { p_encyclopedia: enc.id, p_payload: parsed.data });
  if (error) { console.error("[ensiklopediya] ariza:", error.code, error.message); return fail(applyErrorText(error)); }
  return { status: (data as { duplicate?: boolean } | null)?.duplicate ? "duplicate" : "sent" };
}
