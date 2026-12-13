import type { Augment, BoardUnit, LocalizedText, MetaComp } from '../types/tft';
import {
  CHAMPIONS,
  CHAMPION_MAP,
  EMBLEM_BY_ID_MAP,
  META_COMPS,
  TRAIT_MAP,
} from '../data/set19';
import { SET19_AUGMENTS as AUGMENTS } from '../data/set19/augments';
import { getRecommendedItemsForChampion } from '../data/set19/recommendedItems';
import { calculateSynergies } from './synergyCalc';

export interface AugmentCompRecommendation {
  comp: MetaComp;
  score: number;
  matchPercent: number;
  reasons: LocalizedText[];
  grantedTraitEmblems: string[];
  mentionedChampionIds: string[];
  isDynamicHeroBoard?: boolean;
}

/**
 * Builds a tailored 8-unit board centered on specific Hero-Augment champion(s)
 * and optionally harmonizes with any other selected augments' traits.
 */
function buildDynamicHeroComp(
  heroAug: Augment,
  mentionedChampIds: string[],
  allSelectedAugs: Augment[]
): AugmentCompRecommendation | null {
  const coreChamps = mentionedChampIds
    .map((id) => CHAMPION_MAP.get(id))
    .filter((c): c is NonNullable<typeof c> => Boolean(c));

  if (coreChamps.length === 0) return null;

  const focusTraits = new Set<string>();
  for (const c of coreChamps) {
    for (const tid of c.traits) focusTraits.add(tid);
  }
  for (const aug of allSelectedAugs) {
    for (const tid of aug.associatedTraits) focusTraits.add(tid);
  }

  const chosenIds: string[] = coreChamps.map((c) => c.id);
  const pool = CHAMPIONS.filter((c) => c.cost <= 5 && !chosenIds.includes(c.id));

  while (chosenIds.length < 8) {
    let bestId: string | null = null;
    let bestScore = -Infinity;

    for (const cand of pool) {
      if (chosenIds.includes(cand.id)) continue;
      const trialIds = [...chosenIds, cand.id];
      const tempUnits: BoardUnit[] = trialIds.map((cid, i) => ({
        championId: cid,
        row: 0,
        col: i % 7,
        stars: 2,
        items: [],
      }));
      const syns = calculateSynergies(tempUnits, [], CHAMPION_MAP, TRAIT_MAP, EMBLEM_BY_ID_MAP);

      let score = 0;
      for (const s of syns) {
        if (s.activeBreakpoint) {
          score += s.style * 22 + (focusTraits.has(s.trait.id) ? 38 : 8);
        } else if (focusTraits.has(s.trait.id)) {
          score += s.count * 10;
        }
      }
      const directOverlap = cand.traits.filter((t) => focusTraits.has(t)).length;
      score += directOverlap * 24 + Math.min(cand.cost, 5) * 2.5;

      if (score > bestScore) {
        bestScore = score;
        bestId = cand.id;
      }
    }

    if (!bestId) break;
    chosenIds.push(bestId);
  }

  const frontline: string[] = [];
  const midline: string[] = [];
  const backline: string[] = [];
  for (const cid of chosenIds) {
    const c = CHAMPION_MAP.get(cid);
    if (!c) continue;
    if (c.role === 'tank') frontline.push(cid);
    else if (c.role === 'fighter') midline.push(cid);
    else backline.push(cid);
  }

  const units: BoardUnit[] = [];
  const placeRow = (ids: string[], row: number) => {
    const startCol = Math.max(0, Math.floor((7 - ids.length) / 2));
    ids.forEach((cid, idx) => {
      let r = row;
      let col = Math.min(6, startCol + idx);
      while (units.some((u) => u.row === r && u.col === col)) {
        col = (col + 1) % 7;
        if (col === 0) r = (r + 1) % 4;
      }
      const isHero = mentionedChampIds.includes(cid);
      const champObj = CHAMPION_MAP.get(cid);
      const rec = isHero && champObj ? getRecommendedItemsForChampion(champObj) : null;
      units.push({
        championId: cid,
        row: r,
        col,
        stars: isHero && (champObj?.cost ?? 4) <= 3 ? 3 : 2,
        items: rec ? [...rec.core, rec.optional] : [],
      });
    });
  };
  placeRow(frontline, 0);
  placeRow(midline, 1);
  placeRow(backline, 3);

  const heroNamesEn = coreChamps.map((c) => c.name.en).join(' & ');
  const heroNamesVi = coreChamps.map((c) => c.name.vi).join(' & ');

  const dynamicComp: MetaComp = {
    id: `hero_${heroAug.id}`,
    name: {
      en: `Hero Augment: ${heroNamesEn}`,
      vi: `Đội hình Nâng Cấp Tướng: ${heroNamesVi}`,
    },
    tier: 'S',
    playstyle: coreChamps.some((c) => c.cost <= 2) ? 'reroll' : 'fast8',
    difficulty: 'medium',
    description: {
      en: `Optimized 8-unit board built around ${heroNamesEn} to maximize "${heroAug.name.en}".`,
      vi: `Đội hình 8 tướng tối ưu xoay quanh ${heroNamesVi} để phát huy tối đa sức mạnh lõi "${heroAug.name.vi}".`,
    },
    coreTraits: [...focusTraits],
    units,
    carryIds: mentionedChampIds,
    recommendedAugmentTags: heroAug.tags ?? ['combat', 'trait'],
    preferredEmblems: [...focusTraits],
    earlyTips: {
      en: `Prioritize 3-starring or itemizing ${heroNamesEn} early and activate their core traits.`,
      vi: `Ưu tiên lắp đủ đồ chuẩn cho ${heroNamesVi} sớm và kích hoạt tối đa các tộc/hệ xoay quanh tướng này.`,
    },
  };

  return {
    comp: dynamicComp,
    score: 260,
    matchPercent: 99,
    reasons: [
      {
        en: `"${heroAug.name.en}" directly transforms/empowers ${heroNamesEn} — custom board built around them.`,
        vi: `Lõi "${heroAug.name.vi}" cường hóa trực tiếp ${heroNamesVi} — khung bài được dựng riêng quanh bộ tướng này.`,
      },
    ],
    grantedTraitEmblems: [],
    mentionedChampionIds: mentionedChampIds,
    isDynamicHeroBoard: true,
  };
}

const SPECIAL_AUGMENT_COMPS: Record<string, AugmentCompRecommendation[]> = {
  DA_DoubleTrouble: [
    {
      comp: {
        id: 'special_dt_draven_trickshot',
        name: {
          en: 'Draven Trickshot — Double Trouble (Lv7 Reroll)',
          vi: 'Draven Xạ Thuật Sư — Cặp Đôi Hoàn Cảnh (Cấp 7)',
        },
        tier: 'S',
        playstyle: 'reroll',
        damageType: 'ad',
        rerollCost: 3,
        difficulty: 'medium',
        description: {
          en: 'Signature Double Trouble Lv7 Reroll board fielding pairs of Draven, Kai\'Sa, and Amumu (3★ + 2★ copies) alongside Twisted Fate & Vayne for 4 Trickshot.',
          vi: 'Bài chuẩn Cặp Đôi Hoàn Cảnh Reroll Cấp 7: triển khai bộ đôi Draven (3★ + 2★), Kai\'Sa (3★ + 2★), Amumu (3★ + 2★) kết hợp Twisted Fate & Vayne kích 4 Xạ Thuật Sư.',
        },
        coreTraits: ['trickshot', 'emo', 'tango'],
        carryIds: ['draven', 'kaisa', 'amumu'],
        recommendedAugmentTags: ['reroll', 'combat', 'item'],
        preferredEmblems: ['trickshot', 'illbeats', 'juggernaut'],
        earlyTips: {
          en: 'Slow-roll at Level 7 to 3-star Draven, Kai\'Sa, and Amumu — Double Trouble automatically grants the extra 2-star copy of each!',
          vi: 'Slow-roll ở Cấp 7 lên 3 sao Draven, Kai\'Sa và Amumu — lõi Cặp Đôi Hoàn Cảnh tự tặng thêm bản sao 2 sao để đặt song song trên bàn!',
        },
        units: [
          { championId: 'amumu', row: 0, col: 2, stars: 3, items: ['crownguard', 'gargoyle', 'redemption'] },
          { championId: 'amumu', row: 0, col: 4, stars: 2, items: [] },
          { championId: 'draven', row: 3, col: 0, stars: 3, items: ['infinity_edge', 'shojin', 'guardbreaker'] },
          { championId: 'draven', row: 3, col: 1, stars: 2, items: [] },
          { championId: 'kaisa', row: 3, col: 5, stars: 3, items: ['guinsoo', 'gunblade', 'last_whisper'] },
          { championId: 'kaisa', row: 3, col: 6, stars: 2, items: [] },
          { championId: 'twisted_fate', row: 3, col: 3, stars: 2, items: [] },
          { championId: 'vayne', row: 3, col: 2, stars: 2, items: [] },
        ],
      },
      score: 300,
      matchPercent: 99,
      reasons: [
        {
          en: 'Fields exact 2-copy pairs of Draven, Kai\'Sa & Amumu (3★ + 2★) to maximize Double Trouble stats.',
          vi: 'Triển khai đúng 3 cặp đôi Draven, Kai\'Sa & Amumu (3★ + 2★) tận dụng tối đa 30% SMCK/SMPT & 30 Giáp/Kháng Phép từ Cặp Đôi Hoàn Cảnh.',
        },
      ],
      grantedTraitEmblems: [],
      mentionedChampionIds: ['draven', 'kaisa', 'amumu'],
      isDynamicHeroBoard: true,
    },
    {
      comp: {
        id: 'special_dt_ashe_beachpop',
        name: {
          en: 'Ashe & Renekton — Double Trouble (Lv6 Reroll)',
          vi: 'Ashe & Renekton — Cặp Đôi Hoàn Cảnh (Cấp 6)',
        },
        tier: 'A',
        playstyle: 'reroll',
        damageType: 'ad',
        rerollCost: 2,
        difficulty: 'easy',
        description: {
          en: 'Double Trouble Lv6 Reroll pairing 2x Ashe, 2x Renekton, and 2x Syndra around Beach Pop instruments.',
          vi: 'Bài Cặp Đôi Hoàn Cảnh Reroll Cấp 6: đặt song song 2 Ashe, 2 Renekton và 2 Syndra quanh nhạc cụ Beach Pop.',
        },
        coreTraits: ['beach_pop', 'swiftstriker', 'frontman'],
        carryIds: ['ashe', 'renekton', 'syndra'],
        recommendedAugmentTags: ['reroll', 'combat', 'item'],
        preferredEmblems: ['beach_pop', 'swiftstriker', 'juggernaut'],
        earlyTips: {
          en: 'Unlock Ashe early, then slow-roll at Level 6 for Ashe 3★ + Renekton 3★ and field both copies.',
          vi: 'Mở khóa Ashe sớm rồi slow-roll ở Cấp 6 lên Ashe 3★ + Renekton 3★ để nhận bản sao 2 sao đặt lên bàn.',
        },
        units: [
          { championId: 'renekton', row: 0, col: 2, stars: 3, items: ['warmogs', 'gargoyle', 'sunfire'] },
          { championId: 'renekton', row: 0, col: 4, stars: 2, items: [] },
          { championId: 'zac', row: 0, col: 3, stars: 2, items: ['evenshroud'] },
          { championId: 'ashe', row: 3, col: 6, stars: 3, items: ['guinsoo', 'infinity_edge', 'last_whisper'] },
          { championId: 'ashe', row: 3, col: 5, stars: 2, items: [] },
          { championId: 'syndra', row: 3, col: 0, stars: 3, items: ['shojin', 'morello', 'jeweled_gauntlet'] },
          { championId: 'syndra', row: 3, col: 1, stars: 2, items: [] },
          { championId: 'taliyah', row: 3, col: 3, stars: 2, items: [] },
        ],
      },
      score: 270,
      matchPercent: 95,
      reasons: [
        {
          en: 'Pairs 2x Ashe, 2x Renekton & 2x Syndra (3★ + 2★) for strong Lv6 Double Trouble tempo.',
          vi: 'Đặt song song cặp đôi Ashe, Renekton & Syndra (3★ + 2★) cực khỏe ở Cấp 6.',
        },
      ],
      grantedTraitEmblems: [],
      mentionedChampionIds: ['ashe', 'renekton', 'syndra'],
      isDynamicHeroBoard: true,
    },
  ],
};

export function recommendCompsForAugments(selectedAugmentIds: string[]): AugmentCompRecommendation[] {
  if (selectedAugmentIds.length === 0) return [];

  const selected = selectedAugmentIds
    .map((id) => AUGMENTS.find((a) => a.id === id))
    .filter((a): a is Augment => Boolean(a));

  if (selected.length === 0) return [];

  const dynamicHeroBoards: AugmentCompRecommendation[] = [];

  for (const aug of selected) {
    if (SPECIAL_AUGMENT_COMPS[aug.id]) {
      dynamicHeroBoards.push(...SPECIAL_AUGMENT_COMPS[aug.id]);
    }
    const mentioned = aug.profile?.mentionedChampions ?? [];
    if (mentioned.length > 0 && aug.profile?.isHeroAugment) {
      const heroBoard = buildDynamicHeroComp(aug, mentioned, selected);
      if (heroBoard) dynamicHeroBoards.push(heroBoard);
    }
  }

  const results: AugmentCompRecommendation[] = META_COMPS.map((comp) => {
    let score = comp.tier === 'S' ? 10 : 5;
    const reasons: LocalizedText[] = [];
    const grantedTraitEmblems: string[] = [];
    const compUnitIds = comp.units.map((u) => u.championId);
    const matchedChamps: string[] = [];

    for (const aug of selected) {
      const profile = aug.profile;
      const mentioned = profile?.mentionedChampions ?? [];

      // 1. Direct Champion / Hero Augment match
      if (mentioned.length > 0) {
        const present = mentioned.filter((cid) => compUnitIds.includes(cid));
        if (present.length > 0) {
          score += present.length * 95;
          matchedChamps.push(...present);
          const namesVi = present.map((id) => CHAMPION_MAP.get(id)?.name.vi ?? id).join(', ');
          const namesEn = present.map((id) => CHAMPION_MAP.get(id)?.name.en ?? id).join(', ');
          reasons.push({
            en: `Fields ${namesEn}, directly buffed by "${aug.name.en}".`,
            vi: `Có sẵn ${namesVi} — nhận hiệu ứng trực tiếp từ "${aug.name.vi}".`,
          });
        } else if (profile?.isHeroAugment) {
          score -= 55;
        }
      }

      // 2. Direct Trait match (from all 50 Set 19 traits)
      for (const tid of aug.associatedTraits) {
        const trait = TRAIT_MAP.get(tid);
        if (comp.coreTraits.includes(tid)) {
          score += 55;
          if (profile?.grantsEmblem) grantedTraitEmblems.push(tid);
          reasons.push({
            en: `"${aug.name.en}" directly empowers core trait ${trait?.name.en ?? tid}.`,
            vi: `"${aug.name.vi}" trực tiếp cường hóa tộc/hệ chủ đạo ${trait?.name.vi ?? tid}.`,
          });
        } else if (comp.preferredEmblems.includes(tid)) {
          score += 32;
          if (profile?.grantsEmblem) grantedTraitEmblems.push(tid);
          reasons.push({
            en: `"${aug.name.en}" adds strong splash trait ${trait?.name.en ?? tid}.`,
            vi: `"${aug.name.vi}" bổ sung tộc/hệ kẹp rất hợp là ${trait?.name.vi ?? tid}.`,
          });
        } else {
          // Check if comp has at least 2 units with this trait
          const unitTraitCount = comp.units.filter((u) =>
            CHAMPION_MAP.get(u.championId)?.traits.includes(tid)
          ).length;
          if (unitTraitCount >= 2) {
            score += 24;
            reasons.push({
              en: `Comp fields ${unitTraitCount} ${trait?.name.en ?? tid} units that benefit from "${aug.name.en}".`,
              vi: `Đội hình có ${unitTraitCount} tướng ${trait?.name.vi ?? tid} tận dụng tốt "${aug.name.vi}".`,
            });
          }
        }
      }

      // 3. Damage Type Match (AD / AP / Tank / Hybrid)
      const dmg = profile?.damageFocus ?? 'none';
      if (dmg !== 'none' && comp.damageType) {
        if (dmg === comp.damageType) {
          score += 28;
          const labelVi = dmg === 'ad' ? 'SMCK / Tốc Đánh' : dmg === 'ap' ? 'SMPT / Năng Lượng' : dmg === 'tank' ? 'Chống chịu / Lá chắn' : 'Sát thương hỗn hợp';
          const labelEn = dmg === 'ad' ? 'AD / Attack Speed' : dmg === 'ap' ? 'AP / Mana' : dmg === 'tank' ? 'Frontline / Shields' : 'Hybrid damage';
          reasons.push({
            en: `"${aug.name.en}" matches this comp's ${labelEn} scaling.`,
            vi: `"${aug.name.vi}" khớp hoàn hảo với hướng sát thương ${labelVi} của bài này.`,
          });
        } else if (comp.damageType === 'hybrid' && (dmg === 'ad' || dmg === 'ap')) {
          score += 18;
        } else if (dmg === 'hybrid' && (comp.damageType === 'ad' || comp.damageType === 'ap')) {
          score += 16;
        } else if ((dmg === 'ad' && comp.damageType === 'ap') || (dmg === 'ap' && comp.damageType === 'ad')) {
          score -= 10;
        }
      }

      // 4. Tempo & Playstyle Match (Reroll 1-2 / Reroll 3 / Fast 8 / Fast 9 / Win-streak / Loss-streak)
      const tempo = profile?.tempoFocus ?? 'flex';
      if (tempo === 'reroll_low' && comp.playstyle === 'reroll' && (comp.rerollCost === 1 || comp.rerollCost === 2)) {
        score += 36;
        reasons.push({
          en: `"${aug.name.en}" accelerates low-cost 3-star reroll tempo.`,
          vi: `"${aug.name.vi}" tối ưu cực mạnh nhịp độ Reroll tướng 1–2 vàng lên 3 sao.`,
        });
      } else if (tempo === 'reroll_mid' && comp.playstyle === 'reroll' && comp.rerollCost === 3) {
        score += 36;
        reasons.push({
          en: `"${aug.name.en}" spikes Level 7 3-cost reroll power.`,
          vi: `"${aug.name.vi}" tăng tốc cực mạnh nhịp Reroll tướng 3 vàng ở Cấp 7.`,
        });
      } else if ((tempo === 'reroll_low' || tempo === 'reroll_mid') && comp.playstyle === 'reroll') {
        score += 24;
      } else if (tempo === 'fast9' && comp.playstyle === 'fast9') {
        score += 38;
        reasons.push({
          en: `"${aug.name.en}" enables pushing Level 9–10 for high-cost capstones.`,
          vi: `"${aug.name.vi}" giúp đẩy thẳng Cấp 9–10 để chốt bài tướng 5–7 vàng.`,
        });
      } else if (tempo === 'fast8' && (comp.playstyle === 'fast8' || comp.playstyle === 'fast9')) {
        score += 28;
        reasons.push({
          en: `"${aug.name.en}" fuels gold/XP to hit your ${comp.playstyle.toUpperCase()} spike safely.`,
          vi: `"${aug.name.vi}" hỗ trợ vàng/XP lên cấp nhanh cho khung bài ${comp.playstyle.toUpperCase()}.`,
        });
      } else if (tempo === 'lossstreak' && comp.streakPref === 'lossstreak') {
        score += 38;
        reasons.push({
          en: `"${aug.name.en}" synergizes with controlled loss-streak cashout (Heartsteel / B-Side).`,
          vi: `"${aug.name.vi}" kết hợp cực mượt với lối đánh chuỗi thua nổ hũ / tích Bling.`,
        });
      } else if (tempo === 'winstreak' && comp.streakPref === 'winstreak') {
        score += 22;
      }

      // 5. Emblem / Item / Econ bonuses
      if (profile?.grantsEmblem && aug.associatedTraits.length === 0) {
        score += comp.playstyle === 'flex' ? 34 : comp.preferredEmblems.length >= 3 ? 20 : 12;
        if (comp.playstyle === 'flex') {
          reasons.push({
            en: `"${aug.name.en}" grants flexible Emblems — ideal for Jazz / Multi-Trait scaling.`,
            vi: `"${aug.name.vi}" cho Ấn linh hoạt — cực hợp với lối đánh Jazz / Đa Tộc Hệ.`,
          });
        }
      }
      if (profile?.grantsItems && comp.recommendedAugmentTags.includes('item')) {
        score += 14;
      }
      if (profile?.grantsEcon && comp.recommendedAugmentTags.includes('econ')) {
        score += 12;
      }
    }

    if (reasons.length === 0) {
      reasons.push({
        en: 'Strong patch meta comp compatible with flexible combat and item augments.',
        vi: 'Đội hình meta ổn định, dễ kết hợp với các lõi giao tranh và trang bị đa dụng.',
      });
    }

    // Deduplicate identical reasons
    const uniqueReasons: LocalizedText[] = [];
    const seen = new Set<string>();
    for (const r of reasons) {
      if (!seen.has(r.en)) {
        seen.add(r.en);
        uniqueReasons.push(r);
      }
    }

    return {
      comp,
      score,
      matchPercent: 0,
      reasons: uniqueReasons.slice(0, 3),
      grantedTraitEmblems: [...new Set(grantedTraitEmblems)],
      mentionedChampionIds: [...new Set(matchedChamps)],
    };
  });

  const combined = [...dynamicHeroBoards, ...results].sort((a, b) => b.score - a.score);
  const maxScore = Math.max(combined[0]?.score ?? 1, 60);

  return combined.map((r) => ({
    ...r,
    matchPercent: r.isDynamicHeroBoard
      ? 99
      : Math.min(98, Math.max(42, Math.round((Math.max(r.score, 10) / maxScore) * 96))),
  }));
}
