"use client";

import { useActionState, useEffect, useRef, useState } from "react";
import type { ApplyState } from "@/lib/encyclopedia/apply";

export interface ApplyFormProps {
  action: (state: ApplyState, form: FormData) => Promise<ApplyState>;
  consent: string;
  done: React.ReactNode;
}

/** JS ishlamasa ham yuboriladi: oddiy `<form action>` ustiga qurilgan. */
export function ApplyForm({ action, consent, done }: ApplyFormProps) {
  const [state, submit, pending] = useActionState(action, { status: "idle" });
  const values = state.values ?? {};
  const [minor, setMinor] = useState(false);
  const summary = useRef<HTMLParagraphElement>(null);
  useEffect(() => { if (state.status === "error") summary.current?.focus(); }, [state]);
  if (state.status === "sent" || state.status === "duplicate") {
    return (
      <div className="e-card e-empty" role="status">
        <h2>{state.status === "sent" ? "Arizangiz yuborildi" : "Bu raqamdan ariza allaqachon bor"}</h2>
        <p>{state.status === "sent" ? "Tashkilot administratori ko‘rib chiqib, ko‘rsatilgan raqam orqali siz bilan bog‘lanadi." : "Avvalgi arizangiz ko‘rib chiqilmoqda. Yangisini yuborish shart emas."}</p>
        {done}
      </div>
    );
  }
  const field = (name: string, label: string, props: React.InputHTMLAttributes<HTMLInputElement> = {}, hint?: string) => {
    const error = state.errors?.[name];
    return (
      <label className="e-field">
        <span>{label}</span>
        <input name={name} defaultValue={String(values[name] ?? "")} aria-invalid={error ? true : undefined} aria-describedby={error || hint ? `${name}-hint` : undefined} {...props} />
        {(error || hint) && <small id={`${name}-hint`} style={error ? { color: "var(--e-error)" } : undefined}>{error ?? hint}</small>}
      </label>
    );
  };
  const check = (name: string, label: React.ReactNode, props: React.InputHTMLAttributes<HTMLInputElement> = {}) => (
    <div>
      <label className="e-check"><input type="checkbox" name={name} defaultChecked={values[name] === true} {...props} /><span>{label}</span></label>
      {state.errors?.[name] && <small style={{ color: "var(--e-error)" }}>{state.errors[name]}</small>}
    </div>
  );
  return (
    // `key`: xatodan keyin React formani tozalaydi, qiymatlar esa serverdan qaytib joyiga tushadi.
    <form key={JSON.stringify(state.errors ?? state.message ?? "")} action={submit} className="e-card e-form">
      {state.status === "error" && <p ref={summary} tabIndex={-1} role="alert" className="e-alert">{state.message}</p>}
      {field("full_name", "Ism-familiya", { required: true, minLength: 5, maxLength: 160, autoComplete: "name" })}
      <div className="e-pair">
        {field("contact_phone", "Telefon raqami", { required: true, type: "tel", maxLength: 20, autoComplete: "tel", placeholder: "+998 90 123 45 67" })}
        {field("contact_telegram", "Telegram", { maxLength: 64, placeholder: "@nom" }, "Ixtiyoriy")}
      </div>
      <div className="e-pair">{field("faculty", "Fakultet yoki bo‘lim", { maxLength: 160 })}{field("position_title", "Lavozim yoki vazifa", { maxLength: 160 })}</div>
      <div className="e-pair">{field("course", "Kurs yoki sinf", { maxLength: 60 })}{field("study_group", "Guruh", { maxLength: 60 })}</div>
      <label className="e-field"><span>O‘zingiz haqingizda</span><textarea name="message" maxLength={2000} rows={4} defaultValue={String(values.message ?? "")} /><small>Asosiy yutuqlaringizni qisqacha yozing.</small></label>
      <label className="e-hp" aria-hidden>Veb-sayt<input name="website" tabIndex={-1} autoComplete="off" /></label>
      {check("is_minor", "Men 18 yoshga to‘lmaganman", { onChange: (e) => setMinor(e.target.checked) })}
      {(minor || values.is_minor === true) && (
        <fieldset style={{ display: "grid", gap: "1.15rem", border: 0, padding: 0, margin: 0 }}>
          <legend className="e-sr">Ota-ona yoki vasiy</legend>
          <div className="e-pair">{field("guardian_name", "Ota-ona yoki vasiy", { maxLength: 160 })}{field("guardian_phone", "Uning telefoni", { type: "tel", maxLength: 20 })}</div>
          {check("guardian_consent", "Ota-onam yoki vasiyim bu arizaga rozi")}
        </fieldset>
      )}
      {check("consent", consent, { required: true })}
      <button type="submit" className="e-btn" disabled={pending}>{pending ? "Yuborilmoqda…" : "Arizani yuborish"}</button>
    </form>
  );
}
