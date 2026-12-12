import type { BoardUnit, LocalizedText } from '../types/tft';
import { CHAMPION_MAP, CHAMPIONS, ITEMS, META_COMPS, TRAIT_MAP, TRAITS } from '../data/set19';

export type RiotServerId = 'vn2' | 'kr' | 'na1' | 'euw1';

export interface RiotServerConfig {
  id: RiotServerId;
  label: { vi: string; en: string };
  platformHost: string;
  regionalHost: string;
}

export const RIOT_SERVERS: RiotServerConfig[] = [
  {
    id: 'vn2',
    label: { vi: 'Việt Nam (VN2)', en: 'Vietnam (VN2)' },
    platformHost: 'vn2.api.riotgames.com',
    regionalHost: 'sea.api.riotgames.com',
  },
  {
    id: 'kr',
    label: { vi: 'Hàn Quốc (KR)', en: 'Korea (KR)' },
    platformHost: 'kr.api.riotgames.com',
    regionalHost: 'asia.api.riotgames.com',
  },
  {
    id: 'na1',
    label: { vi: 'Bắc Mỹ (NA1)', en: 'North America (NA1)' },
    platformHost: 'na1.api.riotgames.com',
    regionalHost: 'americas.api.riotgames.com',
  },
  {
    id: 'euw1',
    label: { vi: 'Châu Âu Tây (EUW1)', en: 'Europe West (EUW1)' },
    platformHost: 'euw1.api.riotgames.com',
    regionalHost: 'europe.api.riotgames.com',
  },
];

export interface ChallengerCompStat {
  id: string;
  name: LocalizedText;
  tier: 'S' | 'A' | 'B';
  avgPlacement: number;
  top4Rate: number; // percentage 0..100
  winRate: number; // percentage 0..100
  pickRate: number; // per 8 players (e.g. 0.84)
  sampleGames: number;
  units: BoardUnit[];
  coreTraits: string[];
  source: 'live_riot_api' | 'snapshot_19_1c';
  server: RiotServerId;
  updatedAt: string;
}

export interface ChallengerCachePayload {
  server: RiotServerId;
  updatedAt: string;
  matchesAnalyzed: number;
  playersScanned: number;
  comps: ChallengerCompStat[];
}

const STORAGE_KEY = 'tft19_challenger_live_v1';
const API_KEY_STORAGE = 'tft19_riot_api_key_local';

export function loadSavedRiotApiKey(): string {
  try {
    return localStorage.getItem(API_KEY_STORAGE) ?? '';
  } catch {
    return '';
  }
}

export function saveRiotApiKey(key: string): void {
  try {
    if (key.trim()) {
      localStorage.setItem(API_KEY_STORAGE, key.trim());
    } else {
      localStorage.removeItem(API_KEY_STORAGE);
    }
  } catch {
    // ignore storage errors
  }
}

export function loadChallengerCache(): ChallengerCachePayload | null {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) return null;
    return JSON.parse(raw) as ChallengerCachePayload;
  } catch {
    return null;
  }
}

export async function fetchSharedChallengerCache(server: RiotServerId): Promise<ChallengerCachePayload | null> {
  try {
    const res = await fetch(`/api/challenger-cache?server=${encodeURIComponent(server)}`);
    if (!res.ok) return null;
    const data = (await res.json()) as { found?: boolean; payload?: ChallengerCachePayload | null };
    if (data.found && data.payload && Array.isArray(data.payload.comps) && data.payload.comps.length > 0) {
      try {
        localStorage.setItem(STORAGE_KEY, JSON.stringify(data.payload));
      } catch {
        // ignore
      }
      return data.payload;
    }
    return null;
  } catch {
    return null;
  }
}

async function saveSharedChallengerCache(payload: ChallengerCachePayload): Promise<void> {
  try {
    await fetch('/api/challenger-cache', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ ...payload, patch: '19.1c' }),
    });
  } catch {
    // non-fatal if running locally without D1
  }
}

export function clearChallengerCache(): void {
  try {
    localStorage.removeItem(STORAGE_KEY);
  } catch {
    // ignore
  }
}

/**
 * Curated Patch 19.1c Challenger/Grandmaster baseline snapshot shown before
 * the user connects their own Riot Games TFT API Key for live synchronization.
 */
export function getSnapshotChallengerComps(server: RiotServerId = 'vn2'): ChallengerCompStat[] {
  const statsByCompId: Record<string, { avg: number; top4: number; win: number; pick: number; games: number }> = {
    comp_classical_thresh: { avg: 4.20, top4: 55.8, win: 14.9, pick: 0.84, games: 1420 },
    comp_swiftstriker_kayle: { avg: 4.26, top4: 54.4, win: 13.8, pick: 0.68, games: 1150 },
    comp_juggernaut_ashe: { avg: 4.29, top4: 53.9, win: 13.2, pick: 0.62, games: 1040 },
    comp_kda_ahri_akali: { avg: 4.31, top4: 53.5, win: 14.1, pick: 0.59, games: 990 },
    comp_hyperpop_ziggs: { avg: 4.32, top4: 53.1, win: 12.6, pick: 0.37, games: 625 },
    comp_ionic_spark_gwen: { avg: 4.35, top4: 52.8, win: 13.5, pick: 0.54, games: 910 },
    comp_heartsteel_aphelios: { avg: 4.36, top4: 51.9, win: 16.4, pick: 0.49, games: 825 },
    comp_fast9_sona_soup: { avg: 4.12, top4: 58.2, win: 19.6, pick: 0.31, games: 520 },
    comp_illbeats_draven: { avg: 4.38, top4: 52.2, win: 12.9, pick: 0.46, games: 775 },
    comp_seraguards: { avg: 4.41, top4: 51.8, win: 11.7, pick: 0.44, games: 740 },
    comp_rock_locke_vayne: { avg: 4.44, top4: 51.1, win: 12.1, pick: 0.41, games: 690 },
    comp_true_damage_yasuo: { avg: 4.47, top4: 50.6, win: 11.9, pick: 0.38, games: 640 },
  };

  return META_COMPS.filter((c) => statsByCompId[c.id])
    .map((c) => {
      const st = statsByCompId[c.id];
      const tier: 'S' | 'A' | 'B' = st.avg <= 4.3 ? 'S' : st.avg <= 4.44 ? 'A' : 'B';
      return {
        id: `snap_${c.id}`,
        name: c.name,
        tier,
        avgPlacement: st.avg,
        top4Rate: st.top4,
        winRate: st.win,
        pickRate: st.pick,
        sampleGames: st.games,
        units: c.units,
        coreTraits: c.coreTraits,
        source: 'snapshot_19_1c' as const,
        server,
        updatedAt: 'Patch 19.1c Snapshot',
      };
    })
    .sort((a, b) => a.avgPlacement - b.avgPlacement);
}

// ---------------------------------------------------------------------------
// Riot TFT API Live Sync & Match Clustering
// ---------------------------------------------------------------------------

interface RiotLeagueEntry {
  puuid?: string;
  summonerId?: string;
  leaguePoints: number;
}

interface RiotMatchParticipant {
  placement: number;
  traits: Array<{ name: string; num_units: number; tier_current: number }>;
  units: Array<{
    character_id: string;
    itemNames?: string[];
    tier: number;
  }>;
}

interface RiotMatchDto {
  info?: {
    tft_set_number?: number;
    participants?: RiotMatchParticipant[];
  };
}

const CHAMP_NORMALIZED_LOOKUP = new Map<string, string>();
for (const c of CHAMPIONS) {
  const cleanId = c.id.replace(/[^a-z0-9]/gi, '').toLowerCase();
  const cleanName = c.name.en.replace(/[^a-z0-9]/gi, '').toLowerCase();
  CHAMP_NORMALIZED_LOOKUP.set(cleanId, c.id);
  CHAMP_NORMALIZED_LOOKUP.set(cleanName, c.id);
}
CHAMP_NORMALIZED_LOOKUP.set('nunuwillump', 'nunu');
CHAMP_NORMALIZED_LOOKUP.set('nunu', 'nunu');
CHAMP_NORMALIZED_LOOKUP.set('renataglasc', 'renata');
CHAMP_NORMALIZED_LOOKUP.set('baronnashor', 'baron_nashor');
CHAMP_NORMALIZED_LOOKUP.set('baron', 'baron_nashor');
CHAMP_NORMALIZED_LOOKUP.set('drmundo', 'dr_mundo');
CHAMP_NORMALIZED_LOOKUP.set('leesin', 'lee_sin');
CHAMP_NORMALIZED_LOOKUP.set('missfortune', 'miss_fortune');
CHAMP_NORMALIZED_LOOKUP.set('twistedfate', 'twisted_fate');
CHAMP_NORMALIZED_LOOKUP.set('akalikda', 'akali_kda');
CHAMP_NORMALIZED_LOOKUP.set('akalitruedamage', 'akali_td');
CHAMP_NORMALIZED_LOOKUP.set('akalitd', 'akali_td');
CHAMP_NORMALIZED_LOOKUP.set('monkeyking', 'wukong');

const TRAIT_NORMALIZED_LOOKUP = new Map<string, string>();
for (const t of TRAITS) {
  TRAIT_NORMALIZED_LOOKUP.set(t.id.replace(/[^a-z0-9]/gi, '').toLowerCase(), t.id);
  TRAIT_NORMALIZED_LOOKUP.set(t.name.en.replace(/[^a-z0-9]/gi, '').toLowerCase(), t.id);
}

const ITEM_NORMALIZED_LOOKUP = new Map<string, string>();
for (const it of ITEMS) {
  ITEM_NORMALIZED_LOOKUP.set(it.id.replace(/[^a-z0-9]/gi, '').toLowerCase(), it.id);
  ITEM_NORMALIZED_LOOKUP.set(it.name.en.replace(/[^a-z0-9]/gi, '').toLowerCase(), it.id);
}
ITEM_NORMALIZED_LOOKUP.set('guinsoosrageblade', 'guinsoo');
ITEM_NORMALIZED_LOOKUP.set('infinityedge', 'infinity_edge');
ITEM_NORMALIZED_LOOKUP.set('lastwhisper', 'last_whisper');
ITEM_NORMALIZED_LOOKUP.set('spearofshojin', 'shojin');
ITEM_NORMALIZED_LOOKUP.set('jeweledgauntlet', 'jeweled_gauntlet');
ITEM_NORMALIZED_LOOKUP.set('morellonomicon', 'morello');
ITEM_NORMALIZED_LOOKUP.set('rabadonsdeathcap', 'rabadon');
ITEM_NORMALIZED_LOOKUP.set('bluebuff', 'blue_buff');
ITEM_NORMALIZED_LOOKUP.set('warmogsarmor', 'warmogs');
ITEM_NORMALIZED_LOOKUP.set('gargoylestoneplate', 'gargoyle');
ITEM_NORMALIZED_LOOKUP.set('redemption', 'redemption');
ITEM_NORMALIZED_LOOKUP.set('spiritvisage', 'redemption');
ITEM_NORMALIZED_LOOKUP.set('bloodthirster', 'bloodthirster');
ITEM_NORMALIZED_LOOKUP.set('titansresolve', 'titans');
ITEM_NORMALIZED_LOOKUP.set('steraksgage', 'steraks');
ITEM_NORMALIZED_LOOKUP.set('edgeofnight', 'edge_of_night');
ITEM_NORMALIZED_LOOKUP.set('handofjustice', 'hoj');
ITEM_NORMALIZED_LOOKUP.set('nashorstooth', 'nashors');
ITEM_NORMALIZED_LOOKUP.set('sunfirecape', 'sunfire');
ITEM_NORMALIZED_LOOKUP.set('ionicspark', 'ionic_spark_item');
ITEM_NORMALIZED_LOOKUP.set('bramblevest', 'bramble');
ITEM_NORMALIZED_LOOKUP.set('dragonsclaw', 'dragons_claw');
ITEM_NORMALIZED_LOOKUP.set('crownguard', 'crownguard');
ITEM_NORMALIZED_LOOKUP.set('protectorsvow', 'protectors_vow');
ITEM_NORMALIZED_LOOKUP.set('evenshroud', 'evenshroud');
ITEM_NORMALIZED_LOOKUP.set('statikkshiv', 'statikk');
ITEM_NORMALIZED_LOOKUP.set('giantslayer', 'giant_slayer');
ITEM_NORMALIZED_LOOKUP.set('deathblade', 'deathblade');
ITEM_NORMALIZED_LOOKUP.set('archangelsstaff', 'archangel');
ITEM_NORMALIZED_LOOKUP.set('guardbreaker', 'guardbreaker');
ITEM_NORMALIZED_LOOKUP.set('quicksilver', 'quicksilver');
ITEM_NORMALIZED_LOOKUP.set('redbuff', 'red_buff');
ITEM_NORMALIZED_LOOKUP.set('runaanshurricane', 'runaan');
ITEM_NORMALIZED_LOOKUP.set('steadfastheart', 'steadfast');
ITEM_NORMALIZED_LOOKUP.set('hextechgunblade', 'gunblade');

function mapRiotChampId(raw: string): string | null {
  const stripped = raw
    .replace(/^(TFT\d+_|DA_)/i, '')
    .replace(/19$/i, '')
    .replace(/[^a-z0-9]/gi, '')
    .toLowerCase();
  return CHAMP_NORMALIZED_LOOKUP.get(stripped) ?? null;
}

function mapRiotTraitId(raw: string): string | null {
  const stripped = raw
    .replace(/^(TFT\d+_|Set\d+_|DA_)/i, '')
    .replace(/19$/i, '')
    .replace(/[^a-z0-9]/gi, '')
    .toLowerCase();
  return TRAIT_NORMALIZED_LOOKUP.get(stripped) ?? null;
}

function mapRiotItemId(raw: string): string | null {
  const stripped = raw
    .replace(/^(TFT\d*_Item_|TFT_Item_|DA_)/i, '')
    .replace(/[^a-z0-9]/gi, '')
    .toLowerCase();
  return ITEM_NORMALIZED_LOOKUP.get(stripped) ?? null;
}

async function riotProxyFetch<T>(host: string, path: string, apiKey: string): Promise<T> {
  const url = `/api/riot-tft?host=${encodeURIComponent(host)}&path=${encodeURIComponent(path)}`;
  const res = await fetch(url, {
    headers: { 'X-Riot-Token': apiKey.trim() },
  });
  if (!res.ok) {
    let detail = `HTTP ${res.status}`;
    try {
      const body = (await res.json()) as { status?: { message?: string }; error?: string };
      detail = body.error || body.status?.message || detail;
    } catch {
      // ignore
    }
    if (res.status === 401 || res.status === 403) {
      throw new Error(`Riot API Key không hợp lệ hoặc đã hết hạn (24h). (${detail})`);
    }
    if (res.status === 429) {
      throw new Error(`Vượt giới hạn tốc độ Riot API (Rate Limit). Vui lòng thử lại sau vài giây.`);
    }
    throw new Error(`Lỗi Riot API: ${detail}`);
  }
  return (await res.json()) as T;
}

function sleep(ms: number) {
  return new Promise((r) => setTimeout(r, ms));
}

export async function syncLiveChallengerData(
  serverId: RiotServerId,
  apiKey: string,
  onProgress?: (msg: string, pct: number) => void
): Promise<ChallengerCachePayload> {
  const cfg = RIOT_SERVERS.find((s) => s.id === serverId) ?? RIOT_SERVERS[0];

  onProgress?.(`Đang kết nối bảng xếp hạng Thách Đấu ${cfg.id.toUpperCase()}...`, 10);
  const league = await riotProxyFetch<{ entries?: RiotLeagueEntry[] }>(
    cfg.platformHost,
    '/tft/league/v1/challenger',
    apiKey
  );

  const entries = (league.entries ?? [])
    .filter((e) => Boolean(e.puuid))
    .sort((a, b) => b.leaguePoints - a.leaguePoints)
    .slice(0, 6);

  if (entries.length === 0) {
    throw new Error(`Không tìm thấy danh sách người chơi Thách Đấu tại máy chủ ${cfg.id.toUpperCase()}.`);
  }

  const matchIdSet = new Set<string>();
  for (let i = 0; i < entries.length; i++) {
    const puuid = entries[i].puuid!;
    onProgress?.(`Đang lấy lịch sử trận của Top ${i + 1}/${entries.length} Thách Đấu...`, 15 + i * 5);
    try {
      const ids = await riotProxyFetch<string[]>(
        cfg.regionalHost,
        `/tft/match/v1/matches/by-puuid/${encodeURIComponent(puuid)}/ids?count=4`,
        apiKey
      );
      ids.forEach((id) => matchIdSet.add(id));
    } catch {
      // skip individual player fetch errors
    }
    await sleep(120);
  }

  const matchIds = Array.from(matchIdSet).slice(0, 14);
  if (matchIds.length === 0) {
    throw new Error('Không lấy được mã trận đấu nào từ Riot Match API.');
  }

  // Cluster accumulator
  interface ClusterAcc {
    key: string;
    primaryTraitId: string;
    carryChampId: string;
    placements: number[];
    unitCounts: Map<string, number>;
    unitStarSum: Map<string, number>;
    unitItems: Map<string, Map<string, number>>;
    traitCounts: Map<string, number>;
  }

  const clusters = new Map<string, ClusterAcc>();
  let totalParticipants = 0;
  let matchesAnalyzed = 0;

  for (let i = 0; i < matchIds.length; i++) {
    const mid = matchIds[i];
    onProgress?.(`Đang phân tích trận ${i + 1}/${matchIds.length} (${mid})...`, 45 + Math.round((i / matchIds.length) * 48));
    try {
      const match = await riotProxyFetch<RiotMatchDto>(
        cfg.regionalHost,
        `/tft/match/v1/matches/${encodeURIComponent(mid)}`,
        apiKey
      );
      const participants = match.info?.participants ?? [];
      if (participants.length === 0) continue;
      matchesAnalyzed++;

      for (const p of participants) {
        const mappedUnits = (p.units ?? [])
          .map((u) => ({
            champId: mapRiotChampId(u.character_id),
            stars: Math.max(1, Math.min(4, u.tier || 1)) as 1 | 2 | 3 | 4,
            items: (u.itemNames ?? []).map(mapRiotItemId).filter((x): x is string => Boolean(x)),
          }))
          .filter((u): u is { champId: string; stars: 1 | 2 | 3 | 4; items: string[] } => Boolean(u.champId));

        if (mappedUnits.length < 5) continue;
        totalParticipants++;

        // Determine main carry (most items, then highest cost)
        const sortedForCarry = [...mappedUnits].sort((a, b) => {
          if (b.items.length !== a.items.length) return b.items.length - a.items.length;
          const ca = CHAMPION_MAP.get(a.champId)?.cost ?? 1;
          const cb = CHAMPION_MAP.get(b.champId)?.cost ?? 1;
          return cb - ca;
        });
        const carryChampId = sortedForCarry[0].champId;

        // Determine main active trait
        const activeTraits = (p.traits ?? [])
          .filter((t) => t.tier_current > 0)
          .map((t) => ({ id: mapRiotTraitId(t.name), count: t.num_units }))
          .filter((t): t is { id: string; count: number } => Boolean(t.id))
          .sort((a, b) => b.count - a.count);

        const primaryTraitId = activeTraits[0]?.id ?? CHAMPION_MAP.get(carryChampId)?.traits[0] ?? 'flex';
        const clusterKey = `${primaryTraitId}__${carryChampId}`;

        let acc = clusters.get(clusterKey);
        if (!acc) {
          acc = {
            key: clusterKey,
            primaryTraitId,
            carryChampId,
            placements: [],
            unitCounts: new Map(),
            unitStarSum: new Map(),
            unitItems: new Map(),
            traitCounts: new Map(),
          };
          clusters.set(clusterKey, acc);
        }

        acc.placements.push(p.placement);
        for (const tr of activeTraits.slice(0, 4)) {
          acc.traitCounts.set(tr.id, (acc.traitCounts.get(tr.id) ?? 0) + 1);
        }
        for (const u of mappedUnits) {
          acc.unitCounts.set(u.champId, (acc.unitCounts.get(u.champId) ?? 0) + 1);
          acc.unitStarSum.set(u.champId, (acc.unitStarSum.get(u.champId) ?? 0) + u.stars);
          if (u.items.length > 0) {
            let itemMap = acc.unitItems.get(u.champId);
            if (!itemMap) {
              itemMap = new Map();
              acc.unitItems.set(u.champId, itemMap);
            }
            for (const iid of u.items) {
              itemMap.set(iid, (itemMap.get(iid) ?? 0) + 1);
            }
          }
        }
      }
    } catch {
      // skip failed match fetch
    }
    await sleep(120);
  }

  onProgress?.('Đang gom cụm đội hình & tính hạng trung bình...', 96);

  const nowStr = new Date().toLocaleString('vi-VN');
  const comps: ChallengerCompStat[] = [];

  for (const acc of clusters.values()) {
    if (acc.placements.length < 2) continue;
    const sampleGames = acc.placements.length;
    const avgPlacement = Number((acc.placements.reduce((s, x) => s + x, 0) / sampleGames).toFixed(2));
    const top4Rate = Number(((acc.placements.filter((x) => x <= 4).length / sampleGames) * 100).toFixed(1));
    const winRate = Number(((acc.placements.filter((x) => x === 1).length / sampleGames) * 100).toFixed(1));
    const pickRate = Number(((sampleGames / Math.max(1, totalParticipants)) * 8).toFixed(2));

    const topUnits = Array.from(acc.unitCounts.entries())
      .sort((a, b) => b[1] - a[1])
      .slice(0, 8);

    let frontCol = 1;
    let backCol = 0;
    const boardUnits: BoardUnit[] = topUnits.map(([champId, cnt]) => {
      const champ = CHAMPION_MAP.get(champId);
      const isFront = champ?.role === 'tank' || champ?.role === 'fighter';
      const row = isFront ? 0 : 3;
      const col = isFront ? Math.min(6, frontCol++) : Math.min(6, backCol++);
      const avgStar = Math.round((acc.unitStarSum.get(champId) ?? cnt * 2) / cnt);
      const itemMap = acc.unitItems.get(champId);
      const topItems = itemMap
        ? Array.from(itemMap.entries())
            .sort((a, b) => b[1] - a[1])
            .slice(0, 3)
            .map(([iid]) => iid)
        : [];
      return {
        championId: champId,
        row,
        col,
        stars: Math.max(1, Math.min(3, avgStar)) as 1 | 2 | 3,
        items: topItems,
      };
    });

    const carryName = CHAMPION_MAP.get(acc.carryChampId)?.name ?? { en: acc.carryChampId, vi: acc.carryChampId };
    const traitName = TRAIT_MAP.get(acc.primaryTraitId)?.name ?? { en: acc.primaryTraitId, vi: acc.primaryTraitId };
    const tier: 'S' | 'A' | 'B' = avgPlacement <= 4.15 ? 'S' : avgPlacement <= 4.6 ? 'A' : 'B';

    comps.push({
      id: `live_${acc.key}`,
      name: {
        en: `${traitName.en} ${carryName.en}`,
        vi: `${carryName.vi} ${traitName.vi}`,
      },
      tier,
      avgPlacement,
      top4Rate,
      winRate,
      pickRate,
      sampleGames,
      units: boardUnits,
      coreTraits: Array.from(acc.traitCounts.entries())
        .sort((a, b) => b[1] - a[1])
        .slice(0, 4)
        .map(([tid]) => tid),
      source: 'live_riot_api',
      server: serverId,
      updatedAt: nowStr,
    });
  }

  comps.sort((a, b) => a.avgPlacement - b.avgPlacement);

  const payload: ChallengerCachePayload = {
    server: serverId,
    updatedAt: nowStr,
    matchesAnalyzed,
    playersScanned: entries.length,
    comps: comps.length > 0 ? comps : getSnapshotChallengerComps(serverId),
  };

  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(payload));
  } catch {
    // ignore
  }

  // Persist to shared Cloudflare D1 database so all users see the latest sync
  await saveSharedChallengerCache(payload);

  onProgress?.('Hoàn tất đồng bộ dữ liệu Thách Đấu!', 100);
  return payload;
}
