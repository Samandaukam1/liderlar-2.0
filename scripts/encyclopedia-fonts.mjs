/*
 * TASHKILOT SAYTLARI SHRIFTLARINI YANGILASH: `node scripts/encyclopedia-fonts.mjs`
 *
 * Shriftlar repoda turadi, chunki 28 oilani har yig'ishda Google'dan olish
 * deployni tashqi xizmatga bog'lab qo'yadi. Hammasi OFL yoki Apache litsenziyali.
 * Natija: src/components/encyclopedia/fonts/*.woff2 va fonts.css.
 */
import { mkdirSync, readdirSync, rmSync, writeFileSync } from "node:fs";
import { createRequire } from "node:module";

const require = createRequire(import.meta.url);
const DATA = require("next/dist/compiled/@next/font/dist/google/font-data.json");
const { calculateSizeAdjustValues } = require("next/dist/server/font-utils");
const OUT = new URL("../src/components/encyclopedia/", import.meta.url);
const SUBSETS = ["latin", "latin-ext", "cyrillic", "cyrillic-ext"];
/** theme.ts dagi FONT_KEYS → Google Fonts nomi. */
const FAMILIES = {
  manrope: "Manrope", inter: "Inter", source_serif: "Source Serif 4", source_sans: "Source Sans 3", pt_serif: "PT Serif", pt_sans: "PT Sans", lora: "Lora", montserrat: "Montserrat",
  raleway: "Raleway", rubik: "Rubik", roboto: "Roboto", roboto_slab: "Roboto Slab", ibm_plex_sans: "IBM Plex Sans", cormorant: "Cormorant", eb_garamond: "EB Garamond", commissioner: "Commissioner",
  golos: "Golos Text", onest: "Onest", unbounded: "Unbounded", oswald: "Oswald", exo2: "Exo 2", jura: "Jura", literata: "Literata", noto_serif_display: "Noto Serif Display", alegreya: "Alegreya",
  alegreya_sans: "Alegreya Sans", geologica: "Geologica", nunito: "Nunito",
};
const UA = "Mozilla/5.0 (Macintosh; Intel Mac OS X 10_15_7) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/130.0.0.0 Safari/537.36";

async function get(url) {
  for (let attempt = 1; ; attempt += 1) {
    try {
      const response = await fetch(url, { headers: { "user-agent": UA }, signal: AbortSignal.timeout(15_000) });
      if (!response.ok) throw new Error(`HTTP ${response.status}`);
      return Buffer.from(await response.arrayBuffer());
    } catch (error) {
      if (attempt === 4) throw new Error(`${url}: ${error.message}`);
      await new Promise((resolve) => setTimeout(resolve, 500 * attempt));
    }
  }
}

async function family(key, name) {
  const axis = DATA[name].axes?.find((item) => item.tag === "wght");
  const weights = axis ? `${axis.min}..${axis.max}` : DATA[name].weights.filter((w) => ["400", "500", "700"].includes(w)).join(";");
  const css = String(await get(`https://fonts.googleapis.com/css2?family=${name.replaceAll(" ", "+")}:wght@${weights}&display=swap`));
  const files = new Map();
  const faces = [];
  for (const [, subset, body] of css.matchAll(/\/\* ([\w-]+) \*\/\s*@font-face \{([^}]+)\}/g)) {
    if (!SUBSETS.includes(subset)) continue;
    const pick = (property) => body.match(new RegExp(`${property}: ([^;]+);`))[1];
    const weight = pick("font-weight");
    const file = `${key}-${subset}${axis ? "" : `-${weight}`}.woff2`;
    files.set(file, body.match(/url\((https:\/\/fonts\.gstatic\.com\/[^)]+\.woff2)\)/)[1]);
    faces.push(`@font-face { font-family: "Enc ${name}"; font-style: normal; font-weight: ${weight}; font-display: swap; src: url("./fonts/${file}") format("woff2"); unicode-range: ${pick("unicode-range")}; }`);
  }
  if (!faces.length) throw new Error(`${name}: e'lon topilmadi`);
  const contents = await Promise.all([...files].map(async ([file, url]) => [file, await get(url)]));
  for (const [file, content] of contents) if (content.subarray(0, 4).toString() !== "wOF2") throw new Error(`${file}: woff2 emas`);
  const f = calculateSizeAdjustValues(name);
  faces.push(`@font-face { font-family: "Enc ${name} Fallback"; src: local("${f.fallbackFont}"); ascent-override: ${f.ascent}%; descent-override: ${f.descent}%; line-gap-override: ${f.lineGap}%; size-adjust: ${f.sizeAdjust}%; }`);
  return { variable: `  --ef-${key}: "Enc ${name}", "Enc ${name} Fallback";`, faces, contents };
}

const results = [];
const queue = Object.entries(FAMILIES);
for (let i = 0; i < queue.length; i += 4) results.push(...(await Promise.all(queue.slice(i, i + 4).map(([key, name]) => family(key, name)))));

mkdirSync(new URL("fonts/", OUT), { recursive: true });
for (const file of readdirSync(new URL("fonts/", OUT))) if (file.endsWith(".woff2")) rmSync(new URL(`fonts/${file}`, OUT));
for (const { contents } of results) for (const [file, content] of contents) writeFileSync(new URL(`fonts/${file}`, OUT), content);
writeFileSync(new URL("fonts.css", OUT), `/* scripts/encyclopedia-fonts.mjs yozadi, qo'lda o'zgartirilmaydi. */\n.enc {\n${results.map((r) => r.variable).join("\n")}\n}\n${results.flatMap((r) => r.faces).join("\n")}\n`);
console.log(`${results.length} oila, ${results.reduce((n, r) => n + r.contents.length, 0)} fayl, ${Math.round(results.reduce((n, r) => n + r.contents.reduce((m, [, c]) => m + c.length, 0), 0) / 1024)} KB`);
