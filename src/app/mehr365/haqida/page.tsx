import type { Metadata } from "next";
import Link from "next/link";
import { MEHR_COLORS } from "@/lib/mehr/brand";
import { getMehrFlags } from "@/lib/mehr/flags";
import { MehrClosed } from "@/components/mehr/mehr-closed";

export const metadata: Metadata = {
  title: "MEHR 365+ haqida",
  description: "MEHR 365+ qanday işlaydi: tekşiruv, ball, sertifikat va mas'uliyat.",
  alternates: { canonical: "/mehr365/haqida" },
};

export const dynamic = "force-dynamic";

/**
 * MEHR haqida.
 *
 * Matn FAQAT amalda mavjud xulqni tasvirlaydi. Rejadagi
 * imkoniyatlar "bor" deb yozilmaydi — odam ularni izlab
 * topmasa, butun sahifaga ishonchi yo'qoladi.
 */
export default async function AboutPage() {
  const flags = await getMehrFlags();
  if (!flags.publicEnabled) return <MehrClosed />;

  return (
    <div className="mx-auto max-w-3xl px-4 py-14 sm:px-6">
      <h1
        className="font-display text-3xl font-bold tracking-tight sm:text-4xl"
        style={{ color: MEHR_COLORS.ink }}
      >
        MEHR 365+ haqida
      </h1>

      <p className="mt-4 text-lg leading-relaxed" style={{ color: MEHR_COLORS.inkSoft }}>
        MEHR 365+ — Liderlar.uz ensiklopediyasining ijtimoiy taşabbusi. Maqsad oddiy:
        qilingan ezgulik işi körinadigan va tekşiriladigan bölsin.
      </p>

      <Block title="Tekşiruv qanday işlaydi">
        <p>
          Tadbir joyida taşkilotçi QR körsatadi. QR qisqa muddatda yangilanadi,
          şuning uçun uni oldindan tarqatib bölmaydi. Iştirokçi uni skanerlaydi va
          röyxatga tuşadi.
        </p>
        <p>
          Tadbirdan keyin taşkilotçi dalillarni — suratlar, tavsif va natijani —
          yuboradi. Dalilsiz iş tekşiruvga umuman kirmaydi.
        </p>
        <p>
          Administrator iştirok, dalil va taşkilotçining avvalgi tarixini körib
          çiqadi. Rad etiş yoki tuzatiş sörovi sababsiz bölmaydi.
        </p>
      </Block>

      <Block title="Ballar">
        <p>
          Ball tasdiqdan <strong>oldin</strong> berilmaydi. Tasdiqlangandan keyin u
          özgarmas daftarga tuşadi: yozuvni tahrirlab yoki öçirib
          bölmaydi. Xato bölsa, ustiga körinadigan tuzatuvçi yozuv
          qöşiladi — tarix yöqolmaydi.
        </p>
        <p>
          Ball miqdori rolga boğliq: iştirokçi, hamtaşkilotçi va taşkilotçi
          uçun turliça. Aniq qiymatlar administrator tomonidan boşqariladi.
        </p>
      </Block>

      <Block title="Sertifikatlar">
        <p>
          Har bir tasdiqlangan iştirok uçun sertifikat beriladi. Sertifikatdagi QR
          ommaviy tekşiriş sahifasiga olib boradi — ya&apos;ni qoğozdagi hujjat
          ham har doim jonli holatga işora qiladi.
        </p>
        <p>
          Bekor qilingan sertifikat yaşirilmaydi: tekşiriş sahifasi uni oçiq
          &laquo;bekor qilingan&raquo; deb körsatadi.
        </p>
      </Block>

      <Block title="Mas'uliyat">
        <p>
          <strong>Taşkilotçi</strong> tadbir haqiqiyligiga javob beradi. Soxta dalil
          rad etişga va faoliyat çeklanişiga olib keladi.
        </p>
        <p>
          <strong>Iştirokçi</strong> öz iştirokini QR orqali özi
          tasdiqlaydi. Röyxat qölda yozilmaydi.
        </p>
      </Block>

      <Block title="Maxfiylik">
        <p>
          Ommaviy sahifada hudud va tadbir joyi nomi körsatiladi, aniq koordinata
          esa <strong>heç qaçon</strong> çiqmaydi — u faqat check-in tekşiruvi uçun
          işlatiladi.
        </p>
        <p>
          Telefon, elektron poçta va içki tekşiruv yozişmalari ommaviy yölga
          umuman çiqmaydi.
        </p>
      </Block>

      <Block title="Liderlar.uz bilan boğliqlik">
        <p>
          MEHR 365+ alohida sayt emas — u Liderlar.uz içidagi bölim. Volontyorning
          sahifasi bosilganda uning mavjud ensiklopediya profili oçiladi; ikkinçi
          biografiya yaratilmaydi.
        </p>
        <Link
          href="/"
          className="mt-3 inline-block font-semibold"
          style={{ color: MEHR_COLORS.blue }}
        >
          Liderlar Ensiklopediyasiga qaytiş →
        </Link>
      </Block>
    </div>
  );
}

function Block({ title, children }: { title: string; children: React.ReactNode }) {
  return (
    <section className="mt-10">
      <h2 className="font-display text-xl font-bold" style={{ color: MEHR_COLORS.ink }}>
        {title}
      </h2>
      <div
        className="mt-3 space-y-3 text-base leading-relaxed"
        style={{ color: MEHR_COLORS.inkSoft }}
      >
        {children}
      </div>
    </section>
  );
}
