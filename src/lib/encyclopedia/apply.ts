import { z } from "zod";

/** Ariza maydonlari: tashkilot saytidagi forma ham, kabinetdagi ariza ham shu qoidani ishlatadi. SOF modul. */

const line = (max: number) => z.string().trim().max(max, `Ko‘pi bilan ${max} belgi`).transform((v) => v || null);
const phone = z.string().trim().refine((v) => /^\+?[\d\s()-]+$/.test(v) && v.replace(/\D/g, "").length >= 9 && v.replace(/\D/g, "").length <= 15, "Telefon raqamini to‘liq yozing");

const shared = {
  position_title: line(160), faculty: line(160), course: line(60), study_group: line(60), message: line(2000), contact_telegram: line(64),
  consent: z.literal(true, "Davom etish uchun rozilik bering"),
  is_minor: z.boolean(), guardian_name: line(160), guardian_phone: line(40), guardian_consent: z.boolean(),
};
type Guardian = { is_minor: boolean; guardian_name: string | null; guardian_phone: string | null; guardian_consent: boolean };
const guardian = (v: Guardian, ctx: z.RefinementCtx) => {
  if (!v.is_minor) return;
  const issue = (path: string, message: string) => ctx.addIssue({ code: "custom", path: [path], message });
  if ((v.guardian_name ?? "").length < 5) issue("guardian_name", "Ota-ona yoki vasiyning ism-familiyasini yozing");
  if ((v.guardian_phone ?? "").replace(/\D/g, "").length < 9) issue("guardian_phone", "Ota-ona yoki vasiyning telefon raqamini yozing");
  if (!v.guardian_consent) issue("guardian_consent", "Ota-ona yoki vasiy roziligini belgilang");
};

export const siteApplicationSchema = z.object({ ...shared, full_name: z.string().trim().min(5, "Ism-familiyani to‘liq yozing").max(160), contact_phone: phone }).superRefine(guardian);
export const cabinetApplicationSchema = z.object({ ...shared, contact_phone: z.union([z.literal("").transform(() => null), phone]) }).superRefine(guardian);

const FIELDS = ["full_name", "contact_phone", "position_title", "faculty", "course", "study_group", "message", "contact_telegram", "guardian_name", "guardian_phone"];
const CHECKS = ["consent", "is_minor", "guardian_consent"];
export function readApplication(form: FormData): Record<string, string | boolean> {
  return { ...Object.fromEntries(FIELDS.map((key) => { const v = form.get(key); return [key, typeof v === "string" ? v : ""]; })), ...Object.fromEntries(CHECKS.map((key) => [key, form.get(key) === "on"])) };
}

export interface ApplyState { status: "idle" | "error" | "sent" | "duplicate"; message?: string; errors?: Record<string, string>; values?: Record<string, string | boolean> }

export function fieldErrors(error: z.ZodError): Record<string, string> {
  const result: Record<string, string> = {};
  for (const issue of error.issues) result[String(issue.path[0] ?? "")] ??= issue.message;
  return result;
}

/** Bazadagi tekshiruv xabarlari odamga tushunarli; kutilmagan xato esa ichki tafsilotni oshkor qilmaydi. */
export function applyErrorText(error: { code?: string; message: string }): string {
  return ["22023", "23505", "42501", "54000"].includes(error.code ?? "") && !/duplicate key|violates|permission denied/i.test(error.message)
    ? error.message : "Ariza yuborilmadi. Birozdan keyin qayta urinib ko‘ring.";
}

export const consentText = (organization: string) =>
  `Kiritgan ma’lumotlarim va rasmim “${organization}” ensiklopediyasida ko‘rib chiqilishi va tasdiqlangach e’lon qilinishiga roziman. Bu ma’lumotlar Liderlar.uz platformasida saqlanadi; ularni tahrirlash yoki o‘chirishni istalgan vaqtda so‘rashim mumkin.`;
