"use client";

import * as React from "react";
import { applyWithAccount } from "@/app/azolik/actions";
import { Button } from "@/components/ui/button";
import { Input, Textarea } from "@/components/ui/input";
import { toNewUzbekAlphabet } from "@/lib/uzbek-alphabet";

/** Ism so'ralmaydi: ariza akkauntdagi ism bilan ketadi. */
export function EncyclopediaApplyForm({ slug, organization }: { slug: string; organization: string }) {
  const [state, action, pending] = React.useActionState(applyWithAccount.bind(null, slug), { status: "idle" as const });
  const values: Record<string, string | boolean> = state.values ?? {};
  const [minor, setMinor] = React.useState(false);
  const alert = React.useRef<HTMLParagraphElement>(null);
  React.useEffect(() => { if (state.status === "error") alert.current?.focus(); }, [state]);

  const errorOf = (name: string) => state.errors?.[name] && <p id={`${name}-xato`} className="mt-1 text-xs text-coral">{toNewUzbekAlphabet(state.errors[name])}</p>;
  const field = (name: string, label: string, props: React.InputHTMLAttributes<HTMLInputElement> = {}) => (
    <div>
      <label htmlFor={name} className="mb-1.5 block text-sm font-medium text-navy">{label}</label>
      <Input id={name} name={name} defaultValue={String(values[name] ?? "")} aria-invalid={state.errors?.[name] ? true : undefined} aria-describedby={state.errors?.[name] ? `${name}-xato` : undefined} {...props} />
      {errorOf(name)}
    </div>
  );
  const check = (name: string, label: string, props: React.InputHTMLAttributes<HTMLInputElement> = {}) => (
    <div>
      <label className="flex cursor-pointer items-start gap-3 text-sm text-ink"><input type="checkbox" name={name} defaultChecked={values[name] === true} className="mt-0.5 h-5 w-5 shrink-0 accent-liderlar-blue" {...props} />{label}</label>
      {errorOf(name)}
    </div>
  );

  return (
    <form key={JSON.stringify(state.errors ?? state.message ?? "")} action={action} className="space-y-4">
      {state.status === "error" && state.message && <p ref={alert} tabIndex={-1} role="alert" className="rounded-md bg-coral/10 px-4 py-3 text-sm font-semibold text-coral focus:outline-none">{toNewUzbekAlphabet(state.message)}</p>}
      <div className="grid gap-4 sm:grid-cols-2">{field("faculty", "Fakultet yoki bölim", { maxLength: 160 })}{field("position_title", "Lavozim yoki vazifa", { maxLength: 160 })}</div>
      <div className="grid gap-4 sm:grid-cols-2">{field("course", "Kurs yoki sinf", { maxLength: 60 })}{field("study_group", "Guruh", { maxLength: 60 })}</div>
      <div className="grid gap-4 sm:grid-cols-2">{field("contact_phone", "Telefon raqami", { type: "tel", maxLength: 20, autoComplete: "tel" })}{field("contact_telegram", "Telegram", { maxLength: 64, placeholder: "@nom" })}</div>
      <div><label htmlFor="message" className="mb-1.5 block text-sm font-medium text-navy">Tahririyat uçun izoh</label><Textarea id="message" name="message" rows={4} maxLength={2000} defaultValue={String(values.message ?? "")} /></div>
      {check("is_minor", "Men 18 yoşga tölmaganman", { onChange: (e) => setMinor(e.target.checked) })}
      {(minor || values.is_minor === true) && (
        <fieldset className="space-y-4 rounded-xl border border-brand-soft p-4">
          <legend className="px-1 text-sm font-semibold text-navy">Ota-ona yoki vasiy</legend>
          <div className="grid gap-4 sm:grid-cols-2">{field("guardian_name", "Ism-familiyasi", { maxLength: 160 })}{field("guardian_phone", "Telefoni", { type: "tel", maxLength: 20 })}</div>
          {check("guardian_consent", "Ota-onam yoki vasiyim bu arizaga rozi")}
        </fieldset>
      )}
      {check("consent", `Profilimdagi ma'lumotlar va rasmim “${organization}” ensiklopediyasida körib çiqilişi va tasdiqlangaç e'lon qilinişiga roziman. Ularni tahrirlaş yoki öçirişni istalgan vaqtda söraşim mumkin.`, { required: true })}
      <Button type="submit" size="lg" className="w-full sm:w-auto" disabled={pending}>{pending ? "Yuborilmoqda…" : "Arizani yuboriş"}</Button>
    </form>
  );
}
