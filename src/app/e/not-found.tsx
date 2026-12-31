/** Tashkilot mavjud emas, hali ochilmagan yoki to'xtatilgan. Qaysi biri ekani aytilmaydi. */
export default function EncyclopediaUnavailable() {
  return (
    <main className="mx-auto flex min-h-dvh max-w-md flex-col items-center justify-center px-5 text-center">
      <h1 className="font-display text-3xl font-bold text-navy">Bu ensiklopediya hozir ochiq emas</h1>
      <p className="mt-3 text-ink-soft">Manzilni tekshiring yoki tashkilot vakiliga murojaat qiling.</p>
    </main>
  );
}
