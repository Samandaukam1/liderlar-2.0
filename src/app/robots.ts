import type { MetadataRoute } from "next";
import { SITE_URL } from "@/lib/constants";

export default function robots(): MetadataRoute.Robots {
  return {
    rules: [
      {
        userAgent: "*",
        allow: "/",
        disallow: ["/kabinet", "/api", "/yangilash", "/azolik", "/ensiklopediya-korinish"],
      },
    ],
    sitemap: `${SITE_URL}/sitemap.xml`,
  };
}
