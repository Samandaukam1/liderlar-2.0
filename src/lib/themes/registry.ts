/**
 * PREMIUM DIZAYN REYESTRI — SOF MODUL.
 *
 * §11: o'n xil sahifa nusxasi EMAS. Barcha dizaynlar BIR XIL
 * normallashgan ma'lumotni oladi; faqat ko'rinish farq qiladi.
 *
 * BU FAYLDA KOMPONENT YO'Q — faqat kalitlar va ularning
 * ma'lumotnomasi. Komponentlar dinamik yuklanadi (`loader.tsx`), ya'ni
 * foydalanuvchi tanlagan bitta dizayn paketga tushadi, o'ntasi emas
 * (§49 "code splitting").
 *
 * Hech narsa import qilinmaydi: testlar `@/` taxallusini yecha olmaydi.
 */

/* ========================================================================= *
 * KALITLAR
 * ========================================================================= */

/**
 * STANDART DIZAYN.
 *
 * Mavjud, ishlab chiqarishda turgan sahifa. Premium emas va obuna
 * talab qilmaydi — har bir nomzod shu bilan boshlanadi.
 *
 * Alohida kalit bo'lishi muhim: "dizayn yo'q" holatini `null` bilan
 * ifodalash koddagi har joyda `?? "classic"` yozishni talab qilardi.
 */
export const DEFAULT_THEME = "classic" as const;

export const THEME_KEYS = [
  "classic",
  "imperial-gold",
  "silver-executive",
  "emerald-legacy",
  "royal-navy",
  "obsidian",
  "ivory-editorial",
  "aurora-glass",
  "zarafshon",
  "monochrome-signature",
  "crimson-prestige",
] as const;

export type ThemeKey = (typeof THEME_KEYS)[number];

export interface ThemeMeta {
  key: ThemeKey;
  label: string;
  /** Kayfiyat — tanlash oynasida ko'rsatiladi (§12). */
  mood: string;
  description: string;
  /** Premium obuna talab qiladimi. */
  premium: boolean;
  /**
   * Dizayn hali qurilganmi.
   *
   * `false` bo'lsa, tanlash oynasida "tez kunda" deb ko'rsatiladi va
   * TANLANMAYDI. Ro'yxatga oldindan kiritish ataylab: §12 galereyasi
   * nimalar kelayotganini ko'rsatadi, lekin tanlanmagan dizaynni
   * "tanlash mumkin" qilib ko'rsatish yolg'on bo'lardi (§71).
   */
  ready: boolean;
  /** Kimga mos — tanlashda yo'l-yo'riq. */
  suitedFor: string;
}

/**
 * Dizaynlar ma'lumotnomasi.
 *
 * `ready: false` — kalit band qilingan, komponent hali yo'q. Shunday
 * dizaynni tanlashga urinish server tomonda rad etiladi.
 */
export const THEMES: Readonly<Record<ThemeKey, ThemeMeta>> = {
  classic: {
    key: "classic",
    label: "Klassik",
    mood: "Liderlar.uz ning asosiy körinişi",
    description:
      "Ensiklopediyaning standart sahifasi. Barça ma'lumotlar tartib bilan, qöşimça bezaksiz.",
    premium: false,
    ready: true,
    suitedFor: "Hamma uçun",
  },
  "imperial-gold": {
    key: "imperial-gold",
    label: "Imperial Gold",
    mood: "Nufuz, yetakçilik, institutsional haşamat",
    description:
      "Iliq çuqur qora, fil suyagi matn va ölçovli şampan tillasi. Fonsiz portret ingiçka tilla ramkadan çiqib turadi, katta editorial serif ism, sokin va silliq animatsiyalar.",
    premium: true,
    ready: true,
    suitedFor: "Rahbarlar, taşkilot asosçilari",
  },
  "silver-executive": {
    key: "silver-executive",
    label: "Silver Executive",
    mood: "Zamonaviy korporativ premium",
    description:
      "Oq va oç kumuş-moviy fon, töq kök tipografiya, qirollik kök urğu. Çapda fonga qöşilib ketgan portret, şişa yuzalar va toza körsatkiçlar paneli.",
    premium: true,
    ready: true,
    suitedFor: "Biznes va boşqaruv",
  },
  "emerald-legacy": {
    key: "emerald-legacy",
    label: "Emerald Legacy",
    mood: "Meros, bilim, intellektual nufuz",
    description:
      "Çuqur zumrad-qora, nurli zumrad şişa va bosiq antiqa guruç. Assimetrik hero, me'moriy ism, suzuvçi ma'lumot modullari, gorizontal vaqt öqi va kinematik media lentasi.",
    premium: true,
    ready: true,
    suitedFor: "Olimlar, ustozlar",
  },
  "royal-navy": {
    key: "royal-navy",
    label: "Royal Navy",
    mood: "Davlat, diplomatiya, institut",
    description:
      "Qora-kök fazo, sekin oquvçi kobalt yoruğlik va suyuq şişa (liquid glass) panellar. Bento hero, portret ustida qölyozma iqtibos va oltin imzo, kengaytirilgan zamonaviy tipografiya.",
    premium: true,
    ready: true,
    suitedFor: "Davlat xizmati, diplomatiya",
  },
  obsidian: {
    key: "obsidian",
    label: "Obsidian",
    mood: "Minimal qoronğu haşamat",
    description:
      "Toza qora, oq tipografiya va ingiçka kumuş çiziqlar. Ortda ulkan ism (ism — oq, familiya — kontur), oldinda katta fonsiz portret; rang faqat ijtimoiy tarmoq belgilarida.",
    premium: true,
    ready: true,
    suitedFor: "Ijodkorlar, me'morlar",
  },
  "ivory-editorial": {
    key: "ivory-editorial",
    label: "Ivory Editorial",
    mood: "Premium jurnal, biografiya",
    description:
      "Suyak rangidagi qoğoz, çuqur kök va qora tipografiya. Jurnal muqovasi: çapda katta Didone ism, markazda portret, ortida içi kök monoxrom suratli ulkan harflar va qiya kesiklar.",
    premium: true,
    ready: true,
    suitedFor: "Jurnalistlar, yozuvçilar, tadqiqotçilar",
  },
  "aurora-glass": {
    key: "aurora-glass",
    label: "Aurora Glass",
    mood: "Kelajak yetakçiligi, texnologiya",
    description:
      "Toza oq-sadaf fon, yumşoq aurora (osmon köki, lavanda, puşti, şaftoli) va suyuq şişa qatlamlar. Markazda portret, atrofida suzuvçi haqiqiy ma'lumot kartalari.",
    premium: true,
    ready: true,
    suitedFor: "Texnologiya, startap",
  },
  zarafshon: {
    key: "zarafshon",
    label: "Zarafşon",
    mood: "Zamonaviy özbek özligi",
    description:
      "Iliq qum, çuqur turkuaz, töq dengiz köki va ölçovli tilla. Milliy geometriya juda nozik qöllanadi.",
    premium: true,
    ready: true,
    suitedFor: "Madaniyat, san'at, milliy loyihalar",
  },
  "monochrome-signature": {
    key: "monochrome-signature",
    label: "Monochrome Signature",
    mood: "Moda, editorial, şaxsiy brend",
    description:
      "Faqat qora, oq va kulrang. Katta portret, ölçamdan katta tipografiya, deyarli bezaksiz.",
    premium: true,
    ready: true,
    suitedFor: "Şaxsiy brend, moda, fotografiya",
  },
  "crimson-prestige": {
    key: "crimson-prestige",
    label: "Crimson Prestige",
    mood: "Dadil yetakçilik, yutuq",
    description:
      "Çuqur burgundiya, qaymoq, qora va bosiq bronza. Assimetrik editorial tuzilma, yutuqqa yönaltirilgan.",
    premium: true,
    ready: true,
    suitedFor: "Sportçilar, tanlov ğoliblari",
  },
};

/* ========================================================================= *
 * YECHISH
 * ========================================================================= */

export function isThemeKey(value: unknown): value is ThemeKey {
  return typeof value === "string" && Object.hasOwn(THEMES, value);
}

/**
 * Saqlangan qiymatni ishlatiladigan dizaynga aylantiradi.
 *
 * XAVFSIZ ZAXIRA (§11 "If a theme is retired later, provide safe
 * fallback"):
 *
 *   - `null`, bo'sh yoki noma'lum kalit  -> standart
 *   - ro'yxatda bor, lekin `ready: false` -> standart
 *
 * Ikkinchisi muhim: kalit koddan olib tashlanmasdan "qurilmagan"
 * holatiga qaytarilsa ham sahifa ishlashda davom etadi. Shu sababli
 * bu funksiya HECH QACHON xato tashlamaydi — ommaviy sahifa dizayn
 * kaliti sababli ochilmay qolmasligi kerak.
 */
export function resolveTheme(stored: unknown): ThemeKey {
  if (!isThemeKey(stored)) return DEFAULT_THEME;
  return THEMES[stored].ready ? stored : DEFAULT_THEME;
}

/**
 * Tanlash uchun ruxsat etilgan kalitlar.
 *
 * `ready: false` bo'lganlari KIRMAYDI: ularni tanlashga ruxsat berish
 * profilni standart dizaynga qaytarib, foydalanuvchini "nega
 * o'zgarmadi" degan savol oldida qoldirardi.
 */
export function selectableThemes(): ThemeMeta[] {
  return THEME_KEYS.map((key) => THEMES[key]).filter((theme) => theme.ready);
}

/** Galereyada ko'rsatiladigan hamma dizayn — qurilmaganlari ham. */
export function galleryThemes(): ThemeMeta[] {
  return THEME_KEYS.map((key) => THEMES[key]);
}

export type ThemeChoiceProblem = "unknown" | "not_ready" | "needs_premium";

export const THEME_PROBLEM_TEXT: Record<ThemeChoiceProblem, string> = {
  unknown: "Bunday dizayn yöq.",
  not_ready: "Bu dizayn hali tayyor emas.",
  needs_premium: "Bu dizayn Liderlar VIP obunasi bilan oçiladi.",
};

/**
 * Tanlov o'rinlimi.
 *
 * `hasPremium` SERVERDA aniqlanadi va parametr sifatida beriladi:
 * bu modul sof bo'lishi kerak va obunani o'zi tekshira olmaydi.
 */
export function checkThemeChoice(
  key: unknown,
  hasPremium: boolean,
): { ok: true; key: ThemeKey } | { ok: false; problem: ThemeChoiceProblem } {
  if (!isThemeKey(key)) return { ok: false, problem: "unknown" };

  const theme = THEMES[key];
  if (!theme.ready) return { ok: false, problem: "not_ready" };

  /*
   * STANDART DIZAYN HAR DOIM MUMKIN.
   *
   * Obuna tugaganda odam standartga qaytishi kerak — aks holda u
   * tanlagan dizaynida qotib qolardi yoki hech narsa tanlay olmasdi.
   */
  if (theme.premium && !hasPremium) {
    return { ok: false, problem: "needs_premium" };
  }

  return { ok: true, key };
}

/* ========================================================================= *
 * OBUNA TUGAGANDA
 * ========================================================================= */

/**
 * Obuna tugasa, nashr qilingan dizayn nima bo'ladi.
 *
 * §35 buni ANIQ belgilashni talab qiladi va mazmunni yo'q qilishni
 * taqiqlaydi.
 *
 * QAROR: dizayn SAQLANADI, standartga qaytarilmaydi.
 *
 * Sabab: dizayn — mazmun ko'rinishi va uni to'satdan o'zgartirish
 * profilga tashqaridan kelgan odam uchun sahifani tanimas holga
 * keltirardi. Tanlov esa yopiladi — yangi dizayn tanlash uchun obuna
 * kerak. Ya'ni bor narsa olinmaydi, yangisi berilmaydi.
 */
export function themeAfterExpiry(publishedTheme: unknown): ThemeKey {
  return resolveTheme(publishedTheme);
}
