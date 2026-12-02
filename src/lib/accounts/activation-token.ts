import { createHash, timingSafeEqual } from "node:crypto";

/**
 * Faollashtirish tokeni — SOF MODUL (web tomoni).
 *
 * IKKI ILOVA O'RTASIDAGI SHARTNOMA.
 *
 * Tokenni ADMIN ilovasi yaratadi, nomzod esa uni SHU ilovada
 * (liderlar.uz) ishlatadi. Ular bir-birining kodini ko'rmaydi —
 * yagona umumiy narsa bazadagi hash:
 *
 *     candidate_activations.token_hash = sha256(token), hex
 *
 * Shuning uchun bu yerda murakkab mantiq YO'Q: qancha kam
 * kelishuv bo'lsa, ikki ilova shuncha kam ajralib ketadi.
 */

export function hashActivationToken(token: string): string {
  return createHash("sha256").update(token).digest("hex");
}

export function tokensMatch(presented: string, storedHash: string): boolean {
  const a = Buffer.from(hashActivationToken(presented));
  const b = Buffer.from(storedHash);
  // Doimiy vaqtda: javob tezligi prefiksni topishga yordam bermasin.
  return a.length === b.length && timingSafeEqual(a, b);
}

export type ActivationFailure =
  | "not_found"
  | "consumed"
  | "revoked"
  | "expired"
  | "already_linked"
  | "user_already_linked"
  | "email_taken"
  | "needs_reconcile"
  | "disabled"
  | "error";

/**
 * Foydalanuvchiga ko'rsatiladigan matn.
 *
 * Har bir holat BOSHQACHA javob beradi: "muddati tugagan" va
 * "allaqachon ishlatilgan" odam uchun butunlay boshqa ma'no —
 * birinchisida yangi havola so'rash kifoya, ikkinchisida esa
 * u allaqachon hisob ochgan bo'lishi mumkin.
 */
export const ACTIVATION_FAILURE_TEXT: Readonly<Record<ActivationFailure, string>> = {
  not_found: "Havola tanilmadi. Administratordan yangi havola sörang.",
  consumed:
    "Bu havola allaqaçon işlatilgan. Agar hisobingiz yaratilgan bölsa, oddiy tarzda kiring.",
  revoked: "Bu havola bekor qilingan. Administratordan yangi havola sörang.",
  expired: "Havolaning muddati tugagan. Administratordan yangi havola sörang.",
  already_linked: "Bu profil allaqaçon boşqa hisobga boğlangan.",
  user_already_linked:
    "Sizning hisobingiz allaqaçon boşqa profilga boğlangan. Administratorga murojaat qiling.",
  email_taken:
    "Bu email allaqaçon röyxatdan ötgan. Avval kiring, keyin havolani qaytadan oçing.",
  needs_reconcile:
    "Hisob yaratildi, lekin profilga boğlanmadi. Administratorga murojaat qiling — ma'lumotlaringiz saqlangan.",
  disabled: "Faollaştiriş hozirça yopiq. Keyinroq urinib köring.",
  error: "Kutilmagan xatolik. Qaytadan urinib köring.",
};
