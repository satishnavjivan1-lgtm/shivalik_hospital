import { QueryClient } from '@tanstack/react-query';

export function makeQueryClient() {
  return new QueryClient({
    defaultOptions: {
      queries: {
        staleTime: 60 * 1000,
        gcTime: 30 * 60 * 1000,
        refetchOnWindowFocus: false,
        retry: 1,
      },
    },
  });
}

const SNAPSHOT_PREFIX = 'shivalik_cache_v1:';

export function saveLocalSnapshot<T>(key: string, data: T) {
  if (typeof window === 'undefined') return;
  try {
    localStorage.setItem(
      `${SNAPSHOT_PREFIX}${key}`,
      JSON.stringify({ ts: Date.now(), data })
    );
  } catch {}
}

export function loadLocalSnapshot<T>(key: string, maxAgeMs = 15 * 60 * 1000): T | undefined {
  if (typeof window === 'undefined') return undefined;
  try {
    const raw = localStorage.getItem(`${SNAPSHOT_PREFIX}${key}`);
    if (!raw) return undefined;
    const parsed = JSON.parse(raw);
    if (Date.now() - parsed.ts > maxAgeMs) return undefined;
    return parsed.data as T;
  } catch {
    return undefined;
  }
}

export function clearLocalSnapshots() {
  if (typeof window === 'undefined') return;
  try {
    Object.keys(localStorage)
      .filter((k) => k.startsWith(SNAPSHOT_PREFIX))
      .forEach((k) => localStorage.removeItem(k));
  } catch {}
}
