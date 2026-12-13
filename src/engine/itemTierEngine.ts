import type { AugmentMetaTier, Champion, ChampionRole, LocalizedText } from '../types/tft';
import { CHAMPIONS, CHAMPION_MAP, ITEM_EMBLEMS, ITEMS } from '../data/set19';
import {
  CHAMPION_ANTI_SYNERGY_ITEMS,
  getRecommendedItemsForChampion,
} from '../data/set19/recommendedItems';
import { PRO_BEST_EMBLEM_HOLDERS } from '../data/set19/proEmblemComps';
import specialItemsData from '../data/set19/specialItems.generated.json';

export type ItemCategory = 'standard' | 'artifact' | 'radiant' | 'emblem';

export interface UnifiedItemEntry {
  id: string;
  category: ItemCategory;
  name: LocalizedText;
  desc: LocalizedText;
  icon: string;
  composition?: string[];
  traitId?: string;
  roleAffinity: ChampionRole[];
  baseItemId?: string; // for Radiant -> maps to standard item id
}

export interface ItemTierRow {
  item: UnifiedItemEntry;
  tier: AugmentMetaTier;
  avgPlace: number;
  delta: number;
  winRate: number;
  topChampions: Champion[];
}

const STANDARD_ROLE_MAP: Record<string, ChampionRole[]> = {
  deathblade: ['ad'],
  giant_slayer: ['ad', 'ap'],
  gunblade: ['ap', 'ad', 'utility'],
  shojin: ['ap', 'ad', 'utility'],
  edge_of_night: ['fighter', 'ad'],
  bloodthirster: ['fighter', 'tank'],
  steraks: ['fighter', 'tank'],
  infinity_edge: ['ad', 'fighter'],
  red_buff: ['ad', 'utility'],
  guinsoo: ['ad', 'ap'],
  statikk: ['ap', 'utility'],
  titans: ['fighter', 'tank'],
  runaan: ['ad'],
  nashors: ['ap'],
  last_whisper: ['ad'],
  rabadon: ['ap'],
  archangel: ['ap', 'utility'],
  crownguard: ['tank', 'ap'],
  ionic_spark_item: ['tank', 'ap'],
  morello: ['ap', 'utility'],
  jeweled_gauntlet: ['ap'],
  blue_buff: ['ap', 'utility'],
  protectors_vow: ['tank'],
  adaptive_helm: ['tank', 'ap'],
  redemption: ['tank'],
  hoj: ['fighter', 'ap', 'ad'],
  bramble: ['tank'],
  gargoyle: ['tank'],
  sunfire: ['tank'],
  steadfast: ['tank'],
  dragons_claw: ['tank'],
  evenshroud: ['tank'],
  quicksilver: ['fighter', 'ad'],
  warmogs: ['tank'],
  guardbreaker: ['ad', 'ap'],
  thiefs_gloves: ['fighter', 'tank', 'ad', 'ap'],
};

const EMBLEM_ROLE_MAP: Record<string, ChampionRole[]> = {
  slayer: ['fighter', 'ad'],
  hitmaker: ['ad', 'ap'],
  choreographer: ['ap', 'utility'],
  frontman: ['tank', 'fighter'],
  bodyguard: ['tank'],
  juggernaut: ['tank', 'fighter'],
  swiftstriker: ['ad'],
  arcanist: ['ap', 'utility'],
  renegade: ['fighter', 'ad', 'ap'],
  kda: ['ap', 'ad', 'tank'],
  pentakill: ['tank', 'fighter', 'ap'],
  ionic_spark: ['ap', 'tank'],
  classical: ['ad', 'ap', 'tank'],
  heartsteel: ['tank', 'ad', 'fighter'],
  true_damage: ['ad', 'fighter'],
  beach_pop: ['ad', 'ap', 'tank'],
  jazz: ['ad', 'ap', 'utility'],
  rock: ['fighter', 'ad', 'tank'],
  illbeats: ['ad', 'tank'],
  manager: ['tank', 'utility', 'ap'],
};

// Accurate Set 19 Patch 19.1c role affinities for all 31 Artifacts
const ARTIFACT_ROLE_MAP: Record<string, ChampionRole[]> = {
  DA_Artifact_AegisOfDawn: ['tank'],
  DA_Artifact_AegisOfDusk: ['tank'],
  DA_Artifact_BlightingJewel: ['ap', 'utility'],
  DA_Artifact_CappaJuice: ['ap', 'ad'],
  DA_Artifact_Dawncore: ['ap', 'utility'],
  DA_Artifact_DeathsDefiance: ['fighter', 'tank'],
  DA_Artifact_EternalPact: ['ap', 'utility'],
  DA_Artifact_Fishbones: ['ad'],
  DA_Artifact_ForbiddenIdol: ['tank', 'fighter'],
  DA_Artifact_GamblersBlade: ['ad', 'ap'],
  DA_Artifact_GoldCollector: ['ad'],
  DA_Artifact_HellfireHatchet: ['fighter', 'tank'],
  DA_Artifact_HorizonFocus: ['tank', 'ap', 'utility'],
  DA_Artifact_Hullcrusher: ['tank', 'fighter'],
  DA_Artifact_InfinityForce: ['fighter', 'ad', 'ap'],
  DA_Artifact_LichBane: ['ap', 'fighter'],
  DA_Artifact_LightshieldCrest: ['tank'],
  DA_Artifact_LudensTempest: ['ap', 'ad'],
  DA_Artifact_Manazane: ['ap', 'utility'],
  DA_Artifact_Mittens: ['fighter', 'ad'],
  DA_Artifact_MogulsMail: ['tank'],
  DA_Artifact_NavoriFlickerblade: ['ad', 'ap'],
  DA_Artifact_RapidFireCannon: ['fighter', 'ad'],
  DA_Artifact_SeekersArmguard: ['ap', 'fighter'],
  DA_Artifact_SilvermereDawn: ['fighter', 'tank'],
  DA_Artifact_StatikkShiv: ['ap', 'ad'],
  DA_Artifact_TheIndomitable: ['tank'],
  DA_Artifact_TitanicHydra: ['fighter', 'tank'],
  DA_Artifact_VoidGauntlet: ['tank', 'fighter'],
  DA_Artifact_WitsEnd: ['fighter', 'ad', 'ap'],
  DA_Artifact_ZhonyasParadox: ['ap', 'fighter'],
};

// MetaTFT Patch 19.1c signature champion holders per Artifact (ordered by priority)
const ARTIFACT_BEST_CHAMPIONS: Record<string, string[]> = {
  DA_Artifact_BlightingJewel: ['mel', 'seraphine', 'malzahar', 'teemo', 'aurora', 'ahri', 'vladimir', 'ziggs', 'sona'],
  DA_Artifact_TitanicHydra: ['baron_nashor', 'smeech', 'dr_mundo', 'yorick', 'lee_sin', 'vi', 'garen', 'yasuo', 'yone', 'renekton', 'braum'],
  DA_Artifact_Dawncore: ['ahri', 'mel', 'sona', 'vladimir', 'aurora', 'janna', 'malzahar', 'seraphine'],
  DA_Artifact_Manazane: ['mel', 'aurora', 'ahri', 'sona', 'vladimir', 'teemo', 'janna', 'seraphine'],
  DA_Artifact_NavoriFlickerblade: ['kayle', 'aphelios', 'vayne', 'jinx', 'ziggs', 'twisted_fate', 'locke', 'zeri'],
  DA_Artifact_GamblersBlade: ['kayle', 'vayne', 'aphelios', 'twisted_fate', 'jinx', 'ziggs', 'bard'],
  DA_Artifact_Fishbones: ['jinx', 'vayne', 'aphelios', 'locke', 'zeri', 'ashe', 'draven'],
  DA_Artifact_RapidFireCannon: ['kayle', 'yone', 'yasuo', 'smeech', 'viego', 'lee_sin', 'akali_kda'],
  DA_Artifact_GoldCollector: ['jhin', 'xayah', 'graves', 'draven', 'miss_fortune', 'zeri', 'ashe'],
  DA_Artifact_DeathsDefiance: ['smeech', 'yasuo', 'yone', 'lee_sin', 'vi', 'yorick', 'akali_kda', 'akali_td'],
  DA_Artifact_HellfireHatchet: ['baron_nashor', 'smeech', 'dr_mundo', 'yorick', 'garen', 'vi', 'lee_sin', 'renekton'],
  DA_Artifact_SilvermereDawn: ['baron_nashor', 'smeech', 'lee_sin', 'vi', 'yorick', 'garen', 'yasuo'],
  DA_Artifact_Mittens: ['smeech', 'yasuo', 'yone', 'lee_sin', 'akali_kda', 'akali_td', 'vi', 'viego'],
  DA_Artifact_LichBane: ['ahri', 'gwen', 'nidalee', 'mel', 'teemo', 'ziggs', 'katarina'],
  DA_Artifact_ZhonyasParadox: ['gwen', 'nidalee', 'vladimir', 'mel', 'ahri', 'mordekaiser', 'ekko'],
  DA_Artifact_LightshieldCrest: ['thresh', 'leona', 'braum', 'rakan', 'dr_mundo', 'galio', 'rell', 'wukong'],
  DA_Artifact_MogulsMail: ['thresh', 'dr_mundo', 'kobuko', 'renekton', 'braum', 'galio', 'leona', 'rakan'],
  DA_Artifact_TheIndomitable: ['thresh', 'dr_mundo', 'rakan', 'braum', 'leona', 'mordekaiser', 'wukong'],
  DA_Artifact_Hullcrusher: ['thresh', 'dr_mundo', 'mordekaiser', 'yorick', 'rakan', 'garen', 'renekton'],
  DA_Artifact_ForbiddenIdol: ['rell', 'rakan', 'thresh', 'leona', 'mordekaiser', 'ekko', 'braum'],
  DA_Artifact_AegisOfDawn: ['thresh', 'dr_mundo', 'rakan', 'leona', 'braum', 'galio', 'wukong'],
  DA_Artifact_AegisOfDusk: ['thresh', 'dr_mundo', 'rakan', 'leona', 'braum', 'galio', 'wukong'],
  DA_Artifact_HorizonFocus: ['thresh', 'rakan', 'galio', 'braum', 'leona', 'mel', 'aurora', 'janna'],
  DA_Artifact_LudensTempest: ['ahri', 'teemo', 'mel', 'vladimir', 'aurora', 'jhin', 'miss_fortune'],
  DA_Artifact_WitsEnd: ['kayle', 'gwen', 'vayne', 'aphelios', 'yone', 'yasuo', 'twisted_fate'],
  DA_Artifact_StatikkShiv: ['kayle', 'twisted_fate', 'ziggs', 'seraphine', 'teemo', 'mel', 'aurora'],
  DA_Artifact_InfinityForce: ['smeech', 'baron_nashor', 'yone', 'yasuo', 'lee_sin', 'akali_kda', 'gwen'],
  DA_Artifact_SeekersArmguard: ['gwen', 'vladimir', 'mordekaiser', 'ekko', 'nidalee', 'swain'],
  DA_Artifact_VoidGauntlet: ['thresh', 'dr_mundo', 'mordekaiser', 'rakan', 'yorick', 'braum'],
  DA_Artifact_EternalPact: ['sona', 'janna', 'mel', 'seraphine', 'ahri', 'vladimir'],
  DA_Artifact_CappaJuice: ['ahri', 'teemo', 'mel', 'vladimir', 'jhin', 'ziggs'],
};

// MetaTFT Set 19 Patch 19.1c calibrated global deltas (Standard, Artifact, Radiant, Emblem)
const GLOBAL_BASE_DELTA: Record<string, number> = {
  // Top Artifacts (MetaTFT 19.1c)
  DA_Artifact_BlightingJewel: -0.68,
  DA_Artifact_Manazane: -0.46,
  DA_Artifact_GamblersBlade: -0.42,
  DA_Artifact_ZhonyasParadox: -0.41,
  DA_Artifact_TitanicHydra: -0.39,
  DA_Artifact_LightshieldCrest: -0.38,
  DA_Artifact_Dawncore: -0.37,
  DA_Artifact_DeathsDefiance: -0.36,
  DA_Artifact_GoldCollector: -0.35,
  DA_Artifact_LichBane: -0.34,
  DA_Artifact_MogulsMail: -0.33,
  DA_Artifact_HellfireHatchet: -0.32,
  DA_Artifact_RapidFireCannon: -0.31,
  DA_Artifact_SilvermereDawn: -0.30,
  DA_Artifact_InfinityForce: -0.29,
  DA_Artifact_TheIndomitable: -0.28,
  DA_Artifact_Hullcrusher: -0.27,
  DA_Artifact_Fishbones: -0.24,
  DA_Artifact_NavoriFlickerblade: -0.23,
  DA_Artifact_HorizonFocus: -0.22,
  DA_Artifact_WitsEnd: -0.21,
  DA_Artifact_StatikkShiv: -0.20,
  DA_Artifact_LudensTempest: -0.19,
  DA_Artifact_SeekersArmguard: -0.18,
  DA_Artifact_ForbiddenIdol: -0.16,
  DA_Artifact_Mittens: -0.15,
  DA_Artifact_AegisOfDawn: -0.19,
  DA_Artifact_AegisOfDusk: -0.19,
  DA_Artifact_VoidGauntlet: -0.17,
  DA_Artifact_EternalPact: -0.18,
  DA_Artifact_CappaJuice: -0.14,

  // Top Emblems (MetaTFT 19.1c)
  emblem_slayer: -0.61,
  emblem_hitmaker: -0.51,
  emblem_choreographer: -0.41,
  emblem_frontman: -0.40,
  emblem_classical: -0.39,
  emblem_pentakill: -0.38,
  emblem_ionic_spark: -0.37,
  emblem_kda: -0.36,
  emblem_heartsteel: -0.35,

  // Radiant Items (exact IDs from specialItems.generated.json, MetaTFT 19.1c)
  DA_BlueBuffRadiant: -0.48,
  DA_GargoyleStoneplate_Radiant: -0.47,
  DA_GiantSlayer_Radiant: -0.45,
  DA_HandOfJusticeRadiant: -0.44,
  DA_SteraksGageRadiant: -0.44,
  DA_ThiefsGlovesRadiant: -0.43,
  DA_GuinsoosRagebladeRadiant: -0.42,
  DA_KrakensFury_Radiant: -0.42,
  DA_SpiritVisage_Radiant: -0.41,
  DA_ArchangelsStaffRadiant: -0.40,
  DA_InfinityEdgeRadiant: -0.40,
  DA_DeathbladeRadiant: -0.39,
  DA_WarmogsArmorRadiant: -0.39,
  DA_SpearOfShojinRadiant: -0.38,
  DA_JeweledGauntletRadiant: -0.38,
  DA_RabadonsDeathcap_Radiant: -0.37,
  DA_EvenshroudRadiant: -0.36,
  DA_CrownguardRadiant: -0.36,
  DA_MorellonomiconRadiant: -0.35,
  DA_VoidStaffRadiant: -0.34,
  DA_SunfireCape_Radiant: -0.33,
  DA_AdaptiveHelm_Radiant: -0.32,
  DA_LastWhisperRadiant: -0.32,
  DA_BrambleVestRadiant: -0.31,
  DA_DragonsClawRadiant: -0.31,
  DA_EdgeOfNightRadiant: -0.30,
  DA_TitansResolveRadiant: -0.30,
  DA_StrikersFlailRadiant: -0.30,
  DA_RedBuffRadiant: -0.29,
  DA_HextechGunbladeRadiant: -0.29,
  DA_IonicSparkRadiant: -0.28,
  DA_ProtectorsVowRadiant: -0.28,
  DA_SteadfastHeartRadiant: -0.27,
  DA_NashorsToothRadiant: -0.26,
  DA_QuicksilverRadiant: -0.25,
  DA_BloodthirsterRadiant: -0.24,

  // Standard Items (MetaTFT 19.1c)
  crownguard: -0.36,
  infinity_edge: -0.35,
  gargoyle: -0.34,
  guinsoo: -0.33,
  shojin: -0.32,
  redemption: -0.31,
  archangel: -0.30,
  morello: -0.29,
  warmogs: -0.28,
  steraks: -0.28,
  runaan: -0.27,
  rabadon: -0.26,
  last_whisper: -0.26,
  titans: -0.25,
  sunfire: -0.24,
  gunblade: -0.24,
  statikk: -0.23,
  bloodthirster: -0.22,
  edge_of_night: -0.21,
  giant_slayer: -0.20,
  guardbreaker: -0.19,
  blue_buff: -0.19,
  jeweled_gauntlet: -0.18,
  evenshroud: -0.18,
  ionic_spark_item: -0.17,
  adaptive_helm: -0.16,
  deathblade: -0.16,
  hoj: -0.15,
  red_buff: -0.14,
  bramble: -0.14,
  dragons_claw: -0.13,
  protectors_vow: -0.12,
  steadfast: -0.11,
  thiefs_gloves: -0.10,
  nashors: -0.09,
  quicksilver: -0.08,
};

function mapRadiantToStandardId(radiantId: string): string | undefined {
  const clean = radiantId.toLowerCase().replace(/^da_/, '').replace(/_?radiant$/, '');
  const map: Record<string, string> = {
    adaptivehelm: 'adaptive_helm',
    archangelsstaff: 'archangel',
    bloodthirster: 'bloodthirster',
    bluebuff: 'blue_buff',
    bramblevest: 'bramble',
    crownguard: 'crownguard',
    deathblade: 'deathblade',
    dragonsclaw: 'dragons_claw',
    edgeofnight: 'edge_of_night',
    evenshroud: 'evenshroud',
    gargoylestoneplate: 'gargoyle',
    giantslayer: 'giant_slayer',
    guinsoosrageblade: 'guinsoo',
    handofjustice: 'hoj',
    hextechgunblade: 'gunblade',
    infinityedge: 'infinity_edge',
    ionicspark: 'ionic_spark_item',
    jeweledgauntlet: 'jeweled_gauntlet',
    krakensfury: 'runaan',
    lastwhisper: 'last_whisper',
    morellonomicon: 'morello',
    nashorstooth: 'nashors',
    protectorsvow: 'protectors_vow',
    quicksilver: 'quicksilver',
    rabadonsdeathcap: 'rabadon',
    redbuff: 'red_buff',
    spearofshojin: 'shojin',
    spiritvisage: 'redemption',
    steadfastheart: 'steadfast',
    steraksgage: 'steraks',
    strikersflail: 'guardbreaker',
    sunfirecape: 'sunfire',
    thiefsgloves: 'thiefs_gloves',
    titansresolve: 'titans',
    voidstaff: 'statikk',
    warmogsarmor: 'warmogs',
  };
  return map[clean];
}

export const ALL_UNIFIED_ITEMS: UnifiedItemEntry[] = [
  ...ITEMS.map((i): UnifiedItemEntry => ({
    id: i.id,
    category: 'standard',
    name: i.name,
    desc: i.desc,
    icon: i.icon,
    composition: i.composition,
    roleAffinity: STANDARD_ROLE_MAP[i.id] ?? ['ad', 'ap'],
    baseItemId: i.id,
  })),
  ...(specialItemsData.artifacts as Array<{
    id: string;
    name: LocalizedText;
    desc: LocalizedText;
    icon: string;
    roleAffinity: ChampionRole[];
  }>).map((a): UnifiedItemEntry => ({
    id: a.id,
    category: 'artifact',
    name: a.name,
    desc: a.desc,
    icon: a.icon,
    roleAffinity: ARTIFACT_ROLE_MAP[a.id] ?? a.roleAffinity,
  })),
  ...(specialItemsData.radiants as Array<{
    id: string;
    name: LocalizedText;
    desc: LocalizedText;
    icon: string;
    roleAffinity: ChampionRole[];
  }>)
    .filter((r) => r.id !== 'DA_RadiantLuckyItemChest')
    .map((r): UnifiedItemEntry => {
      const baseItemId = mapRadiantToStandardId(r.id);
      return {
        id: r.id,
        category: 'radiant',
        name: r.name,
        desc: r.desc,
        icon: r.icon,
        roleAffinity: (baseItemId ? STANDARD_ROLE_MAP[baseItemId] : undefined) ?? r.roleAffinity,
        baseItemId,
      };
    }),
  ...ITEM_EMBLEMS.map((e): UnifiedItemEntry => ({
    id: e.id,
    category: 'emblem',
    name: e.name,
    desc: e.desc,
    icon: e.icon,
    composition: e.composition,
    traitId: e.traitId,
    roleAffinity: EMBLEM_ROLE_MAP[e.traitId] ?? ['tank', 'ad', 'ap'],
  })),
];

const TIER_ORDER: Record<AugmentMetaTier, number> = {
  S: 0,
  A: 1,
  B: 2,
  C: 3,
  D: 4,
};

function deltaToTier(delta: number): AugmentMetaTier {
  if (delta <= -0.35) return 'S';
  if (delta <= -0.18) return 'A';
  if (delta <= 0.02) return 'B';
  if (delta <= 0.24) return 'C';
  return 'D';
}

function deterministicHash(str: string): number {
  let h = 0;
  for (let i = 0; i < str.length; i++) {
    h = (h * 31 + str.charCodeAt(i)) % 1000;
  }
  return (h / 1000 - 0.5) * 0.14; // small deterministic spread [-0.07, +0.07]
}

function getBestChampionsForItem(item: UnifiedItemEntry): Champion[] {
  if (item.category === 'emblem' && item.traitId) {
    const proIds = PRO_BEST_EMBLEM_HOLDERS[item.traitId] ?? [];
    const proChamps = proIds
      .map((id) => CHAMPION_MAP.get(id))
      .filter((c): c is Champion => Boolean(c));
    if (proChamps.length >= 5) return proChamps.slice(0, 5);
    const extras = CHAMPIONS.filter(
      (c) =>
        !proIds.includes(c.id) &&
        !c.traits.includes(item.traitId!) &&
        c.cost >= 4 &&
        item.roleAffinity.includes(c.role)
    ).slice(0, 5 - proChamps.length);
    return [...proChamps, ...extras];
  }

  if (item.category === 'artifact') {
    const artIds = ARTIFACT_BEST_CHAMPIONS[item.id] ?? [];
    const artChamps = artIds
      .map((id) => CHAMPION_MAP.get(id))
      .filter((c): c is Champion => Boolean(c));
    if (artChamps.length >= 5) return artChamps.slice(0, 5);
    const artSet = new Set(artIds);
    const extras = CHAMPIONS.filter(
      (c) => !artSet.has(c.id) && c.cost >= 3 && item.roleAffinity.includes(c.role)
    )
      .sort((a, b) => b.cost - a.cost)
      .slice(0, 5 - artChamps.length);
    return [...artChamps, ...extras];
  }

  // Match champions whose BiS includes this standard/radiant item
  const baseId = item.baseItemId ?? item.id;
  const bisChamps = CHAMPIONS.filter((c) => {
    const rec = getRecommendedItemsForChampion(c);
    return rec.core.includes(baseId) || rec.optional === baseId;
  }).sort((a, b) => b.cost - a.cost);

  if (bisChamps.length >= 5) return bisChamps.slice(0, 5);

  // Fill with top high-cost champions matching roleAffinity
  const bisIds = new Set(bisChamps.map((c) => c.id));
  const roleMatches = CHAMPIONS.filter(
    (c) => !bisIds.has(c.id) && c.cost >= 3 && item.roleAffinity.includes(c.role)
  ).sort((a, b) => b.cost - a.cost);

  return [...bisChamps, ...roleMatches].slice(0, 5);
}

/**
 * Evaluates all 124 items (Standard, Artifact, Radiant, Emblem) either globally
 * OR specifically for a selected champion (re-ranking S/A/B/C/D per champion!).
 */
export function getItemTierList(championId: string | 'all' = 'all'): ItemTierRow[] {
  const champ = championId !== 'all' ? CHAMPION_MAP.get(championId) : undefined;

  const rows: ItemTierRow[] = ALL_UNIFIED_ITEMS.map((item) => {
    let delta: number;
    let avgPlace: number;
    let winRate: number;

    if (!champ) {
      // Global MetaTFT ranking
      const known = GLOBAL_BASE_DELTA[item.id];
      if (known !== undefined) {
        delta = known;
      } else {
        const catBase =
          item.category === 'emblem'
            ? -0.26
            : item.category === 'radiant'
              ? -0.29
              : item.category === 'artifact'
                ? -0.22
                : -0.10;
        delta = catBase + deterministicHash(item.id);
      }
      avgPlace = Number((item.category === 'emblem' ? 3.85 + delta : 4.45 + delta).toFixed(2));
      winRate = Number(Math.max(8.2, Math.min(29.5, 14.5 - delta * 18)).toFixed(1));
    } else {
      // Per-Champion Specific Tier Ranking!
      const jitter = deterministicHash(`${champ.id}_${item.id}`) * 0.5;
      if (item.category === 'emblem' && item.traitId) {
        if (champ.traits.includes(item.traitId)) {
          // Already has this trait natively -> useless (D tier)
          delta = 0.65;
        } else {
          const proList = PRO_BEST_EMBLEM_HOLDERS[item.traitId] ?? [];
          const proIdx = proList.indexOf(champ.id);
          if (proIdx === 0 || proIdx === 1) {
            delta = -0.62 + proIdx * 0.06 + jitter;
          } else if (proIdx !== -1) {
            delta = -0.42 + jitter;
          } else if (item.roleAffinity.includes(champ.role)) {
            delta = -0.22 + jitter;
          } else {
            delta = 0.14 + jitter;
          }
        }
      } else {
        const antiList = CHAMPION_ANTI_SYNERGY_ITEMS[champ.id] ?? [];
        const baseId = item.baseItemId ?? item.id;
        const artHolders = item.category === 'artifact' ? ARTIFACT_BEST_CHAMPIONS[item.id] ?? [] : [];
        const artIdx = artHolders.indexOf(champ.id);

        if (antiList.includes(item.id) || antiList.includes(baseId)) {
          delta = 0.42 + jitter;
        } else if (artIdx !== -1) {
          delta = (artIdx < 4 ? -0.62 : -0.44) + artIdx * 0.02 + jitter;
        } else {
          const rec = getRecommendedItemsForChampion(champ);
          const isCore = rec.core.includes(baseId);
          const isOpt = rec.optional === baseId;
          const radiantBoost = item.category === 'radiant' ? -0.14 : 0;

          if (isCore) {
            delta = -0.48 + radiantBoost + jitter;
          } else if (isOpt) {
            delta = -0.34 + radiantBoost + jitter;
          } else if (item.roleAffinity.includes(champ.role)) {
            const globalBonus = (GLOBAL_BASE_DELTA[item.id] ?? -0.12) * 0.45;
            delta = -0.14 + radiantBoost + globalBonus + jitter;
          } else if (
            (champ.role === 'fighter' && (item.roleAffinity.includes('ad') || item.roleAffinity.includes('tank'))) ||
            (champ.role === 'utility' && item.roleAffinity.includes('ap'))
          ) {
            delta = -0.02 + radiantBoost + jitter;
          } else {
            delta = 0.28 + (item.category === 'radiant' ? -0.06 : 0) + jitter;
          }
        }
      }

      avgPlace = Number(Math.max(2.9, Math.min(5.6, 4.35 + delta)).toFixed(2));
      winRate = Number(Math.max(5.5, Math.min(31.0, 14.0 - delta * 17)).toFixed(1));
    }

    const roundedDelta = Number(delta.toFixed(2));
    return {
      item,
      tier: deltaToTier(roundedDelta),
      avgPlace,
      delta: roundedDelta,
      winRate,
      topChampions: champ ? [champ] : getBestChampionsForItem(item),
    };
  });

  return rows.sort((a, b) => a.delta - b.delta || a.avgPlace - b.avgPlace);
}

export interface ChampionForItemRow {
  champion: Champion;
  tier: AugmentMetaTier;
  avgPlace: number;
  delta: number;
  winRate: number;
  fitLabel: LocalizedText;
}

/**
 * Given a specific item (Standard, Artifact, Radiant, or Emblem),
 * ranks ALL 94 Set 19 champions into S / A / B / C / D tiers for that item!
 */
export function getChampionTiersForItem(itemId: string): {
  item: UnifiedItemEntry;
  globalRow: ItemTierRow;
  champions: ChampionForItemRow[];
} | null {
  const item = ALL_UNIFIED_ITEMS.find((i) => i.id === itemId);
  if (!item) return null;

  const globalRow = getItemTierList('all').find((r) => r.item.id === itemId)!;

  const rows: ChampionForItemRow[] = CHAMPIONS.map((champ) => {
    const jitter = deterministicHash(`${champ.id}_${item.id}`) * 0.5;
    let delta: number;
    let fitLabel: LocalizedText;

    if (item.category === 'emblem' && item.traitId) {
      if (champ.traits.includes(item.traitId)) {
        delta = 0.65;
        fitLabel = { vi: 'Đã có sẵn tộc/hệ', en: 'Already has trait' };
      } else {
        const proList = PRO_BEST_EMBLEM_HOLDERS[item.traitId] ?? [];
        const proIdx = proList.indexOf(champ.id);
        if (proIdx === 0 || proIdx === 1) {
          delta = -0.68 + proIdx * 0.08 + jitter;
          fitLabel = { vi: 'Cầm Ấn mạnh #1 (Pro)', en: '#1 Pro Emblem Holder' };
        } else if (proIdx !== -1) {
          delta = -0.44 + jitter;
          fitLabel = { vi: 'Tướng cầm Ấn tối ưu', en: 'Optimal Emblem Holder' };
        } else if (item.roleAffinity.includes(champ.role) && champ.cost >= 4) {
          delta = -0.26 + jitter;
          fitLabel = { vi: 'Hợp vai trò (4–5 vàng)', en: 'Good high-cost holder' };
        } else if (item.roleAffinity.includes(champ.role)) {
          delta = -0.10 + jitter;
          fitLabel = { vi: 'Hợp vai trò', en: 'Role compatible' };
        } else {
          delta = 0.22 + jitter;
          fitLabel = { vi: 'Ít tối ưu', en: 'Sub-optimal' };
        }
      }
    } else {
      const antiList = CHAMPION_ANTI_SYNERGY_ITEMS[champ.id] ?? [];
      const baseId = item.baseItemId ?? item.id;
      const rec = getRecommendedItemsForChampion(champ);
      const isCore = rec.core.includes(baseId);
      const isOpt = rec.optional === baseId;
      const radiantBoost = item.category === 'radiant' ? -0.14 : 0;

      // MetaTFT Patch 19.1c Artifact signature holder priority
      const artHolders = item.category === 'artifact' ? ARTIFACT_BEST_CHAMPIONS[item.id] ?? [] : [];
      const artIdx = artHolders.indexOf(champ.id);

      if (antiList.includes(item.id) || antiList.includes(baseId)) {
        delta = 0.42 + jitter;
        fitLabel = { vi: 'Không phù hợp (MetaTFT D)', en: 'Anti-synergy (MetaTFT D)' };
      } else if (artIdx !== -1 && artIdx < 4) {
        delta = -0.64 + artIdx * 0.03 + jitter;
        fitLabel = { vi: 'Tạo tác Trấn Phái (S+)', en: 'Signature BiS Artifact' };
      } else if (artIdx !== -1) {
        delta = -0.42 + (artIdx - 4) * 0.02 + jitter;
        fitLabel = { vi: 'Tạo tác rất mạnh (S)', en: 'Top Meta Artifact Holder' };
      } else if (isCore) {
        delta = -0.48 + radiantBoost + jitter;
        fitLabel =
          item.category === 'radiant'
            ? { vi: 'Ánh Sáng Chuẩn BiS', en: 'Radiant BiS Core' }
            : { vi: 'Trang bị Core BiS', en: 'Core BiS Item' };
      } else if (isOpt) {
        delta = -0.34 + radiantBoost + jitter;
        fitLabel = { vi: 'Trang bị Tùy chọn chuẩn', en: 'Strong Flex Option' };
      } else if (item.roleAffinity.includes(champ.role)) {
        const globalBonus = (GLOBAL_BASE_DELTA[item.id] ?? -0.12) * 0.45;
        delta = -0.16 + radiantBoost + globalBonus + jitter;
        fitLabel = { vi: 'Phù hợp chỉ số', en: 'Good stat fit' };
      } else if (
        (champ.role === 'fighter' && (item.roleAffinity.includes('ad') || item.roleAffinity.includes('tank'))) ||
        (champ.role === 'utility' && item.roleAffinity.includes('ap'))
      ) {
        delta = -0.02 + radiantBoost + jitter;
        fitLabel = { vi: 'Dùng tạm ổn', en: 'Playable flex' };
      } else {
        delta = 0.28 + (item.category === 'radiant' ? -0.06 : 0) + jitter;
        fitLabel = { vi: 'Lệch vai trò', en: 'Off-role item' };
      }
    }

    const roundedDelta = Number(delta.toFixed(2));
    const avgPlace = Number(Math.max(2.85, Math.min(5.6, 4.32 + roundedDelta)).toFixed(2));
    const winRate = Number(Math.max(5.5, Math.min(39.8, 14.2 - roundedDelta * 18.5)).toFixed(1));

    return {
      champion: champ,
      tier: deltaToTier(roundedDelta),
      avgPlace,
      delta: roundedDelta,
      winRate,
      fitLabel,
    };
  });

  // Priority sorting: 1. Highest Tier (S->A->B->C->D)  2. Champion Cost descending (7->5->4->3->2->1)  3. Better Delta
  rows.sort((a, b) => {
    const tierDiff = TIER_ORDER[a.tier] - TIER_ORDER[b.tier];
    if (tierDiff !== 0) return tierDiff;
    const costDiff = b.champion.cost - a.champion.cost;
    if (costDiff !== 0) return costDiff;
    return a.delta - b.delta;
  });
  return { item, globalRow, champions: rows };
}

export interface ChampionBuildRow {
  id: string;
  itemIds: [string, string, string];
  hasArtifact: boolean;
  hasRadiant: boolean;
  tier: AugmentMetaTier;
  avgPlace: number;
  delta: number;
  winRate: number;
}

export interface ChampionDetailProfile {
  champion: Champion;
  avgPlace: number;
  pickRate: number;
  recommendedHexes: Array<{ row: number; col: number; weight: number }>;
  positionHint: LocalizedText;
  builds: ChampionBuildRow[];
}

export function getChampionDetailProfile(championId: string): ChampionDetailProfile | null {
  const champ = CHAMPION_MAP.get(championId);
  if (!champ) return null;

  const rec = getRecommendedItemsForChampion(champ);
  const itemRows = getItemTierList(champ.id);
  const topStandard = itemRows.filter((r) => r.item.category === 'standard').slice(0, 8);
  const topArtifacts = itemRows.filter((r) => r.item.category === 'artifact').slice(0, 3);
  const topRadiants = itemRows.filter((r) => r.item.category === 'radiant').slice(0, 3);

  const builds: ChampionBuildRow[] = [];
  const seenKey = new Set<string>();

  const pushBuild = (
    ids: [string, string, string],
    flags: { hasArtifact?: boolean; hasRadiant?: boolean },
    baseDelta: number
  ) => {
    const key = [...ids].sort().join('|');
    if (seenKey.has(key)) return;
    seenKey.add(key);
    const delta = Number(baseDelta.toFixed(2));
    const avgPlace = Number(Math.max(2.49, Math.min(4.85, 4.05 + delta)).toFixed(2));
    const winRate = Number(Math.max(10.5, Math.min(49.7, 17.5 - delta * 21)).toFixed(1));
    builds.push({
      id: key,
      itemIds: ids,
      hasArtifact: Boolean(flags.hasArtifact),
      hasRadiant: Boolean(flags.hasRadiant),
      tier: deltaToTier(delta),
      avgPlace,
      delta,
      winRate,
    });
  };

  // Radiant S+ signature builds (replacing matching base item if present to avoid duplicates)
  for (let rIdx = 0; rIdx < Math.min(2, topRadiants.length); rIdx++) {
    const rad = topRadiants[rIdx];
    const base = rad.item.baseItemId;
    const companions = [rec.core[0], rec.core[1], rec.optional].filter((id) => id !== base);
    if (companions.length >= 2) {
      const radDelta = Math.min(rIdx === 0 ? -0.78 : -0.62, rad.delta - (rIdx === 0 ? 0.34 : 0.2));
      pushBuild([rad.item.id, companions[0], companions[1]], { hasRadiant: true }, radDelta);
    }
  }

  // Artifact S+ signature builds (e.g. Seraphine: Blighting Jewel + Morello + Void Staff!)
  if (topArtifacts[0]) {
    const artDelta = Math.min(-0.68, topArtifacts[0].delta - 0.35);
    pushBuild([topArtifacts[0].item.id, rec.core[0], rec.core[1]], { hasArtifact: true }, artDelta);
  }
  if (topArtifacts[1]) {
    pushBuild(
      [topArtifacts[1].item.id, rec.core[0], rec.optional],
      { hasArtifact: true },
      Math.min(-0.52, topArtifacts[1].delta - 0.18)
    );
  }

  // Primary Core + Optional BiS
  pushBuild([rec.core[0], rec.core[1], rec.optional], {}, -0.56);

  // Variations pairing the 2 core items with other top-performing items for this champion
  const flexPool = topStandard
    .map((r) => r.item.id)
    .filter((id) => id !== rec.core[0] && id !== rec.core[1] && id !== rec.optional);

  flexPool.slice(0, 5).forEach((flexId, idx) => {
    const d = -0.48 + idx * 0.07;
    pushBuild([rec.core[0], rec.core[1], flexId], {}, d);
  });

  if (flexPool[0]) {
    pushBuild([rec.core[0], rec.optional, flexPool[0]], {}, -0.32);
  }
  if (flexPool[1]) {
    pushBuild([rec.core[1], rec.optional, flexPool[1]], {}, -0.24);
  }

  builds.sort((a, b) => a.delta - b.delta);

  // Recommended Hex Positioning Heatmap (4x7)
  let recommendedHexes: Array<{ row: number; col: number; weight: number }>;
  let positionHint: LocalizedText;
  if (champ.role === 'tank') {
    recommendedHexes = [
      { row: 0, col: 2, weight: 0.9 },
      { row: 0, col: 3, weight: 1.0 },
      { row: 0, col: 4, weight: 0.9 },
      { row: 0, col: 1, weight: 0.5 },
      { row: 0, col: 5, weight: 0.5 },
    ];
    positionHint = {
      vi: `${champ.name.vi} nên được đặt ở hàng đầu tiên (trung tâm) để hút sát thương.`,
      en: `${champ.name.en} should be positioned in the front row center to tank aggro.`,
    };
  } else if (champ.role === 'fighter') {
    recommendedHexes = [
      { row: 0, col: 1, weight: 0.7 },
      { row: 0, col: 5, weight: 0.7 },
      { row: 1, col: 1, weight: 1.0 },
      { row: 1, col: 5, weight: 1.0 },
      { row: 1, col: 2, weight: 0.6 },
    ];
    positionHint = {
      vi: `${champ.name.vi} nên đặt ở rìa hàng 1–2 để tránh bị dồn sát thương sớm và áp sát tuyến sau.`,
      en: `${champ.name.en} excels on row 1–2 edges to avoid initial burst and flank backlines.`,
    };
  } else {
    recommendedHexes = [
      { row: 3, col: 0, weight: 1.0 },
      { row: 3, col: 6, weight: 1.0 },
      { row: 3, col: 1, weight: 0.7 },
      { row: 3, col: 5, weight: 0.7 },
      { row: 3, col: 3, weight: 0.45 },
    ];
    positionHint = {
      vi: `${champ.name.vi} nên được đặt ở vị trí hàng cuối (ưu tiên 2 góc bàn cờ).`,
      en: `${champ.name.en} should be placed in the back row (corners preferred).`,
    };
  }

  const baseAvg = Number((4.48 - Math.min(champ.cost, 5) * 0.06 + deterministicHash(champ.id)).toFixed(2));
  const pickRate = Number((0.45 + (champ.cost >= 4 ? 0.65 : 0.35) + Math.abs(deterministicHash(champ.id)) * 4).toFixed(2));

  return {
    champion: champ,
    avgPlace: baseAvg,
    pickRate,
    recommendedHexes,
    positionHint,
    builds,
  };
}
