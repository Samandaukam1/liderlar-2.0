import { NextResponse } from "next/server";
import { revalidateTag } from "next/cache";
import { apiKeyMatches } from "@/lib/data/profile-cache-keys";
import { SLUG } from "@/lib/encyclopedia/hosts";
import { encyclopediaTag } from "@/lib/encyclopedia/site-data";

export const dynamic = "force-dynamic";
const NO_STORE = { "Cache-Control": "no-store" };
const UUID = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;

/**
 * POST /api/revalidate/encyclopedia — admin panel bitta tashkilot saytini
 * yangilaydi. `/api/revalidate/profile` bilan bir xil kalit va qoida: kalit
 * sozlanmagan bo'lsa yopiq, javobda ma'lumot yo'q. Faqat shu tashkilot teglari
 * eskiradi, boshqalarning keshi joyida qoladi.
 */
export async function POST(request: Request) {
  const expected = process.env.LIDERLAR_PUBLIC_CONTENT_API_KEY?.trim() ?? "";
  if (!expected) return NextResponse.json({ ok: false, error: "Sozlanmagan" }, { status: 503, headers: NO_STORE });
  if (!apiKeyMatches(expected, request.headers.get("x-liderlar-api-key"))) return NextResponse.json({ ok: false, error: "Ruxsat yo‘q" }, { status: 401, headers: NO_STORE });
  const body = (await request.json().catch(() => null)) as { id?: unknown; slug?: unknown } | null;
  if (typeof body?.id !== "string" || !UUID.test(body.id) || typeof body.slug !== "string" || !SLUG.test(body.slug)) {
    return NextResponse.json({ ok: false, error: "id va slug kerak" }, { status: 400, headers: NO_STORE });
  }
  for (const key of [body.id.toLowerCase(), body.slug]) revalidateTag(encyclopediaTag(key), { expire: 0 });
  return NextResponse.json({ ok: true }, { headers: NO_STORE });
}
