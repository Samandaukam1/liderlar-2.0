import { createServerClient } from "@supabase/ssr";
import { NextResponse, type NextRequest } from "next/server";
import { isBotUserAgent } from "@/lib/analytics/bot-detection";
import { SITE_URL } from "@/lib/constants";
import { HOST_PROBE_PATH, isInternalTenantPath, isMainHost, mainSiteRedirect, normalizeHost, ownHostPath } from "@/lib/encyclopedia/hosts";
import { resolveHost } from "@/lib/encyclopedia/host-resolver";

// Next.js 16 renamed `middleware.ts` to `proxy.ts` (the exported function is
// now named `proxy`, not `middleware`) — see AGENTS.md and
// node_modules/next/dist/docs/01-app/03-api-reference/03-file-conventions/proxy.md.
//
// This refreshes the Supabase auth cookie on every navigation and does an
// *optimistic* redirect for the candidate dashboard. Per Next's own guidance,
// proxy is not a full authorization solution — every server component/action
// under /kabinet re-checks the session itself.
/** `/api/profile-view` bilan bir xil nom. */
const VIEWER_COOKIE = "liderlar_viewer_id";

const plain = (text: string, status: number, headers: Record<string, string> = {}) =>
  new NextResponse(text, { status, headers: { "content-type": "text/plain; charset=utf-8", "cache-control": "no-store", "x-robots-tag": "noindex", ...headers } });

/**
 * TASHKILOT DOMENI. Bu yo'lda sessiya ham, cookie ham YO'Q: kirish va
 * kabinet faqat liderlar.uz da. Domen bazada faol bo'lmasa sahifa ochilmaydi —
 * loyihaga ulab qo'yilgan begona domen Liderlar.uz nusxasini ko'rsatmaydi.
 */
async function tenantResponse(request: NextRequest, host: string | null): Promise<NextResponse> {
  const tenant = host ? await resolveHost(host) : null;
  if (tenant === undefined) return plain("Sayt vaqtincha javob bermayapti. Birozdan keyin qayta urinib ko‘ring.", 503, { "retry-after": "30" });
  if (!tenant) return plain("Bu domenda faol sayt yo‘q.", 404);
  const { pathname, search } = request.nextUrl;
  if (tenant.redirectTo) return NextResponse.redirect(`https://${tenant.redirectTo}${pathname}${search}`, 308);
  const toMain = mainSiteRedirect(pathname, tenant.slug);
  if (toMain) return NextResponse.redirect(new URL(toMain, SITE_URL), 307);
  const url = request.nextUrl.clone();
  url.pathname = ownHostPath(tenant.slug, pathname);
  return NextResponse.rewrite(url);
}

export async function proxy(request: NextRequest) {
  const host = normalizeHost(request.headers.get("host"));
  const path = request.nextUrl.pathname;
  // Admin panel domen shu loyihaga ulanganini va SSL ishlashini shu javobdan biladi.
  if (path === HOST_PROBE_PATH) return NextResponse.json({ app: "liderlar-web", host }, { headers: { "cache-control": "no-store" } });
  if (!isMainHost(host, new URL(SITE_URL).hostname)) return tenantResponse(request, host);
  if (isInternalTenantPath(path)) return plain("Sahifa topilmadi", 404);
  // Tashkilot sahifalari sessiyaga bog'liq emas: Auth va tashrif cookie'si kerak emas.
  if (path.startsWith("/e/") || path.startsWith("/ensiklopediya-korinish/")) return NextResponse.next();

  let response = NextResponse.next({ request });

  const supabase = createServerClient(
    process.env.NEXT_PUBLIC_SUPABASE_URL!,
    process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!,
    {
      cookies: {
        getAll() {
          return request.cookies.getAll();
        },
        setAll(cookiesToSet) {
          cookiesToSet.forEach(({ name, value }) => request.cookies.set(name, value));
          response = NextResponse.next({ request });
          cookiesToSet.forEach(({ name, value, options }) =>
            response.cookies.set(name, value, options)
          );
        },
      },
    }
  );

  /*
   * `getClaims()` — JWT imzosini mahalliy tekshiradi (Auth serverga
   * tarmoq so'rovi yo'q) va kerak bo'lsa sessiyani yangilaydi. Avval
   * `getUser()` har navigatsiyada Auth serverga borardi.
   */
  const { data: claims } = await supabase.auth.getClaims();
  const user = claims?.claims?.sub ? { id: claims.claims.sub } : null;

  const { pathname } = request.nextUrl;
  const isProtected = pathname.startsWith("/kabinet");

  /*
   * TASHRIF BUYURUVCHI COOKIE'SI — SAHIFA OCHILGANDA BERILADI.
   *
   * Avval uni `/api/profile-view` o'zi berardi: cookie'siz kelgan har
   * so'rov yangi ID olardi va "yangi noyob ko'rish" bo'lib sanalardi —
   * skript sikli cheksiz ko'rish berardi. Endi ID faqat haqiqiy sahifa
   * navigatsiyasida beriladi; cookie'siz API so'rovi sanalmaydi.
   */
  const isPageNavigation =
    request.method === "GET" &&
    !pathname.startsWith("/api/") &&
    (request.headers.get("accept") ?? "").includes("text/html");
  // Krauler har safar yangi tashrifchi — unga cookie berish ma'nosiz.
  const isBot = isBotUserAgent(request.headers.get("user-agent"));
  if (isPageNavigation && !isBot && !request.cookies.get(VIEWER_COOKIE)) {
    response.cookies.set(VIEWER_COOKIE, crypto.randomUUID(), {
      maxAge: 60 * 60 * 24 * 365,
      path: "/",
      sameSite: "lax",
      httpOnly: true,
      secure: true,
    });
  }

  if (isProtected && !user) {
    const redirectUrl = new URL("/kirish", request.url);
    redirectUrl.searchParams.set("next", pathname);
    return NextResponse.redirect(redirectUrl);
  }

  return response;
}

export const config = {
  matcher: [
    "/((?!_next/static|_next/image|favicon.ico|.*\\.(?:svg|png|jpg|jpeg|webp|gif|ico|pdf)$).*)",
  ],
};
