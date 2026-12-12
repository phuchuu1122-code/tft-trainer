import type { BoardUnit, LocalizedText } from '../../types/tft';

/**
 * Challenger / Pro-verified Best Emblem Holders per trait (Patch 19.1).
 * Flexible Solver prioritizes these champions when assigning unit emblems!
 */
export const PRO_BEST_EMBLEM_HOLDERS: Record<string, string[]> = {
  pentakill: ['nunu', 'mel', 'vi', 'smeech', 'nidalee', 'dr_mundo'],
  ionic_spark: ['mel', 'dr_mundo', 'rell', 'miss_fortune', 'rakan'],
  kda: ['seraphine', 'mel', 'rakan', 'nidalee', 'miss_fortune', 'sona'],
  classical: ['zeri', 'rakan', 'dr_mundo', 'garen', 'mel', 'sona'],
  heartsteel: ['dr_mundo', 'zeri', 'nunu', 'rakan', 'smeech', 'janna'],
  true_damage: ['smeech', 'zeri', 'vayne', 'aphelios', 'miss_fortune'],
  beach_pop: ['dr_mundo', 'rakan', 'janna', 'zeri', 'miss_fortune'],
  frontman: ['dr_mundo', 'yorick', 'rakan', 'rell', 'leona'],
  choreographer: ['alune', 'mel', 'zac', 'janna', 'seraphine'],
  slayer: ['vayne', 'jhin', 'aphelios', 'zeri', 'nunu', 'yorick'],
  swiftstriker: ['jhin', 'vayne', 'miss_fortune', 'draven', 'gwen'],
  arcanist: ['ahri', 'aurora', 'alune', 'seraphine', 'taliyah', 'sona'],
  bodyguard: ['dr_mundo', 'nunu', 'thresh', 'mordekaiser', 'rakan'],
  juggernaut: ['dr_mundo', 'thresh', 'nunu', 'mordekaiser', 'rakan'],
  renegade: ['ahri', 'viego', 'yone', 'yasuo', 'gwen'],
  jazz: ['miss_fortune', 'zeri', 'rakan', 'dr_mundo', 'sona'],
  rock: ['yone', 'yasuo', 'vi', 'aphelios', 'dr_mundo'],
  illbeats: ['graves', 'vayne', 'zeri', 'rakan', 'dr_mundo'],
  hitmaker: ['aphelios', 'zeri', 'jhin', 'vayne', 'kayle'],
  manager: ['rakan', 'sona', 'janna', 'thresh', 'mel'],
};

export interface ProEmblemComp {
  id: string;
  requiredEmblems: string[]; // traitIds that trigger this signature pro comp
  bonusEmblems: string[]; // extra emblems that make it even stronger
  tier: 'S+' | 'S';
  sourceNote: string;
  name: LocalizedText;
  proAnalysis: LocalizedText;
  units: BoardUnit[];
}

export const PRO_EMBLEM_COMPS: ProEmblemComp[] = [
  {
    id: 'pro_pentakill_nunu',
    requiredEmblems: ['pentakill'],
    bonusEmblems: ['frontman', 'juggernaut', 'slayer'],
    tier: 'S+',
    sourceNote: 'MetaTFT / EUW Challenger',
    name: {
      en: '7 Pentakill Nunu & Mordekaiser (Pro Emblem)',
      vi: '7 Pentakill Nunu & Mordekaiser (Giáo Án Cao Thủ)',
    },
    proAnalysis: {
      en: 'Challenger stats rank Nunu & Willump #1 Pentakill Emblem holder: damage reduction + execution turns Nunu into an unkillable Disco-Pentakill carry.',
      vi: 'Thống kê Cao Thủ xếp Nunu & Willump cầm Ấn Pentakill mạnh #1: giảm sát thương + kết liễu biến Nunu thành cỗ xe tăng bất tử kết hợp Disco.',
    },
    units: [
      { championId: 'nunu', row: 0, col: 3, stars: 2, items: ['warmogs', 'gargoyle'] },
      { championId: 'mordekaiser', row: 0, col: 2, stars: 2, items: ['crownguard', 'redemption'] },
      { championId: 'yorick', row: 0, col: 4, stars: 2, items: ['bloodthirster', 'steraks'] },
      { championId: 'olaf', row: 0, col: 1, stars: 2, items: [] },
      { championId: 'viego', row: 1, col: 5, stars: 2, items: ['bloodthirster', 'titans', 'edge_of_night'] },
      { championId: 'gnar', row: 1, col: 0, stars: 2, items: [] },
      { championId: 'karthus', row: 3, col: 1, stars: 2, items: ['shojin', 'jeweled_gauntlet'] },
      { championId: 'kayle', row: 3, col: 6, stars: 2, items: ['guinsoo', 'guardbreaker'] },
    ],
  },
  {
    id: 'pro_ionic_mel_mundo',
    requiredEmblems: ['ionic_spark'],
    bonusEmblems: ['arcanist', 'frontman', 'renegade'],
    tier: 'S+',
    sourceNote: 'MetaTFT / NA Challenger',
    name: {
      en: '7/9 Ionic Spark Mel & Dr. Mundo (Pro Emblem)',
      vi: '7/9 Ionic Spark Mel & Dr. Mundo (Giáo Án Cao Thủ)',
    },
    proAnalysis: {
      en: 'Put Ionic Spark Emblem on Mel or Dr. Mundo to reach 7–9 Ionic Spark effortlessly while adding R&B shields and Record Mogul infinite HP frontline.',
      vi: 'Gắn Ấn Ionic Spark cho Mel hoặc Dr. Mundo để lên mốc 7–9 cực mượt, bổ sung lá chắn R&B và dàn chống chịu vô hạn máu từ Hãng Đĩa.',
    },
    units: [
      { championId: 'dr_mundo', row: 0, col: 3, stars: 2, items: ['warmogs', 'gargoyle', 'redemption'] },
      { championId: 'shyvana', row: 0, col: 2, stars: 2, items: ['ionic_spark_item', 'sunfire'] },
      { championId: 'tibbers', row: 0, col: 4, stars: 2, items: [] },
      { championId: 'gwen', row: 1, col: 5, stars: 2, items: ['hoj', 'jeweled_gauntlet', 'edge_of_night'] },
      { championId: 'annie', row: 3, col: 1, stars: 2, items: [] },
      { championId: 'lux', row: 3, col: 2, stars: 2, items: [] },
      { championId: 'mel', row: 3, col: 4, stars: 2, items: ['shojin', 'jeweled_gauntlet'] },
      { championId: 'aurora', row: 3, col: 6, stars: 2, items: ['shojin', 'rabadon', 'morello'] },
    ],
  },
  {
    id: 'pro_classical_vlad_zeri',
    requiredEmblems: ['classical'],
    bonusEmblems: ['swiftstriker', 'frontman', 'arcanist'],
    tier: 'S+',
    sourceNote: 'Sologesang / High-Elo Fast 9',
    name: {
      en: 'Classical Vladimir & Zeri Fast 9 (Pro Emblem)',
      vi: 'Cổ Điển Vladimir & Zeri Fast 9 (Sologesang)',
    },
    proAnalysis: {
      en: 'High-cap Challenger board: Classical Emblem on Zeri or Rakan unlocks 6 Classical ramping Damage Amp for Zeri + Vladimir + Jhin.',
      vi: 'Bài trần sức mạnh cao của Cao Thủ: Ấn Cổ Điển gắn Zeri hoặc Rakan giúp kích 6 Cổ Điển khuếch đại sát thương cực khủng cho Zeri + Vladimir + Jhin.',
    },
    units: [
      { championId: 'thresh', row: 0, col: 3, stars: 2, items: ['crownguard', 'gargoyle', 'redemption'] },
      { championId: 'rakan', row: 0, col: 4, stars: 2, items: ['warmogs', 'sunfire'] },
      { championId: 'nasus', row: 0, col: 2, stars: 2, items: [] },
      { championId: 'renata', row: 3, col: 1, stars: 2, items: [] },
      { championId: 'samira', row: 3, col: 2, stars: 2, items: [] },
      { championId: 'vladimir', row: 3, col: 4, stars: 2, items: ['shojin', 'jeweled_gauntlet', 'bloodthirster'] },
      { championId: 'jhin', row: 3, col: 5, stars: 2, items: ['infinity_edge', 'last_whisper'] },
      { championId: 'zeri', row: 3, col: 6, stars: 2, items: ['guinsoo', 'infinity_edge'] },
    ],
  },
  {
    id: 'pro_choreographer_ahri_alune',
    requiredEmblems: ['choreographer'],
    bonusEmblems: ['arcanist', 'kda', 'manager'],
    tier: 'S+',
    sourceNote: 'Dishsoap / Mobalytics Pro',
    name: {
      en: '6 Choreographer Ahri & Alune Fast 8 (Pro Emblem)',
      vi: '6 Biên Đạo Ahri & Alune Fast 8 (Giáo Án Pro)',
    },
    proAnalysis: {
      en: 'Choreographer Emblem on Alune turns her into a spell-crit AP monster alongside Ahri, letting you drop weak low-cost Choreographers for Zac + Rakan.',
      vi: 'Ấn Biên Đạo gắn cho Alune biến cô thành nguồn sát thương phép chí mạng cực mạnh đi cùng Ahri, bỏ bớt tướng yếu để kẹp Zac + Rakan.',
    },
    units: [
      { championId: 'rakan', row: 0, col: 3, stars: 2, items: ['warmogs', 'crownguard', 'gargoyle'] },
      { championId: 'garen', row: 0, col: 2, stars: 2, items: ['bloodthirster', 'titans'] },
      { championId: 'zac', row: 0, col: 4, stars: 2, items: ['ionic_spark_item'] },
      { championId: 'nidalee', row: 1, col: 5, stars: 2, items: ['hoj', 'edge_of_night'] },
      { championId: 'syndra', row: 3, col: 1, stars: 2, items: [] },
      { championId: 'alune', row: 3, col: 3, stars: 2, items: ['shojin', 'morello'] },
      { championId: 'ahri', row: 3, col: 6, stars: 2, items: ['shojin', 'jeweled_gauntlet', 'nashors'] },
      { championId: 'lulu', row: 3, col: 0, stars: 2, items: [] },
    ],
  },
  {
    id: 'pro_frontman_wall_kayle',
    requiredEmblems: ['frontman'],
    bonusEmblems: ['swiftstriker', 'pentakill', 'classical'],
    tier: 'S+',
    sourceNote: 'Dishsoap S-Tier Emblem Guide',
    name: {
      en: '6 Frontman Wall — Yorick, Thresh & Kayle (Pro Emblem)',
      vi: '6 Hát Chính Bất Tử — Yorick, Thresh & Kayle (S+ Ấn)',
    },
    proAnalysis: {
      en: 'Frontman Emblem is rated S-Tier by Challenger players: 6 Frontman grants massive Max HP and stat-amps Kayle + Jhin standing directly behind.',
      vi: 'Ấn Hát Chính được các Cao Thủ xếp hạng S+: 6 Hát Chính cho lượng Máu khổng lồ và buff trực tiếp chỉ số cho Kayle + Jhin đứng ngay phía sau.',
    },
    units: [
      { championId: 'yorick', row: 0, col: 3, stars: 2, items: ['warmogs', 'bloodthirster'] },
      { championId: 'thresh', row: 0, col: 2, stars: 2, items: ['crownguard', 'gargoyle'] },
      { championId: 'mordekaiser', row: 0, col: 4, stars: 2, items: ['redemption'] },
      { championId: 'nunu', row: 0, col: 1, stars: 2, items: ['sunfire'] },
      { championId: 'swain', row: 0, col: 5, stars: 2, items: ['ionic_spark_item'] },
      { championId: 'galio', row: 0, col: 0, stars: 2, items: [] },
      { championId: 'kayle', row: 1, col: 3, stars: 2, items: ['guinsoo', 'jeweled_gauntlet', 'guardbreaker'] },
      { championId: 'jhin', row: 1, col: 2, stars: 2, items: ['infinity_edge', 'last_whisper'] },
    ],
  },
  {
    id: 'pro_heartsteel_mundo_aphelios',
    requiredEmblems: ['heartsteel'],
    bonusEmblems: ['swiftstriker', 'slayer', 'manager'],
    tier: 'S+',
    sourceNote: 'Challenger Cashout Guide',
    name: {
      en: '7 Heartsteel Dr. Mundo & Aphelios (Pro Emblem)',
      vi: '7 Heartsteel Dr. Mundo & Aphelios (Nổ Hũ Cực Đại)',
    },
    proAnalysis: {
      en: 'Heartsteel Emblem on Dr. Mundo activates 7 Heartsteel + Manager early, accelerating massive Fan Excitement cashouts into 2-star 5-cost boards.',
      vi: 'Ấn Heartsteel trên Dr. Mundo kích sớm 7 Heartsteel + Quản Lý, đẩy tốc độ tích Nhiệt Huyết nổ hũ cực đại để dát vàng đội hình 5 vàng.',
    },
    units: [
      { championId: 'dr_mundo', row: 0, col: 3, stars: 2, items: ['warmogs', 'gargoyle'] },
      { championId: 'ksante', row: 0, col: 2, stars: 2, items: ['protectors_vow'] },
      { championId: 'sett', row: 0, col: 4, stars: 2, items: [] },
      { championId: 'yone', row: 1, col: 5, stars: 2, items: ['bloodthirster', 'titans', 'quicksilver'] },
      { championId: 'kayn', row: 1, col: 1, stars: 2, items: [] },
      { championId: 'ezreal', row: 3, col: 1, stars: 2, items: [] },
      { championId: 'alune', row: 3, col: 3, stars: 2, items: ['shojin', 'morello'] },
      { championId: 'aphelios', row: 3, col: 6, stars: 2, items: ['guinsoo', 'infinity_edge', 'last_whisper'] },
    ],
  },
  {
    id: 'pro_kda_seraphine_ahri',
    requiredEmblems: ['kda'],
    bonusEmblems: ['choreographer', 'arcanist', 'bodyguard'],
    tier: 'S+',
    sourceNote: 'Prismatic K/DA Guide',
    name: {
      en: '7/10 K/DA Seraphine, Ahri & Akali (Pro Emblem)',
      vi: '7/10 K/DA Seraphine, Ahri & Akali (Hướng Kim Cương)',
    },
    proAnalysis: {
      en: 'K/DA Emblem on Seraphine or Rakan accelerates the 21-star Prismatic K/DA quest while doubling K/DA hex stats on your strongest flex unit.',
      vi: 'Ấn K/DA trên Seraphine hoặc Rakan giúp đẩy nhanh nhiệm vụ 21 sao K/DA Kim Cương và nhân đôi chỉ số ô sân khấu cho chủ lực kẹp ngoài.',
    },
    units: [
      { championId: 'leona', row: 0, col: 3, stars: 2, items: ['warmogs', 'bramble', 'dragons_claw'] },
      { championId: 'neeko', row: 0, col: 2, stars: 2, items: [] },
      { championId: 'gragas', row: 0, col: 4, stars: 2, items: [] },
      { championId: 'lillia', row: 0, col: 1, stars: 2, items: [] },
      { championId: 'akali_kda', row: 1, col: 6, stars: 2, items: ['bloodthirster', 'edge_of_night', 'infinity_edge'] },
      { championId: 'kaisa', row: 3, col: 1, stars: 2, items: [] },
      { championId: 'seraphine', row: 3, col: 3, stars: 3, items: ['shojin', 'morello'] },
      { championId: 'ahri', row: 3, col: 5, stars: 2, items: ['blue_buff', 'jeweled_gauntlet', 'nashors'] },
    ],
  },
];
