import type { Champion } from '../../types/tft';

export interface RecommendedBuild {
  core: [string, string];
  optional: string;
}

// Champion-specific Set 19 BiS builds (2 Core + 1 Optional/Flex)
const CHAMPION_BUILDS: Record<string, RecommendedBuild> = {
  // 1-cost
  elise: { core: ['warmogs', 'sunfire'], optional: 'ionic_spark_item' },
  gnar: { core: ['bloodthirster', 'titans'], optional: 'steraks' },
  katarina: { core: ['hoj', 'jeweled_gauntlet'], optional: 'ionic_spark_item' },
  kayn: { core: ['bloodthirster', 'edge_of_night'], optional: 'titans' },
  kennen: { core: ['sunfire', 'warmogs'], optional: 'protectors_vow' },
  kobuko: { core: ['gargoyle', 'warmogs'], optional: 'redemption' },
  lillia: { core: ['warmogs', 'gargoyle'], optional: 'sunfire' },
  neeko: { core: ['warmogs', 'ionic_spark_item'], optional: 'crownguard' },
  olaf: { core: ['bloodthirster', 'titans'], optional: 'steraks' },
  sett: { core: ['warmogs', 'steadfast'], optional: 'evenshroud' },
  taric: { core: ['gargoyle', 'warmogs'], optional: 'redemption' },
  varus: { core: ['shojin', 'infinity_edge'], optional: 'last_whisper' },
  yunara: { core: ['guinsoo', 'infinity_edge'], optional: 'last_whisper' },
  ziggs: { core: ['guinsoo', 'jeweled_gauntlet'], optional: 'guardbreaker' },
  zoe: { core: ['shojin', 'jeweled_gauntlet'], optional: 'nashors' },

  // 2-cost
  annie: { core: ['shojin', 'nashors'], optional: 'jeweled_gauntlet' },
  ashe: { core: ['infinity_edge', 'last_whisper'], optional: 'deathblade' },
  camille: { core: ['bloodthirster', 'titans'], optional: 'steraks' },
  ezreal: { core: ['infinity_edge', 'last_whisper'], optional: 'red_buff' },
  gragas: { core: ['warmogs', 'redemption'], optional: 'gargoyle' },
  illaoi: { core: ['warmogs', 'gargoyle'], optional: 'sunfire' },
  jax: { core: ['bloodthirster', 'titans'], optional: 'quicksilver' },
  karthus: { core: ['shojin', 'jeweled_gauntlet'], optional: 'archangel' },
  lucian: { core: ['shojin', 'infinity_edge'], optional: 'red_buff' },
  lulu: { core: ['shojin', 'archangel'], optional: 'morello' },
  lux: { core: ['shojin', 'jeweled_gauntlet'], optional: 'rabadon' },
  nasus: { core: ['warmogs', 'gargoyle'], optional: 'dragons_claw' },
  qiyana: { core: ['bloodthirster', 'edge_of_night'], optional: 'hoj' },
  renata: { core: ['shojin', 'morello'], optional: 'statikk' },
  renekton: { core: ['warmogs', 'gargoyle'], optional: 'sunfire' },
  samira: { core: ['infinity_edge', 'last_whisper'], optional: 'giant_slayer' },
  seraphine: { core: ['morello', 'statikk'], optional: 'shojin' },
  tristana: { core: ['guinsoo', 'infinity_edge'], optional: 'last_whisper' },

  // 3-cost
  amumu: { core: ['warmogs', 'bramble'], optional: 'dragons_claw' },
  bard: { core: ['guinsoo', 'shojin'], optional: 'gunblade' },
  braum: { core: ['gargoyle', 'warmogs'], optional: 'redemption' },
  briar: { core: ['bloodthirster', 'titans'], optional: 'steraks' },
  draven: { core: ['infinity_edge', 'shojin'], optional: 'last_whisper' },
  ekko: { core: ['crownguard', 'ionic_spark_item'], optional: 'warmogs' },
  evelynn: { core: ['hoj', 'jeweled_gauntlet'], optional: 'edge_of_night' },
  galio: { core: ['gargoyle', 'warmogs'], optional: 'sunfire' },
  ksante: { core: ['warmogs', 'gargoyle'], optional: 'protectors_vow' },
  kaisa: { core: ['shojin', 'infinity_edge'], optional: 'last_whisper' },
  malzahar: { core: ['blue_buff', 'morello'], optional: 'archangel' },
  senna: { core: ['shojin', 'infinity_edge'], optional: 'last_whisper' },
  swain: { core: ['ionic_spark_item', 'warmogs'], optional: 'crownguard' },
  syndra: { core: ['shojin', 'jeweled_gauntlet'], optional: 'morello' },
  tibbers: { core: ['warmogs', 'sunfire'], optional: 'gargoyle' },
  viego: { core: ['bloodthirster', 'titans'], optional: 'edge_of_night' },

  // 4-cost
  ahri: { core: ['shojin', 'jeweled_gauntlet'], optional: 'rabadon' },
  alistar: { core: ['warmogs', 'gargoyle'], optional: 'redemption' },
  alune: { core: ['shojin', 'morello'], optional: 'statikk' },
  aurora: { core: ['shojin', 'morello'], optional: 'statikk' },
  garen: { core: ['warmogs', 'bloodthirster'], optional: 'titans' },
  graves: { core: ['infinity_edge', 'last_whisper'], optional: 'bloodthirster' },
  jhin: { core: ['infinity_edge', 'last_whisper'], optional: 'deathblade' },
  jinx: { core: ['guinsoo', 'infinity_edge'], optional: 'last_whisper' },
  kayle: { core: ['guinsoo', 'jeweled_gauntlet'], optional: 'rabadon' },
  leona: { core: ['warmogs', 'bramble'], optional: 'dragons_claw' },
  locke: { core: ['guinsoo', 'infinity_edge'], optional: 'giant_slayer' },
  mel: { core: ['shojin', 'morello'], optional: 'statikk' },
  shyvana: { core: ['warmogs', 'gargoyle'], optional: 'ionic_spark_item' },
  thresh: { core: ['gargoyle', 'redemption'], optional: 'warmogs' },
  vayne: { core: ['guinsoo', 'runaan'], optional: 'giant_slayer' },
  wukong: { core: ['warmogs', 'gargoyle'], optional: 'steadfast' },
  xayah: { core: ['infinity_edge', 'last_whisper'], optional: 'shojin' },
  yasuo: { core: ['bloodthirster', 'steraks'], optional: 'edge_of_night' },
  yone: { core: ['bloodthirster', 'titans'], optional: 'edge_of_night' },
  yorick: { core: ['bloodthirster', 'steraks'], optional: 'warmogs' },
  yuumi: { core: ['blue_buff', 'morello'], optional: 'archangel' },
  zac: { core: ['warmogs', 'sunfire'], optional: 'evenshroud' },

  // 5-cost
  akali_td: { core: ['bloodthirster', 'edge_of_night'], optional: 'hoj' },
  akali_kda: { core: ['bloodthirster', 'edge_of_night'], optional: 'infinity_edge' },
  aphelios: { core: ['guinsoo', 'runaan'], optional: 'giant_slayer' },
  dr_mundo: { core: ['warmogs', 'gargoyle'], optional: 'redemption' },
  gwen: { core: ['hoj', 'jeweled_gauntlet'], optional: 'ionic_spark_item' },
  janna: { core: ['shojin', 'archangel'], optional: 'morello' },
  lee_sin: { core: ['bloodthirster', 'titans'], optional: 'steraks' },
  miss_fortune: { core: ['shojin', 'infinity_edge'], optional: 'last_whisper' },
  mordekaiser: { core: ['warmogs', 'crownguard'], optional: 'gargoyle' },
  nidalee: { core: ['bloodthirster', 'jeweled_gauntlet'], optional: 'edge_of_night' },
  nunu: { core: ['warmogs', 'gargoyle'], optional: 'dragons_claw' },
  pyke: { core: ['edge_of_night', 'hoj'], optional: 'infinity_edge' },
  rell: { core: ['warmogs', 'protectors_vow'], optional: 'gargoyle' },
  taliyah: { core: ['shojin', 'jeweled_gauntlet'], optional: 'rabadon' },
  teemo: { core: ['jeweled_gauntlet', 'shojin'], optional: 'guardbreaker' },
  twisted_fate: { core: ['guinsoo', 'statikk'], optional: 'morello' },
  vi: { core: ['bloodthirster', 'steraks'], optional: 'titans' },
  vladimir: { core: ['blue_buff', 'morello'], optional: 'rabadon' },
  zeri: { core: ['shojin', 'infinity_edge'], optional: 'last_whisper' },

  // 7-cost
  baron_nashor: { core: ['bloodthirster', 'steraks'], optional: 'infinity_edge' },
  rakan: { core: ['warmogs', 'gargoyle'], optional: 'protectors_vow' },
  smeech: { core: ['bloodthirster', 'steraks'], optional: 'quicksilver' },
  sona: { core: ['shojin', 'archangel'], optional: 'morello' },
};

/**
 * MetaTFT-verified anti-synergy / D-tier trap items per champion
 * (e.g. Ashe already caps AS with Beach Pop + Swiftstriker -> Guinsoo is Tier D on MetaTFT).
 */
export const CHAMPION_ANTI_SYNERGY_ITEMS: Record<string, string[]> = {
  ashe: ['guinsoo', 'DA_GuinsoosRagebladeRadiant', 'blue_buff', 'rabadon', 'archangel', 'jeweled_gauntlet'],
  jhin: ['guinsoo', 'DA_GuinsoosRagebladeRadiant', 'nashors', 'rabadon', 'archangel'],
  seraphine: ['guinsoo', 'DA_GuinsoosRagebladeRadiant', 'infinity_edge', 'last_whisper', 'deathblade', 'runaan', 'bloodthirster'],
  ahri: ['guinsoo', 'infinity_edge', 'last_whisper', 'deathblade', 'runaan'],
  mel: ['guinsoo', 'infinity_edge', 'last_whisper', 'deathblade', 'runaan'],
  malzahar: ['guinsoo', 'infinity_edge', 'last_whisper', 'deathblade', 'runaan'],
  teemo: ['guinsoo', 'infinity_edge', 'last_whisper', 'deathblade', 'runaan'],
  aurora: ['guinsoo', 'infinity_edge', 'last_whisper', 'deathblade', 'runaan'],
  vladimir: ['guinsoo', 'infinity_edge', 'last_whisper', 'deathblade', 'runaan'],
  draven: ['blue_buff', 'rabadon', 'archangel', 'jeweled_gauntlet'],
  vayne: ['blue_buff', 'shojin', 'rabadon', 'archangel'],
  aphelios: ['blue_buff', 'rabadon', 'archangel', 'jeweled_gauntlet'],
  jinx: ['blue_buff', 'rabadon', 'archangel'],
};

export function getRecommendedItemsForChampion(champion: Champion): RecommendedBuild {
  if (CHAMPION_BUILDS[champion.id]) {
    return CHAMPION_BUILDS[champion.id];
  }
  switch (champion.role) {
    case 'tank':
      return { core: ['warmogs', 'gargoyle'], optional: 'redemption' };
    case 'fighter':
      return { core: ['bloodthirster', 'titans'], optional: 'steraks' };
    case 'ad':
      return { core: ['infinity_edge', 'last_whisper'], optional: 'guinsoo' };
    case 'ap':
      return { core: ['shojin', 'jeweled_gauntlet'], optional: 'rabadon' };
    default:
      return { core: ['shojin', 'morello'], optional: 'archangel' };
  }
}
