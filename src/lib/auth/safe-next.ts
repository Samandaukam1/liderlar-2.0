/**
 * Kirishdan keyingi manzil — FAQAT shu saytning ichki yo'li.
 *
 * `?next=https://boshqa-sayt` yoki `//boshqa-sayt` qabul qilinsa, kirish
 * sahifasi fishing havolasiga aylanardi: odam haqiqiy saytda parol
 * yozib, begona sahifaga tushardi.
 */
export function safeNext(value: string | null): string {
  if (!value || !value.startsWith("/") || value.startsWith("//") || value.startsWith("/\\")) {
    return "/kabinet";
  }
  return value;
}
