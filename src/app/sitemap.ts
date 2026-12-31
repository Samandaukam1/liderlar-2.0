import type { MetadataRoute } from "next";
import { createAdminClient } from "@/lib/supabase/admin";
import { getOnlineSlugs } from "@/lib/data/liderlar-online";
import { isFeatureEnabled } from "@/lib/vip/entitlement-service";
import { SITE_URL } from "@/lib/constants";
import { getPublishedLegacyPostsForSitemap } from "@/lib/data/legacy-posts";
import { loadPublicActivitySlugs } from "@/lib/mehr/public-stats";
import { isMehrPublicEnabled } from "@/lib/mehr/flags";
import { getDirectory } from "@/lib/encyclopedia/member-data";

/**
 * Sitemap jonli ma'lumot o'qiydi, shuning uchun u build paytida MUZLAB
 * QOLMASLIGI kerak.
 *
 * Buni production ko'rsatdi: 1991 ta arxiv yozuvi bazaga tushgandan keyin ham
 * /sitemap.xml eski, import oldidan pishirilgan nusxani berdi va unda birorta
 * /nomzodlar/ havolasi yo'q edi. Soatlik revalidate — yangi nomzod yoki
 * arxiv yozuvi qo'shilganda sitemap o'zi yangilanishi uchun yetarli, va har
 * bir so'rovda 2000+ qatorni qayta o'qimaydi.
 */
export const revalidate = 3600;

const STATIC_ROUTES = [
  "",
  "/liderlar",
  "/reyting",
  "/yonalishlar",
  "/podcastlar",
  "/podcastlar/taqvim",
  "/jurnal",
  "/iqtiboslar",
  "/top-100",
  "/ariza",
  "/loyiha-haqida",
  "/ommaviy_ofertasi",
  "/maxfiylik-siyosati",
  "/foydalanish-shartlari",
  "/qidiruv",
  "/kirish",
  "/royxatdan-otish",
  "/ai",
  /*
   * MEHR 365+ ommaviy sahifalari.
   *
   * `/mehr365/sertifikat/...` va `/akkaunt/faollashtirish/...`
   * ATAYLAB YO'Q: birinchisi shaxsga oid, ikkinchisi esa bir
   * martalik kalit saqlaydi. Ularni sitemapga qo'shish
   * tokenlarni qidiruv tizimlariga berish bilan barobar.
   */
  "/mehr365",
  "/mehr365/ezgulik-ishlari",
  "/mehr365/volontyorlar",
  "/mehr365/reyting",
  "/mehr365/haqida",
];

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  /*
   * Bayroq o'chiq bo'lsa, MEHR sahifalari statik ro'yxatdan
   * ham chiqariladi: ular hozircha "yopiq" holatni
   * ko'rsatadi va uni indekslash foydasiz.
   */
  const mehrOpen = await isMehrPublicEnabled();
  const routes = mehrOpen
    ? STATIC_ROUTES
    : STATIC_ROUTES.filter((path) => !path.startsWith("/mehr365"));

  const staticEntries: MetadataRoute.Sitemap = routes.map((path) => ({
    url: `${SITE_URL}${path}`,
    lastModified: new Date(),
    changeFrequency: path === "" ? "daily" : "weekly",
    priority: path === "" ? 1 : 0.7,
  }));

  try {
    const admin = createAdminClient();

    const [candidates, journals, podcasts, articles, legacyPosts, mehrActivities, onlineArticles, encyclopedias] =
      await Promise.all([
      admin.from("candidates").select("slug, updated_at").eq("status", "published").limit(5000),
      admin.from("journals").select("issue_number").eq("status", "published").limit(1000),
      admin
        .from("podcasts")
        .select("id")
        .in("status", ["announced", "live", "recorded", "published"])
        .limit(1000),
      admin.from("articles").select("slug, updated_at").eq("status", "published").limit(5000),
      // Liderlar 1.0 arxivi — 2.0 bilan YONMA-YON, uning o'rniga emas.
      getPublishedLegacyPostsForSitemap(),
      mehrOpen ? loadPublicActivitySlugs() : Promise.resolve([]),
      /*
       * LIDERLAR ONLINE — FLAG OSTIDA.
       *
       * Bo'lim o'chiq bo'lsa, sahifalar 404 qaytaradi. Ularni
       * sitemap'ga qo'shish qidiruv tizimini mavjud bo'lmagan
       * manzillarga yuborardi.
       */
      (await isFeatureEnabled("liderlar_online.enabled").catch(() => false))
        ? getOnlineSlugs()
        : Promise.resolve([]),
      // Yiqilsa ham qolgan sitemap to'liq chiqadi.
      getDirectory("", 1, 60).then((d) => d.rows).catch(() => []),
    ]);

    const dynamicEntries: MetadataRoute.Sitemap = [
      // O'z domeni bor tashkilotning kanonik manzili — o'sha domen, u yerda sitemap'i ham o'ziniki.
      ...encyclopedias.filter((e) => !e.host).map((e) => ({
        url: `${SITE_URL}/e/${e.slug}`,
        changeFrequency: "weekly" as const,
        priority: 0.6,
      })),
      ...onlineArticles.map((a) => ({
        url: `${SITE_URL}/liderlar-online/${a.slug}`,
        lastModified: new Date(a.publishedAt),
        changeFrequency: "monthly" as const,
        priority: 0.7,
      })),
      ...mehrActivities.map((a) => ({
        url: `${SITE_URL}/mehr365/ezgulik-ishlari/${a.slug}`,
        lastModified: new Date(a.updatedAt),
        changeFrequency: "monthly" as const,
        priority: 0.6,
      })),
      ...(candidates.data ?? []).map((c) => ({
        url: `${SITE_URL}/liderlar/${c.slug}`,
        lastModified: c.updated_at ? new Date(c.updated_at) : new Date(),
        changeFrequency: "weekly" as const,
        priority: 0.8,
      })),
      ...(journals.data ?? []).map((j) => ({
        url: `${SITE_URL}/jurnal/issue-${j.issue_number}`,
        changeFrequency: "monthly" as const,
        priority: 0.6,
      })),
      ...(podcasts.data ?? []).map((p) => ({
        url: `${SITE_URL}/podcastlar/${p.id}`,
        changeFrequency: "monthly" as const,
        priority: 0.6,
      })),
      ...(articles.data ?? []).map((a) => ({
        url: `${SITE_URL}/maqola/${a.slug}`,
        lastModified: a.updated_at ? new Date(a.updated_at) : new Date(),
        changeFrequency: "monthly" as const,
        priority: 0.6,
      })),
      // Eski manzillar o'z holicha indekslanadi: ular /liderlar ga
      // yo'naltirilmaydi, shuning uchun sitemapda ham o'zlari turadi.
      ...legacyPosts.map((post) => ({
        url: `${SITE_URL}${post.legacy_path}`,
        // Manbadagi HAQIQIY sana. Yo'q bo'lsa lastModified umuman
        // yozilmaydi — import sanasini qo'yish tarixni buzish bo'lardi.
        ...(post.legacy_created_at
          ? { lastModified: new Date(post.legacy_created_at) }
          : {}),
        changeFrequency: "yearly" as const,
        priority: 0.5,
      })),
    ];

    return [...staticEntries, ...dynamicEntries];
  } catch (err) {
    console.error("sitemap: falling back to static routes only —", err);
    return staticEntries;
  }
}
