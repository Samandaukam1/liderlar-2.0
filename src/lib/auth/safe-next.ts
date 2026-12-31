/**
 * Kirishdan keyingi manzil — FAQAT shu saytning ichki yo'li.
 *
 * `?next=https://boshqa-sayt` yoki `//boshqa-sayt` qabul qilinsa, kirish
 * sahifasi fishing havolasiga aylanardi: odam haqiqiy saytda parol
 * yozib, begona sahifaga tushardi. Boshqaruv belgilari ham rad etiladi:
 * brauzer `/\t/sayt` dagi tabni olib tashlab, uni `//sayt` deb o'qiydi.
 */
export function safeNext(value: string | null): string {
  return value && /^\/(?!\/)[^\\\u0000-\u001f\u007f]*$/.test(value) ? value : "/kabinet";
}
