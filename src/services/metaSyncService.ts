export interface MetaSyncStatus {
  bundledDdragonVersion: string;
  latestDdragonVersion: string;
  hasNewerPatch: boolean;
  lastCheckedAt: number;
  status: 'idle' | 'checking' | 'up_to_date' | 'update_available' | 'offline';
}

export const BUNDLED_DDRAGON_VERSION = '16.24.1';
const STORAGE_KEY = 'tft19_meta_sync_status_v1';
const CHECK_INTERVAL_MS = 6 * 60 * 60 * 1000; // Auto-check every 6 hours

export function getCachedSyncStatus(): MetaSyncStatus {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (raw) {
      const parsed = JSON.parse(raw) as MetaSyncStatus;
      if (parsed.bundledDdragonVersion === BUNDLED_DDRAGON_VERSION) {
        return parsed;
      }
    }
  } catch {
    // ignore storage errors
  }
  return {
    bundledDdragonVersion: BUNDLED_DDRAGON_VERSION,
    latestDdragonVersion: BUNDLED_DDRAGON_VERSION,
    hasNewerPatch: false,
    lastCheckedAt: 0,
    status: 'idle',
  };
}

export function shouldAutoCheck(status: MetaSyncStatus): boolean {
  return Date.now() - status.lastCheckedAt > CHECK_INTERVAL_MS;
}

export async function checkLiveTftPatchUpdate(): Promise<MetaSyncStatus> {
  if (!navigator.onLine) {
    const cached = getCachedSyncStatus();
    return { ...cached, status: 'offline' };
  }

  try {
    const res = await fetch('https://ddragon.leagueoflegends.com/api/versions.json', {
      cache: 'no-store',
    });
    if (!res.ok) throw new Error(`HTTP ${res.status}`);
    const versions = (await res.json()) as string[];
    const latest = versions[0] || BUNDLED_DDRAGON_VERSION;
    const hasNewer = latest !== BUNDLED_DDRAGON_VERSION;

    // Also ping PWA service worker update if registered
    if ('serviceWorker' in navigator) {
      const reg = await navigator.serviceWorker.getRegistration();
      if (reg) {
        reg.update().catch(() => {});
      }
    }

    const next: MetaSyncStatus = {
      bundledDdragonVersion: BUNDLED_DDRAGON_VERSION,
      latestDdragonVersion: latest,
      hasNewerPatch: hasNewer,
      lastCheckedAt: Date.now(),
      status: hasNewer ? 'update_available' : 'up_to_date',
    };
    localStorage.setItem(STORAGE_KEY, JSON.stringify(next));
    return next;
  } catch {
    const cached = getCachedSyncStatus();
    return { ...cached, status: 'offline' };
  }
}
