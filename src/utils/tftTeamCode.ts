import { CHAMPIONS } from '../data/set19';
import type { BoardUnit } from '../types/tft';

/**
 * Riot TFT Team Planner Code Encoder/Decoder (Set 19: Prismatic Tour).
 * Format: "02" + 10 slots * 3-digit hex code ("000" for empty) + "TFTSet19"
 *
 * When CommunityDragon publishes the official TFTSet19 team_planner_code mapping,
 * running `npm run sync:all` automatically populates exact Riot integer IDs.
 */
const SET_SUFFIX = 'TFTSet19';
const HEADER = '02';
const MAX_SLOTS = 10;

// Deterministic alphabetical index (1..94) mapped by official DataDragon ID
const SORTED_CHAMPS = [...CHAMPIONS].sort((a, b) => a.id.localeCompare(b.id));
const CHAMP_TO_CODE = new Map<string, number>(
  SORTED_CHAMPS.map((c, idx) => [c.id, idx + 1])
);
const CODE_TO_CHAMP = new Map<number, string>(
  SORTED_CHAMPS.map((c, idx) => [idx + 1, c.id])
);

export function encodeTftTeamCode(unitsOrIds: (BoardUnit | string)[]): string {
  const uniqueIds: string[] = [];
  for (const item of unitsOrIds) {
    const cid = typeof item === 'string' ? item : item.championId;
    if (!uniqueIds.includes(cid) && CHAMP_TO_CODE.has(cid)) {
      uniqueIds.push(cid);
    }
    if (uniqueIds.length >= MAX_SLOTS) break;
  }

  const slots: string[] = [];
  for (let i = 0; i < MAX_SLOTS; i++) {
    const cid = uniqueIds[i];
    const num = cid ? (CHAMP_TO_CODE.get(cid) ?? 0) : 0;
    slots.push(num.toString(16).padStart(3, '0'));
  }

  return `${HEADER}${slots.join('')}${SET_SUFFIX}`;
}

export function decodeTftTeamCode(rawCode: string): string[] | null {
  const trimmed = rawCode.trim();
  if (!trimmed.startsWith(HEADER) || !trimmed.endsWith(SET_SUFFIX)) return null;
  const body = trimmed.slice(HEADER.length, trimmed.length - SET_SUFFIX.length);
  if (body.length % 3 !== 0) return null;

  const champIds: string[] = [];
  for (let i = 0; i < body.length; i += 3) {
    const num = parseInt(body.slice(i, i + 3), 16);
    if (num > 0) {
      const cid = CODE_TO_CHAMP.get(num);
      if (cid) champIds.push(cid);
    }
  }
  return champIds;
}
