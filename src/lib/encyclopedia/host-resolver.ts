/**
 * DOMEN -> TASHKILOT, `proxy.ts` uchun.
 *
 * Har so'rovda bazaga bormaslik uchun natija shu nusxa xotirasida 60 soniya
 * turadi: domen o'chirilsa yoki almashtirilsa, o'zgarish bir daqiqada ko'rinadi.
 * Bazaga ulanib bo'lmasa oxirgi ma'lum javob ishlatiladi; u ham bo'lmasa
 * `undefined` (503) — "bunday sayt yo'q" degan yolg'on 404 emas.
 */
export interface HostTenant { slug: string; redirectTo: string | null }
type Entry = { value: HostTenant | null; expires: number };

const TTL = 60_000;
const LIMIT = 500;
const entries = new Map<string, Entry>();
const pending = new Map<string, Promise<HostTenant | null | undefined>>();

async function lookup(host: string): Promise<HostTenant | null> {
  const key = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!;
  const response = await fetch(`${process.env.NEXT_PUBLIC_SUPABASE_URL}/rest/v1/rpc/encyclopedia_public_config`, {
    method: "POST", headers: { apikey: key, authorization: `Bearer ${key}`, "content-type": "application/json" }, body: JSON.stringify({ p_host: host }), cache: "no-store", signal: AbortSignal.timeout(4000),
  });
  if (!response.ok) throw new Error(`HTTP ${response.status}`);
  const row = (await response.json()) as { slug: string; primaryHost: string | null; redirectToPrimary: boolean } | null;
  return row ? { slug: row.slug, redirectTo: row.redirectToPrimary && row.primaryHost && row.primaryHost !== host ? row.primaryHost : null } : null;
}

export async function resolveHost(host: string): Promise<HostTenant | null | undefined> {
  const known = entries.get(host);
  if (known && known.expires > Date.now()) return known.value;
  const running = pending.get(host);
  if (running) return running;
  const task = lookup(host).then((value) => {
    if (entries.size >= LIMIT) entries.delete(entries.keys().next().value!);
    entries.set(host, { value, expires: Date.now() + TTL });
    return value;
  }).catch((error: unknown) => {
    console.error("[ensiklopediya] domen aniqlanmadi:", error instanceof Error ? error.message : String(error));
    return known?.value;
  }).finally(() => pending.delete(host));
  pending.set(host, task);
  return task;
}
