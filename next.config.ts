import type { NextConfig } from "next";

const supabaseHostname = (() => {
  try {
    return process.env.NEXT_PUBLIC_SUPABASE_URL
      ? new URL(process.env.NEXT_PUBLIC_SUPABASE_URL).hostname
      : undefined;
  } catch {
    return undefined;
  }
})();

const nextConfig: NextConfig = {
  turbopack: {
    root: process.cwd(),
  },
  /**
   * The public offer lives at /ommaviy_ofertasi.
   *
   * It was published at /oferta first, and that path is in the sitemap, in the
   * footer of every page already crawled, and in whatever links have been sent
   * to candidates. A permanent redirect keeps all of those working and leaves
   * one canonical URL — serving the same contract at two paths would split the
   * page against itself in search results.
   */
  async redirects() {
    return [
      { source: "/oferta", destination: "/ommaviy_ofertasi", permanent: true },
      /**
       * Ariza formasi /ariza da. Admin paneldagi burchak videosi tugmasi
       * (`corner_video_settings.button_url`) esa /ariza_qoldirish ga
       * yo'naltirilgan edi va "sahifa topilmadi" chiqarardi. Redirect shu
       * va tarqalib ketgan boshqa eski havolalarni ham ishlatib turadi;
       * `?ref=` kabi so'rov parametrlari o'zi o'tib ketadi.
       */
      { source: "/ariza_qoldirish", destination: "/ariza", permanent: true },
    ];
  },
  /** Akkaunt bilan ariza topshirish begona sayt ichidagi iframe'da ochilmasin (clickjacking). */
  async headers() {
    const value = "frame-ancestors 'none'";
    return ["/azolik/:path*", "/kabinet/ensiklopediyalar"].map((source) => ({ source, headers: [{ key: "Content-Security-Policy", value }] }));
  },
  /**
   * `/favicon.ico` — STATIK FAYL EMAS.
   *
   * Google va boshqa krauler'lar sahifadagi `<link rel="icon">`
   * teglarini emas, saytning ildizidagi `/favicon.ico` ni so'raydi.
   * Metadata to'g'ri bo'lgani bilan o'sha manzilda Next'ning
   * standart fayli turgani uchun qidiruv natijasida Vercel
   * uchburchagi ko'rinib turardi.
   *
   * `beforeFiles` SHART: oddiy rewrite `public/` dagi fayldan KEYIN
   * ishlaydi va statik fayl baribir yutib ketardi.
   */
  async rewrites() {
    return {
      beforeFiles: [{ source: "/favicon.ico", destination: "/api/favicon" }],
      afterFiles: [],
      fallback: [],
    };
  },
  images: {
    /*
     * KESH MUDDATI 31 KUN — STANDART 4 SOAT O'RNIGA.
     *
     * NEGA: standart 4 soatda Next optimizatorining keshi eskiradi va
     * u ASL rasmni Supabase'dan QAYTA yuklab oladi — har rasm, har
     * o'lcham varianti, har 4 soatda. Ishlab chiqarishda Supabase
     * Cached Egress aynan shundan juda yuqori chiqqan.
     *
     * UZUN TTL BU LOYIHADA XAVFSIZ. Hujjat ogohlantiradi: keshni
     * bekor qilish mexanizmi yo'q, ya'ni rasm almashtirilsa eskisi
     * ko'rinib turishi mumkin. Lekin bu yerda yuklash HAR SAFAR
     * YANGI MANZIL yasaydi (`buildObjectPath` — oy papkasi + uuid va
     * `upsert: false`), demak almashtirilgan rasmning URL'i ham
     * o'zgaradi va kesh o'z-o'zidan chetlab o'tiladi.
     *
     * Ya'ni bu sozlama yuklash qoidasiga TAYANADI: agar kelajakda
     * biror joy rasmni bir xil manzil ustiga yozsa, o'sha rasm bir
     * oygacha yangilanmay qoladi.
     */
    minimumCacheTTL: 2678400,

    /*
     * AVIF QO'SHILMAYDI — ataylab.
     *
     * U WebP'dan ~20% kichik, lekin kodlash ~50% uzoq va Next har
     * formatni ALOHIDA keshlaydi, ya'ni disk talabi ikki baravar
     * bo'ladi. Bu loyihada muammo tezlik emas, EGRESS edi — AVIF
     * esa uni kamaytirmaydi.
     */
    remotePatterns: [
      ...(supabaseHostname
        ? [
            {
              protocol: "https" as const,
              hostname: supabaseHostname,
              pathname: "/storage/v1/object/public/**",
            },
          ]
        : []),
      {
        protocol: "https" as const,
        hostname: "*.supabase.co",
        pathname: "/storage/v1/object/public/**",
      },
      /**
       * Liderlar 1.0 Tilda'da qurilgan va uning maqola rasmlari hamon o'sha
       * CDN'da turibdi. Rasmlarni Supabase'ga ko'chirmasdan legacy sahifani
       * ko'rsatish uchun host shu yerda ochiladi — busiz `next/image` har bir
       * arxiv maqolasida xato beradi.
       */
      {
        protocol: "https" as const,
        hostname: "static.tildacdn.com",
      },
    ],
  },
};

export default nextConfig;
