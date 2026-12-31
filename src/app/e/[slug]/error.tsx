"use client";

import { useEffect } from "react";

export default function TenantError({ error, unstable_retry }: { error: Error & { digest?: string }; unstable_retry: () => void }) {
  useEffect(() => { console.error("[ensiklopediya]", error); }, [error]);
  return (
    <div className="e-page"><div className="e-card e-empty">
      <h1>Sahifa yuklanmadi</h1>
      <p>Ma’lumot vaqtincha olinmadi. Bir necha soniyadan keyin qayta urinib ko‘ring.</p>
      <button type="button" className="e-btn" onClick={() => unstable_retry()}>Qayta urinish</button>
    </div></div>
  );
}
