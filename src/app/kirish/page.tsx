import { Suspense } from "react";
import type { Metadata } from "next";
import Link from "next/link";
import { LoginForm } from "@/components/forms/login-form";

export const metadata: Metadata = {
  title: "Kiriş",
  description: "Liderlar.uz platformasiga kiriş.",
};

export default function LoginPage() {
  return (
    <div className="mx-auto flex min-h-[70vh] max-w-md flex-col justify-center px-4 py-12 sm:px-6">
      <div className="rounded-2xl border border-brand-soft bg-paper p-8 shadow-card">
        <h1 className="font-display text-2xl font-bold text-navy">Xuş kelibsiz</h1>
        <p className="mt-2 text-sm text-ink-soft">Şaxsiy kabinetingizga kiriş uçun tizimga kiring.</p>

        <div className="mt-6">
          <Suspense fallback={null}>
            <LoginForm />
          </Suspense>
        </div>

        <p className="mt-6 text-center text-sm text-ink-soft">
          Hisobingiz yöqmi?{" "}
          <Link href="/royxatdan-otish" className="font-semibold text-liderlar-blue">
            Röyxatdan öting
          </Link>
        </p>
      </div>
    </div>
  );
}
