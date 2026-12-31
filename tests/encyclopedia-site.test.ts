import assert from "node:assert/strict";
import { existsSync, readdirSync, readFileSync } from "node:fs";
import { test } from "node:test";
import { cabinetApplicationSchema, applyErrorText, consentText, fieldErrors, readApplication, siteApplicationSchema } from "../src/lib/encyclopedia/apply.ts";
import { isInternalTenantPath, isMainHost, mainSiteRedirect, normalizeHost, ownHostPath, parseTenantParam, tenantHref } from "../src/lib/encyclopedia/hosts.ts";
import { takeSlot } from "../src/lib/encyclopedia/rate-limit.ts";
import { affiliation, dayAndMonth, formatDate, formatTime, initials, SOCIAL_KEYS } from "../src/lib/encyclopedia/site-types.ts";
import { FONT_KEYS, MENU_ITEMS, STYLE_IDS } from "../src/lib/encyclopedia/theme.ts";
import { safeNext } from "../src/lib/auth/safe-next.ts";

const read = (path: string) => readFileSync(path, "utf8");
const SITE = "src/app/e/[slug]";

test("faqat o‘zimizning manzillar Liderlar.uz hisoblanadi", () => {
  for (const host of ["liderlar.uz", "www.liderlar.uz", "liderlar-2-0.vercel.app", "localhost", "127.0.0.1"]) assert.ok(isMainHost(host), host);
  for (const host of ["tdyu.liderlar.uz", "liderlar.uz.evil.com", "evilliderlar.uz", "xvercel.app", "tdyu.uz", null]) assert.ok(!isMainHost(host), String(host));
});

test("Host sarlavhasi tozalanadi, buzug‘i rad etiladi", () => {
  assert.equal(normalizeHost("TDYU.Liderlar.uz:443"), "tdyu.liderlar.uz");
  assert.equal(normalizeHost("liderlar.uz."), "liderlar.uz");
  for (const bad of ["", null, "a b", "x/y", "a@b", "x".repeat(254)]) assert.equal(normalizeHost(bad), null);
});

test("tashkilot yo‘li ikki ko‘rinishda ajratiladi va tashqaridan ichki yo‘l ochilmaydi", () => {
  assert.deepEqual(parseTenantParam("tdyu"), { slug: "tdyu", base: "/e/tdyu", ownHost: false });
  assert.deepEqual(parseTenantParam("~tdyu"), { slug: "tdyu", base: "", ownHost: true });
  assert.deepEqual(parseTenantParam("%7Etdyu"), { slug: "tdyu", base: "", ownHost: true });
  for (const bad of ["~", "a", "../x", "A_B", "x--y", "%E0%A4%A"]) assert.equal(parseTenantParam(bad), null, bad);
  assert.equal(ownHostPath("tdyu", "/"), "/e/~tdyu");
  assert.equal(ownHostPath("tdyu", "/reyting"), "/e/~tdyu/reyting");
  for (const path of ["/e/~tdyu", "/e/%7Etdyu", "/e/%7etdyu/reyting"]) assert.ok(isInternalTenantPath(path));
  assert.ok(!isInternalTenantPath("/e/tdyu"));
  assert.equal(tenantHref(""), "/");
  assert.equal(tenantHref("/e/tdyu", "/reyting"), "/e/tdyu/reyting");
});

test("kabinet va kirish tashkilot domenida ochilmaydi", () => {
  assert.equal(mainSiteRedirect("/kabinet/profil", "tdyu"), "/kabinet/ensiklopediyalar?org=tdyu");
  assert.equal(mainSiteRedirect("/kirish", "tdyu"), "/kabinet/ensiklopediyalar?org=tdyu");
  assert.equal(mainSiteRedirect("/azolik", "tdyu"), "/azolik/tdyu");
  for (const path of ["/", "/reyting", "/kabinetlar"]) assert.equal(mainSiteRedirect(path, "tdyu"), null);
});

const form = (extra: Record<string, string> = {}) => { const f = new FormData(); for (const [k, v] of Object.entries({ full_name: "Karimov Aziz", contact_phone: "+998 90 123 45 67", consent: "on", ...extra })) f.set(k, v); return f; };

test("ariza: rozilik, telefon va voyaga yetmaganlar qoidasi", () => {
  assert.ok(siteApplicationSchema.safeParse(readApplication(form())).success);
  const errors = (extra: Record<string, string>) => { const r = siteApplicationSchema.safeParse(readApplication(form(extra))); return r.success ? {} : fieldErrors(r.error); };
  assert.ok(errors({ consent: "" }).consent);
  assert.ok(errors({ contact_phone: "12" }).contact_phone);
  assert.ok(errors({ contact_phone: "javascript:1234567890" }).contact_phone);
  assert.deepEqual(Object.keys(errors({ is_minor: "on" })).sort(), ["guardian_consent", "guardian_name", "guardian_phone"]);
  assert.deepEqual(errors({ is_minor: "on", guardian_name: "Karimova Lola", guardian_phone: "+998901112233", guardian_consent: "on" }), {});
  assert.ok(cabinetApplicationSchema.safeParse(readApplication(form({ contact_phone: "" }))).success, "akkauntli odam telefonsiz yuboradi");
});

test("baza xatosi odamga tushunarli, ichki tafsilot oshkor bo‘lmaydi", () => {
  assert.equal(applyErrorText({ code: "23505", message: "Siz allaqachon a’zosiz" }), "Siz allaqachon a’zosiz");
  for (const error of [{ code: "23505", message: 'duplicate key value violates unique constraint "x"' }, { code: "42501", message: "permission denied for table x" }, { code: "XX000", message: "ichki" }]) assert.match(applyErrorText(error), /Birozdan keyin/);
});

test("sanalar Toshkent vaqtida", () => {
  assert.equal(formatDate("2026-12-31T20:30:00Z"), "2027-yil 1-yanvar");
  assert.equal(formatTime("2026-12-31T20:30:00Z"), "01:30");
  assert.deepEqual(dayAndMonth("2027-03-08T04:00:00Z"), { day: "8", month: "mart" });
  assert.equal(formatDate("2027-03-08"), "2027-yil 8-mart");
  assert.equal(formatDate(null), "");
  assert.equal(formatDate("xato"), "");
});

test("bosh harflar va tegishlilik qatori", () => {
  assert.equal(initials("Toshkent “davlat” universiteti"), "TD");
  assert.equal(initials("<>&"), "E");
  assert.equal(affiliation({ faculty: "Huquq", course: "2-kurs" }), "Huquq, 2-\u2060kurs");
});

test("kirishdan keyingi manzil saytdan tashqariga chiqmaydi", () => {
  assert.equal(safeNext("/azolik/tdyu"), "/azolik/tdyu");
  for (const bad of ["https://evil.uz", "//evil.uz", "/\\evil.uz", "/\t/evil.uz", "/\n/evil.uz", "/x\\y", null]) assert.equal(safeNext(bad), "/kabinet");
});

test("ketma-ket ariza sekinlashtiriladi", () => {
  for (let i = 0; i < 3; i += 1) assert.ok(takeSlot("t", 3, 1000, 0));
  assert.ok(!takeSlot("t", 3, 1000, 10));
  assert.ok(takeSlot("t", 3, 1000, 1001));
});

test("menyudagi har havolaning sahifasi bor", () => {
  for (const item of Object.values(MENU_ITEMS)) assert.ok(existsSync(`${SITE}${item.path}/page.tsx`), item.path);
});

test("modulga tegishli har sahifa modulni serverda tekshiradi", () => {
  const guarded = { yetakchilar: "candidates", "yetakchilar/[member]": "biographies", reyting: "rankings", maqolalar: "articles", "maqolalar/[article]": "articles", tadbirlar: "events", sertifikatlar: "certificates", ariza: "applications" };
  for (const [dir, module] of Object.entries(guarded)) assert.ok(read(`${SITE}/${dir}/page.tsx`).includes(`loadSite(params, "${module}")`), dir);
});

test("searchParams o‘qiydigan sahifa dinamik, qolgani keshlanadi", () => {
  const pages = (readdirSync(SITE, { recursive: true }) as string[]).filter((f) => f.endsWith("page.tsx"));
  assert.ok(pages.length >= 12);
  for (const file of pages) {
    const source = read(`${SITE}/${file}`);
    assert.equal(source.includes("force-dynamic"), source.includes("searchParams"), `${file}: aks holda ishlab chiqarishda 500 beradi`);
    assert.equal(source.includes("generateStaticParams"), !source.includes("searchParams"), file);
  }
  assert.ok(!/function generateStaticParams/.test(read(`${SITE}/layout.tsx`)));
});

test("tenant.css faqat tashkilot sahifalariga ta’sir qiladi va hamma uslubni qamraydi", () => {
  const css = read("src/components/encyclopedia/tenant.css").replace(/\/\*[\s\S]*?\*\//g, "");
  for (const [, list] of css.matchAll(/(?:^|\})\s*([^@{}]+)\{/g)) {
    for (const selector of list.replace(/\((?:[^()]|\([^()]*\))*\)/g, "()").split(",")) assert.match(selector.trim(), /^((:where\(\) |a)?\.(enc|e-)|:where\(\)|from|to|$)/, selector.trim());
  }
  for (const style of STYLE_IDS) assert.ok(css.includes(`[data-style="${style}"]`), style);
});

test("har shrift repoda turadi, yig‘ish tashqi xizmatga bog‘liq emas", () => {
  const css = read("src/components/encyclopedia/fonts.css");
  assert.deepEqual([...css.matchAll(/--ef-([\w]+):/g)].map((m) => m[1]).sort(), [...FONT_KEYS].sort());
  const urls = [...css.matchAll(/url\("([^"]+)"\)/g)].map((m) => m[1]);
  assert.ok(!/https?:/.test(css));
  assert.deepEqual(urls.map((u) => u.replace("./fonts/", "")).sort(), readdirSync("src/components/encyclopedia/fonts").sort());
  for (const family of css.matchAll(/--ef-\w+: "([^"]+)"/g)) assert.ok(css.includes(`font-family: "${family[1]}"; font-style`), family[1]);
});

test("tashkilot sahifasi HTML va CSS ni faqat ishonchli joydan oladi", () => {
  const files = [...(readdirSync("src/app/e", { recursive: true }) as string[]).map((f) => `src/app/e/${f}`), ...readdirSync("src/components/encyclopedia").map((f) => `src/components/encyclopedia/${f}`)].filter((f) => f.endsWith(".tsx"));
  for (const file of files) {
    for (const [, html] of read(file).matchAll(/dangerouslySetInnerHTML=\{\{ __html: ([^\n]+?) \}\}/g)) assert.match(html, /^(JSON\.stringify\(schema\)\.replace\(\/<\/g|css$|`\$\{themeStyleSheet\(config\)\})/, `${file}: ${html}`);
  }
});

const admin = "../liderlar-admin/src/lib/encyclopedia";
test("admin bilan umumiy qoidalar bir xil", { skip: !existsSync(admin) }, () => {
  const consent = read(`${admin}/consent.ts`).match(/`(Kiritgan[^`]+)`/)?.[1];
  assert.equal(consentText("${organization}"), consent, "rozilik matni ikki repoda bir xil");
  assert.ok(read(`${admin}/config.ts`).includes(`SOCIAL_KEYS = [${SOCIAL_KEYS.map((k) => `"${k}"`).join(", ")}]`));
  assert.ok(read(`${admin}/domain-service.ts`).includes('"/.well-known/liderlar-host"'));
});
