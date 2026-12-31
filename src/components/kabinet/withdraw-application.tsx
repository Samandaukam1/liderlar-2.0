"use client";

import * as React from "react";
import { withdrawApplication } from "@/app/azolik/actions";
import { useToast } from "@/components/ui/toast";
import { toNewUzbekAlphabet } from "@/lib/uzbek-alphabet";

export function WithdrawApplication({ id, name }: { id: string; name: string }) {
  const [pending, start] = React.useTransition();
  const { push } = useToast();
  return (
    <button
      type="button" disabled={pending}
      onClick={() => {
        if (!window.confirm(`“${name}” uçun arizangizni qaytarib olasizmi?`)) return;
        start(async () => {
          const result = await withdrawApplication(id);
          push(result.ok ? { title: "Ariza qaytarib olindi", variant: "success" } : { title: "Ariza qaytarib olinmadi", description: toNewUzbekAlphabet(result.error ?? ""), variant: "error" });
        });
      }}
      className="min-h-11 rounded-full border border-brand-soft px-4 text-sm font-semibold text-navy transition hover:border-coral hover:text-coral disabled:opacity-50"
    >
      {pending ? "Kuting…" : "Qaytarib oliş"}
    </button>
  );
}
