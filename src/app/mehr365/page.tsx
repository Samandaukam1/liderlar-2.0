import type { Metadata } from "next";
import Link from "next/link";
import { ShieldCheck, QrCode, FileCheck2, Award, ArrowRight } from "lucide-react";
import { getMehrFlags } from "@/lib/mehr/flags";
import { loadMehrPublicStats, loadRecentApprovedActivities } from "@/lib/mehr/public-stats";
import { MEHR_COLORS, MEHR_GRADIENT } from "@/lib/mehr/brand";
import { MehrClosed } from "@/components/mehr/mehr-closed";
import { MehrHeroVisual, CountUp } from "@/components/mehr/mehr-hero";
import { ActivityCard } from "@/components/mehr/activity-card";

export const dynamic = "force-dynamic";

export const metadata: Metadata = {
  title: "MEHR 365+ — Har bir ezgulik iz qoldiradi",
  description:
    "MEHR 365+ — Liderlar.uz ijtimoiy taşabbusi. Ezgulik işlari tekşiriladi, " +
    "iştirok tasdiqlanadi, ball va sertifikat beriladi.",
  alternates: { canonical: "/mehr365" },
  openGraph: {
    title: "MEHR 365+ — Har bir ezgulik iz qoldiradi",
    description: "Tasdiqlangan ezgulik işlari, volontyorlar va reyting.",
    url: "/mehr365",
    type: "website",
  },
};

/**
 * MEHR 365+ bosh sahifasi.
 *
 * BARCHA SONLAR BAZADAN. Hech qayerda "namuna" qiymat yo'q.
 * Ma'lumot bo'lmasa, nol ko'rsatiladi — nol ham haqiqat, va
 * uni chiroyli raqamga almashtirish butun tizimning
 * ishonchini yo'q qilardi.
 */
export default async function MehrHomePage() {
  const flags = await getMehrFlags();
  if (!flags.publicEnabled) return <MehrClosed />;

  const [stats, activities] = await Promise.all([
    loadMehrPublicStats(),
    loadRecentApprovedActivities(6),
  ]);

  return (
    <>
      {/* ---------- HERO ---------- */}
      <section className="mx-auto max-w-6xl px-4 pb-16 pt-14 sm:px-6 sm:pt-20">
        <div className="grid items-center gap-10 lg:grid-cols-[1.1fr_1fr]">
          <div>
            <span
              className="inline-block rounded-full px-3 py-1 text-xs font-bold uppercase tracking-wider text-white"
              style={{ background: MEHR_COLORS.green }}
            >
              Liderlar.uz taşabbusi
            </span>

            <h1
              className="mt-5 font-display text-4xl font-bold leading-[1.08] tracking-tight sm:text-5xl lg:text-6xl"
              style={{ color: MEHR_COLORS.ink }}
            >
              Har bir ezgulik —{" "}
              <span
                className="bg-clip-text text-transparent"
                style={{ backgroundImage: MEHR_GRADIENT }}
              >
                iz qoldiradi
              </span>
            </h1>

            <p
              className="mt-5 max-w-lg text-base leading-relaxed sm:text-lg"
              style={{ color: MEHR_COLORS.inkSoft }}
            >
              MEHR 365+ da qilingan iş şunçaki aytilmaydi — u tekşiriladi.
              Iştirok QR orqali tasdiqlanadi, dalillar körib çiqiladi va
              faqat şundan keyin ball, sertifikat va reytingdagi örin beriladi.
            </p>

            <div className="mt-7 flex flex-wrap gap-3">
              <Link
                href="/mehr365/ezgulik-ishlari"
                className="inline-flex items-center gap-2 rounded-full px-5 py-3 text-sm font-bold text-white transition hover:opacity-90"
                style={{ background: MEHR_COLORS.blue }}
              >
                Ezgulik işlarini köriş
                <ArrowRight className="h-4 w-4" aria-hidden />
              </Link>
              <Link
                href="/mehr365/haqida"
                className="inline-flex items-center rounded-full border px-5 py-3 text-sm font-bold transition hover:bg-white"
                style={{ borderColor: MEHR_COLORS.border, color: MEHR_COLORS.ink }}
              >
                MEHR qanday işlaydi?
              </Link>
            </div>
          </div>

          <MehrHeroVisual />
        </div>
      </section>

      {/* ---------- SONLAR ---------- */}
      {stats && (
        <section className="mx-auto max-w-6xl px-4 pb-20 sm:px-6">
          <div
            className="grid gap-px overflow-hidden rounded-2xl border sm:grid-cols-2 lg:grid-cols-4"
            style={{ borderColor: MEHR_COLORS.border, background: MEHR_COLORS.border }}
          >
            <Stat
              label="Volontyorlar"
              value={stats.volunteers}
              hint="tasdiqlangan faoliyati bor"
            />
            <Stat
              label="Ezgulik işlari"
              value={stats.approvedActivities}
              hint="tekşiruvdan ötgan"
            />
            <Stat label="Sertifikatlar" value={stats.certificates} hint="amaldagi" />
            <Stat label="Tasdiqlangan ballar" value={stats.totalPoints} hint="ball daftaridan" />
          </div>

          {/*
            NOL — YASHIRILMAYDI.

            Tizim yangi bo'lsa, sonlar nol bo'lishi tabiiy.
            Ularni chiroyli raqamga almashtirish bir marta
            ishlaydi, keyin esa butun tizimning ishonchini
            yo'q qiladi.
          */}
          {stats.approvedActivities === 0 && (
            <p className="mt-4 text-center text-sm" style={{ color: MEHR_COLORS.inkSoft }}>
              MEHR 365+ endi işga tuşdi. Birinçi tasdiqlangan ezgulik işlari tez orada
              şu yerda paydo böladi.
            </p>
          )}
        </section>
      )}

      {/* ---------- QANDAY ISHLAYDI ---------- */}
      <section className="border-y bg-white py-20" style={{ borderColor: MEHR_COLORS.border }}>
        <div className="mx-auto max-w-6xl px-4 sm:px-6">
          <h2
            className="font-display text-3xl font-bold tracking-tight sm:text-4xl"
            style={{ color: MEHR_COLORS.ink }}
          >
            Ezgulik qanday qayd etiladi?
          </h2>
          <p className="mt-3 max-w-xl text-sm sm:text-base" style={{ color: MEHR_COLORS.inkSoft }}>
            Har bir qadam tekşiriladi. Ball tasdiqdan oldin berilmaydi.
          </p>

          <ol className="mt-10 grid gap-6 sm:grid-cols-2 lg:grid-cols-4">
            <Step
              n={1}
              icon={QrCode}
              title="Iştirok QR bilan qayd etiladi"
              text="Tadbir joyida taşkilotçi QR körsatadi. U qisqa muddatda yangilanadi, şuning uçun uni oldindan tarqatib bölmaydi."
            />
            <Step
              n={2}
              icon={FileCheck2}
              title="Taşkilotçi dalil yuboradi"
              text="Tadbirdan keyin rasmlar, tavsif va natija yuboriladi — bularsiz iş tekşiruvga kirmaydi."
            />
            <Step
              n={3}
              icon={ShieldCheck}
              title="Admin tekşiradi"
              text="Iştirok, dalil va taşkilotçining avvalgi tarixi körib çiqiladi. Rad etiş sababsiz bölmaydi."
            />
            <Step
              n={4}
              icon={Award}
              title="Ball va sertifikat"
              text="Tasdiqdan keyin ball özgarmas daftarga tuşadi, sertifikat beriladi va reyting yangilanadi."
            />
          </ol>
        </div>
      </section>

      {/* ---------- ISHONCH ZANJIRI ---------- */}
      <section className="py-20">
        <div className="mx-auto max-w-6xl px-4 sm:px-6">
          <div
            className="overflow-hidden rounded-3xl p-8 sm:p-12"
            style={{ background: MEHR_COLORS.ink }}
          >
            <h2 className="font-display text-2xl font-bold text-white sm:text-3xl">
              Nega MEHR ballariga işoniş mumkin?
            </h2>
            <p className="mt-3 max-w-2xl text-sm leading-relaxed text-white/70 sm:text-base">
              Ball tugma bosilgani uçun emas, qilingan iş tasdiqlangani uçun beriladi.
              Zanjirning birorta böğini taşlab ketilmaydi.
            </p>

            <div className="mt-8 flex flex-wrap items-center gap-x-3 gap-y-3">
              {[
                "Haqiqiy odam",
                "Haqiqiy tadbir",
                "Tasdiqlangan iştirok",
                "Dalil",
                "Admin tasdiği",
                "Özgarmas ball daftari",
                "Sertifikat",
                "Reyting",
              ].map((item, i, all) => (
                <span key={item} className="flex items-center gap-3">
                  <span className="rounded-full bg-white/10 px-3.5 py-2 text-xs font-semibold text-white sm:text-sm">
                    {item}
                  </span>
                  {i < all.length - 1 && (
                    <ArrowRight className="h-3.5 w-3.5 text-white/30" aria-hidden />
                  )}
                </span>
              ))}
            </div>

            <p className="mt-8 max-w-2xl text-xs leading-relaxed text-white/50">
              Ball daftari özgarmas: yozuvni tahrirlab yoki öçirib bölmaydi.
              Xato bölsa, ustiga körinadigan tuzatuvçi yozuv qöşiladi.
            </p>
          </div>
        </div>
      </section>

      {/* ---------- OXIRGI ISHLAR ---------- */}
      {activities.length > 0 && (
        <section className="pb-24">
          <div className="mx-auto max-w-6xl px-4 sm:px-6">
            <div className="flex flex-wrap items-end justify-between gap-3">
              <h2
                className="font-display text-3xl font-bold tracking-tight"
                style={{ color: MEHR_COLORS.ink }}
              >
                Oxirgi ezgulik işlari
              </h2>
              <Link
                href="/mehr365/ezgulik-ishlari"
                className="text-sm font-bold"
                style={{ color: MEHR_COLORS.blue }}
              >
                Hammasi →
              </Link>
            </div>

            <div className="mt-8 grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
              {activities.map((a) => (
                <ActivityCard key={a.id} activity={a} />
              ))}
            </div>
          </div>
        </section>
      )}
    </>
  );
}

function Stat({ label, value, hint }: { label: string; value: number; hint: string }) {
  return (
    <div className="bg-white p-6">
      <p className="text-xs font-semibold uppercase tracking-wide" style={{ color: MEHR_COLORS.inkSoft }}>
        {label}
      </p>
      <p className="mt-1.5 font-display text-3xl font-bold sm:text-4xl">
        <CountUp value={value} />
      </p>
      <p className="mt-0.5 text-xs" style={{ color: MEHR_COLORS.inkSoft }}>
        {hint}
      </p>
    </div>
  );
}

function Step({
  n,
  icon: Icon,
  title,
  text,
}: {
  n: number;
  icon: typeof QrCode;
  title: string;
  text: string;
}) {
  return (
    <li
      className="rounded-2xl border p-6"
      style={{ borderColor: MEHR_COLORS.border, background: MEHR_COLORS.surfaceSoft }}
    >
      <div className="flex items-center gap-3">
        <span
          className="flex h-9 w-9 items-center justify-center rounded-full text-sm font-bold text-white"
          style={{ background: MEHR_COLORS.blue }}
        >
          {n}
        </span>
        <Icon className="h-5 w-5" style={{ color: MEHR_COLORS.inkSoft }} aria-hidden />
      </div>
      <h3 className="mt-4 font-display text-base font-bold" style={{ color: MEHR_COLORS.ink }}>
        {title}
      </h3>
      <p className="mt-1.5 text-sm leading-relaxed" style={{ color: MEHR_COLORS.inkSoft }}>
        {text}
      </p>
    </li>
  );
}
