/**
 * Eski o‘zbek lotin yozuvidagi matnni yangilangan alifboga
 * (`Ö ö`, `Ğ ğ`, `Ş ş`, `Ç ç`, tayyor NFC belgilar) o‘giradi.
 *
 * Bazaga tegmasdan, interfeysdagi ko‘rsatish qatlamida (hudud nomlari,
 * AI vidjeti sozlamalari) qo‘llanadi.
 */
const PROTECTED_TOKENS = new Set([
  "Liderlar.uz",
  "AdabiyotX",
  "Jaxongir",
  "Telegram",
  "Challenge",
  "Monochrome",
  "ChatGPT",
  "OpenAI",
]);

export function toNewUzbekAlphabet(input: string): string {
  if (!input) return input;

  const held: string[] = [];
  const hold = (value: string) => {
    const idx = held.length;
    held.push(value);
    return `\uE000${idx}\uE001`;
  };

  let out = input
    .replace(/https?:\/\/[^\s"'<>)]+/g, hold)
    .replace(/[A-Za-z0-9._%+-]+@[A-Za-z0-9.-]+\.[A-Za-z]{2,}/g, hold)
    // "sʼh" / "s'h" (masalan, Isʼhoq) — s va h ajralgan, ş ga aylanmaydi.
    .replace(/([Ss])['ʻ‘’ʼ`]([Hh])/g, hold)
    .replace(/\b[A-Za-z][A-Za-z0-9.-]*\b/g, (word) =>
      PROTECTED_TOKENS.has(word) ? hold(word) : word
    );

  out = out
    .replace(/O['ʻ‘’ʼ`]/g, "\u00D6")
    .replace(/o['ʻ‘’ʼ`]/g, "\u00F6")
    .replace(/G['ʻ‘’ʼ`]/g, "\u011E")
    .replace(/g['ʻ‘’ʼ`]/g, "\u011F")
    .replace(/SH/g, "\u015E")
    .replace(/Sh/g, "\u015E")
    .replace(/sh/g, "\u015F")
    .replace(/sH/g, "\u015F")
    .replace(/CH/g, "\u00C7")
    .replace(/Ch/g, "\u00C7")
    .replace(/ch/g, "\u00E7")
    .replace(/cH/g, "\u00E7");

  return out.replace(/\uE000(\d+)\uE001/g, (_, idx) => held[Number(idx)]);
}
