/**
 * Bitta server nusxasidagi oddiy chegara. Asosiy to'siq bazada (bitta raqam —
 * bitta ko'rilayotgan ariza, kuniga 10 ta); bu — ketma-ket so'rovni sekinlatish.
 */
const windows = new Map<string, { count: number; reset: number }>();

export function takeSlot(key: string, limit: number, windowMs: number, now = Date.now()): boolean {
  const current = windows.get(key);
  if (!current || current.reset <= now) {
    if (windows.size > 2000) for (const [k, w] of windows) if (w.reset <= now) windows.delete(k);
    windows.set(key, { count: 1, reset: now + windowMs });
    return true;
  }
  current.count += 1;
  return current.count <= limit;
}
