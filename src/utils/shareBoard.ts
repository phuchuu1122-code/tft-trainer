import type { BoardUnit } from '../types/tft';

interface CompactBoardPayload {
  u: Array<[string, number, number, 1 | 2 | 3 | 4, string[]]>;
  g?: string[];
}

export function encodeBoardToHash(units: BoardUnit[], golemEmblems: string[] = []): string {
  const payload: CompactBoardPayload = {
    u: units.map((u) => [u.championId, u.row, u.col, u.stars, u.items]),
    ...(golemEmblems.length > 0 ? { g: golemEmblems } : {}),
  };
  const json = JSON.stringify(payload);
  const bytes = new TextEncoder().encode(json);
  let binary = '';
  for (const b of bytes) binary += String.fromCharCode(b);
  return btoa(binary).replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/, '');
}

export function decodeBoardFromHash(
  encoded: string
): { units: BoardUnit[]; golemEmblems: string[] } | null {
  try {
    const padded = encoded.replace(/-/g, '+').replace(/_/g, '/');
    const padLen = (4 - (padded.length % 4)) % 4;
    const binary = atob(padded + '='.repeat(padLen));
    const bytes = new Uint8Array(binary.length);
    for (let i = 0; i < binary.length; i++) bytes[i] = binary.charCodeAt(i);
    const json = new TextDecoder().decode(bytes);
    const parsed = JSON.parse(json) as CompactBoardPayload;
    if (!Array.isArray(parsed.u)) return null;
    const units: BoardUnit[] = parsed.u
      .filter((row) => Array.isArray(row) && row.length >= 4)
      .map(([championId, row, col, stars, items]) => ({
        championId,
        row: Number(row),
        col: Number(col),
        stars: (stars === 1 || stars === 2 || stars === 3 || stars === 4 ? stars : 2) as 1 | 2 | 3 | 4,
        items: Array.isArray(items) ? items.slice(0, 3) : [],
      }));
    return {
      units,
      golemEmblems: Array.isArray(parsed.g) ? parsed.g : [],
    };
  } catch {
    return null;
  }
}
