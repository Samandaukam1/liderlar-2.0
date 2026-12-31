import {
  Alegreya, Alegreya_Sans, Commissioner, Cormorant, EB_Garamond, Exo_2, Geologica, Golos_Text, IBM_Plex_Sans, Inter, Jura, Literata, Lora, Manrope, Montserrat, Noto_Serif_Display, Nunito, Onest, Oswald,
  PT_Sans, PT_Serif, Raleway, Roboto, Roboto_Slab, Rubik, Source_Sans_3, Source_Serif_4, Unbounded,
} from "next/font/google";

/*
 * TASHKILOT SAYTLARI SHRIFTLARI. `theme.ts` dagi FONT_KEYS bilan bir xil ro'yxat
 * (test solishtiradi). `preload: false`: sahifaga faqat e'lon tushadi, brauzer
 * esa tanlangan juftlikning kerakli alifbosini yuklaydi. Next sozlamani matnidan
 * o'qiydi, shuning uchun har chaqiruv to'liq yoziladi.
 */
const manrope = Manrope({ variable: "--ef-manrope", subsets: ["latin", "latin-ext", "cyrillic", "cyrillic-ext"], preload: false, display: "swap" });
const inter = Inter({ variable: "--ef-inter", subsets: ["latin", "latin-ext", "cyrillic", "cyrillic-ext"], preload: false, display: "swap" });
const sourceSerif = Source_Serif_4({ variable: "--ef-source_serif", subsets: ["latin", "latin-ext", "cyrillic", "cyrillic-ext"], preload: false, display: "swap" });
const sourceSans = Source_Sans_3({ variable: "--ef-source_sans", subsets: ["latin", "latin-ext", "cyrillic", "cyrillic-ext"], preload: false, display: "swap" });
const ptSerif = PT_Serif({ variable: "--ef-pt_serif", weight: ["400", "700"], subsets: ["latin", "latin-ext", "cyrillic", "cyrillic-ext"], preload: false, display: "swap" });
const ptSans = PT_Sans({ variable: "--ef-pt_sans", weight: ["400", "700"], subsets: ["latin", "latin-ext", "cyrillic", "cyrillic-ext"], preload: false, display: "swap" });
const lora = Lora({ variable: "--ef-lora", subsets: ["latin", "latin-ext", "cyrillic", "cyrillic-ext"], preload: false, display: "swap" });
const montserrat = Montserrat({ variable: "--ef-montserrat", subsets: ["latin", "latin-ext", "cyrillic", "cyrillic-ext"], preload: false, display: "swap" });
const raleway = Raleway({ variable: "--ef-raleway", subsets: ["latin", "latin-ext", "cyrillic", "cyrillic-ext"], preload: false, display: "swap" });
const rubik = Rubik({ variable: "--ef-rubik", subsets: ["latin", "latin-ext", "cyrillic", "cyrillic-ext"], preload: false, display: "swap" });
const roboto = Roboto({ variable: "--ef-roboto", subsets: ["latin", "latin-ext", "cyrillic", "cyrillic-ext"], preload: false, display: "swap" });
const robotoSlab = Roboto_Slab({ variable: "--ef-roboto_slab", subsets: ["latin", "latin-ext", "cyrillic", "cyrillic-ext"], preload: false, display: "swap" });
const ibmPlexSans = IBM_Plex_Sans({ variable: "--ef-ibm_plex_sans", subsets: ["latin", "latin-ext", "cyrillic", "cyrillic-ext"], preload: false, display: "swap" });
const cormorant = Cormorant({ variable: "--ef-cormorant", subsets: ["latin", "latin-ext", "cyrillic", "cyrillic-ext"], preload: false, display: "swap" });
const ebGaramond = EB_Garamond({ variable: "--ef-eb_garamond", subsets: ["latin", "latin-ext", "cyrillic", "cyrillic-ext"], preload: false, display: "swap" });
const commissioner = Commissioner({ variable: "--ef-commissioner", subsets: ["latin", "latin-ext", "cyrillic", "cyrillic-ext"], preload: false, display: "swap" });
const golos = Golos_Text({ variable: "--ef-golos", subsets: ["latin", "latin-ext", "cyrillic", "cyrillic-ext"], preload: false, display: "swap" });
const onest = Onest({ variable: "--ef-onest", subsets: ["latin", "latin-ext", "cyrillic", "cyrillic-ext"], preload: false, display: "swap" });
const unbounded = Unbounded({ variable: "--ef-unbounded", subsets: ["latin", "latin-ext", "cyrillic", "cyrillic-ext"], preload: false, display: "swap" });
const oswald = Oswald({ variable: "--ef-oswald", subsets: ["latin", "latin-ext", "cyrillic", "cyrillic-ext"], preload: false, display: "swap" });
const exo2 = Exo_2({ variable: "--ef-exo2", subsets: ["latin", "latin-ext", "cyrillic", "cyrillic-ext"], preload: false, display: "swap" });
const jura = Jura({ variable: "--ef-jura", subsets: ["latin", "latin-ext", "cyrillic", "cyrillic-ext"], preload: false, display: "swap" });
const literata = Literata({ variable: "--ef-literata", subsets: ["latin", "latin-ext", "cyrillic", "cyrillic-ext"], preload: false, display: "swap" });
const notoSerifDisplay = Noto_Serif_Display({ variable: "--ef-noto_serif_display", subsets: ["latin", "latin-ext", "cyrillic", "cyrillic-ext"], preload: false, display: "swap" });
const alegreya = Alegreya({ variable: "--ef-alegreya", subsets: ["latin", "latin-ext", "cyrillic", "cyrillic-ext"], preload: false, display: "swap" });
const alegreyaSans = Alegreya_Sans({ variable: "--ef-alegreya_sans", weight: ["400", "500", "700"], subsets: ["latin", "latin-ext", "cyrillic", "cyrillic-ext"], preload: false, display: "swap" });
const geologica = Geologica({ variable: "--ef-geologica", subsets: ["latin", "latin-ext", "cyrillic", "cyrillic-ext"], preload: false, display: "swap" });
const nunito = Nunito({ variable: "--ef-nunito", subsets: ["latin", "latin-ext", "cyrillic", "cyrillic-ext"], preload: false, display: "swap" });

/** `.enc` elementiga qo'yiladi: hamma `--ef-*` o'zgaruvchilari shu yerda. */
export const ENC_FONT_CLASS = [
  manrope, inter, sourceSerif, sourceSans, ptSerif, ptSans, lora, montserrat, raleway, rubik, roboto, robotoSlab, ibmPlexSans, cormorant, ebGaramond, commissioner, golos, onest, unbounded, oswald, exo2, jura,
  literata, notoSerifDisplay, alegreya, alegreyaSans, geologica, nunito,
].map((font) => font.variable).join(" ");
