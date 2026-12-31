"use server";

import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { applyErrorText, cabinetApplicationSchema, fieldErrors, readApplication, type ApplyState } from "@/lib/encyclopedia/apply";
import { getEncyclopedia } from "@/lib/encyclopedia/site-data";
import { createClient } from "@/lib/supabase/server";

/** Ariza FOYDALANUVCHI SESSIYASI bilan yuboriladi: kim ekanini baza JWT'dan oladi, formadan emas. */
export async function applyWithAccount(slug: string, _previous: ApplyState, form: FormData): Promise<ApplyState> {
  const values = readApplication(form);
  const parsed = cabinetApplicationSchema.safeParse(values);
  if (!parsed.success) return { status: "error", message: "Belgilangan maydonlarni tekshiring.", errors: fieldErrors(parsed.error), values };
  const enc = await getEncyclopedia(slug);
  if (!enc) return { status: "error", message: "Bu ensiklopediya hozir ariza qabul qilmayapti.", values };
  const { error } = await (await createClient()).rpc("encyclopedia_apply", { p_encyclopedia: enc.id, p_payload: parsed.data });
  if (error) {
    console.error("[ensiklopediya] kabinet arizasi:", error.code, error.message);
    return { status: "error", message: applyErrorText(error), values };
  }
  revalidatePath("/kabinet/ensiklopediyalar");
  redirect("/kabinet/ensiklopediyalar?yuborildi=1");
}

export async function withdrawApplication(applicationId: string): Promise<{ ok: boolean; error?: string }> {
  if (!/^[0-9a-f-]{36}$/i.test(applicationId)) return { ok: false, error: "Ariza topilmadi" };
  const { error } = await (await createClient()).rpc("encyclopedia_withdraw_application", { p_application: applicationId });
  if (error) return { ok: false, error: applyErrorText(error) };
  revalidatePath("/kabinet/ensiklopediyalar");
  return { ok: true };
}
