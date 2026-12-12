import type { ActiveSynergy, BoardUnit, Champion, LocalizedText } from '../types/tft';
import {
  CHAMPIONS,
  CHAMPION_MAP,
  EMBLEM_BY_ID_MAP,
  EMBLEM_BY_TRAIT_MAP,
  META_COMPS,
  TRAIT_MAP,
  UNLOCKABLE_CHAMPIONS,
} from '../data/set19';
import { calculateSynergies } from './synergyCalc';
import { PRO_BEST_EMBLEM_HOLDERS, PRO_EMBLEM_COMPS } from '../data/set19/proEmblemComps';

export interface EmblemAssignment {
  traitId: string;
  emblemId: string;
  holderChampionId: string | null; // null if Golem mode
}

export interface FlexibleBoardResult {
  id: string;
  source: 'pro' | 'meta' | 'dynamic';
  sourceNote?: string;
  title: LocalizedText;
  summary: LocalizedText;
  score: number;
  units: BoardUnit[];
  golemEmblems: string[];
  synergies: ActiveSynergy[];
  emblemAssignments: EmblemAssignment[];
  unlockSynergies: Champion[];
  usedEmblemsCount: number;
  totalEmblemsCount: number;
}

export interface FlexibleSolverOutput {
  results: FlexibleBoardResult[];
  computeMs: number;
}

function getStyleWeight(style: number): number {
  switch (style) {
    case 5:
      return 135; // Prismatic
    case 4:
      return 70; // Gold
    case 3:
      return 36; // Silver
    case 6:
      return 18; // Unique
    case 1:
      return 16; // Bronze
    default:
      return 0;
  }
}

function autoPositionUnits(champIds: string[]): BoardUnit[] {
  const frontline: string[] = [];
  const midline: string[] = [];
  const backline: string[] = [];

  for (const id of champIds) {
    const c = CHAMPION_MAP.get(id);
    if (!c) continue;
    if (c.role === 'tank') frontline.push(id);
    else if (c.role === 'fighter') midline.push(id);
    else backline.push(id);
  }

  const units: BoardUnit[] = [];
  const placeRow = (ids: string[], row: number) => {
    const startCol = Math.max(0, Math.floor((7 - ids.length) / 2));
    ids.forEach((cid, idx) => {
      const col = Math.min(6, startCol + idx);
      // Avoid collision
      let finalRow = row;
      let finalCol = col;
      while (units.some((u) => u.row === finalRow && u.col === finalCol)) {
        finalCol = (finalCol + 1) % 7;
        if (finalCol === col) finalRow = (finalRow + 1) % 4;
      }
      units.push({ championId: cid, row: finalRow, col: finalCol, stars: 2, items: [] });
    });
  };

  placeRow(frontline, 0);
  placeRow(midline, 1);
  placeRow(backline, 3);
  return units;
}

function assignEmblemsToBoard(
  units: BoardUnit[],
  emblemTraitIds: string[],
  mode: 'item' | 'golem'
): { units: BoardUnit[]; golemEmblems: string[]; assignments: EmblemAssignment[] } {
  const cloned = units.map((u) => ({ ...u, items: [...u.items] }));

  if (mode === 'golem') {
    return {
      units: cloned,
      golemEmblems: [...emblemTraitIds],
      assignments: emblemTraitIds.map((tid) => ({
        traitId: tid,
        emblemId: EMBLEM_BY_TRAIT_MAP.get(tid)?.id ?? `emblem_${tid}`,
        holderChampionId: null,
      })),
    };
  }

  const assignments: EmblemAssignment[] = [];
  const leftoverGolem: string[] = [];

  for (const tid of emblemTraitIds) {
    const emb = EMBLEM_BY_TRAIT_MAP.get(tid);
    const embId = emb?.id ?? `emblem_${tid}`;

    // Find best unit on board that does NOT already have trait `tid`, has <3 items, and doesn't already hold this emblem
    const candidates = cloned
      .map((u) => ({ unit: u, champ: CHAMPION_MAP.get(u.championId) }))
      .filter(({ unit, champ }) => {
        if (!champ) return false;
        if (champ.traits.includes(tid)) return false;
        if (unit.items.length >= 3) return false;
        if (unit.items.includes(embId)) return false;
        return true;
      })
      .sort((a, b) => {
        // 1. Prioritize Challenger / Pro Best Emblem Holders first!
        const proList = PRO_BEST_EMBLEM_HOLDERS[tid] ?? [];
        const aProIdx = proList.indexOf(a.unit.championId);
        const bProIdx = proList.indexOf(b.unit.championId);
        if (aProIdx !== -1 || bProIdx !== -1) {
          if (aProIdx === -1) return 1;
          if (bProIdx === -1) return -1;
          return aProIdx - bProIdx;
        }
        // 2. Fallback: Prefer higher-cost carries/tanks with fewer items
        const costDiff = (b.champ?.cost ?? 1) - (a.champ?.cost ?? 1);
        if (costDiff !== 0) return costDiff;
        return a.unit.items.length - b.unit.items.length;
      });

    if (candidates.length > 0) {
      const chosen = candidates[0];
      chosen.unit.items.push(embId);
      assignments.push({
        traitId: tid,
        emblemId: embId,
        holderChampionId: chosen.unit.championId,
      });
    } else {
      leftoverGolem.push(tid);
      assignments.push({
        traitId: tid,
        emblemId: embId,
        holderChampionId: null,
      });
    }
  }

  return { units: cloned, golemEmblems: leftoverGolem, assignments };
}

function evaluateBoard(
  champIds: string[],
  emblemTraitIds: string[],
  focusTraitSet: Set<string>
): { score: number; synergies: ActiveSynergy[]; usedEmblemsCount: number } {
  const tempUnits: BoardUnit[] = champIds.map((cid, i) => ({
    championId: cid,
    row: Math.floor(i / 7),
    col: i % 7,
    stars: 2,
    items: [],
  }));
  const synergies = calculateSynergies(
    tempUnits,
    emblemTraitIds,
    CHAMPION_MAP,
    TRAIT_MAP,
    EMBLEM_BY_ID_MAP
  );

  let score = 0;
  let activeCount = 0;
  let inactiveCount = 0;
  let usedEmblemsCount = 0;

  for (const s of synergies) {
    if (s.activeBreakpoint) {
      activeCount++;
      score += getStyleWeight(s.style);
      if (s.fromEmblems > 0) {
        usedEmblemsCount += s.fromEmblems;
        // Big bonus when an emblem actively contributes to a breakpoint
        score += s.fromEmblems * 28;
        if (s.style >= 4) score += 35; // Gold/Prismatic emblem spike
      }
      if (focusTraitSet.has(s.trait.id)) {
        score += 18;
      }
    } else {
      inactiveCount++;
      score -= 4; // Mild penalty for wasted traits
    }
  }

  // Jazz synergy bonus for many active non-unique traits
  const jazzSyn = synergies.find((s) => s.trait.id === 'jazz' && s.activeBreakpoint);
  if (jazzSyn) {
    score += activeCount * 9;
  }

  // Team balance (frontline + backline + unit quality)
  let tanks = 0;
  let carries = 0;
  let costSum = 0;

  for (const cid of champIds) {
    const c = CHAMPION_MAP.get(cid);
    if (!c) continue;
    costSum += Math.min(c.cost, 5);
    if (c.role === 'tank' || c.role === 'fighter') tanks++;
    if (c.role === 'ad' || c.role === 'ap') carries++;
  }

  if (tanks >= 2) score += 22;
  else if (tanks === 1) score += 8;
  else score -= 18;

  if (carries >= 2) score += 22;
  else if (carries === 1) score += 10;
  else score -= 18;

  score += costSum * 2.5;
  score -= Math.max(0, inactiveCount - 3) * 3;

  return { score, synergies, usedEmblemsCount };
}

function detectUnlockSynergies(
  units: BoardUnit[],
  synergies: ActiveSynergy[],
  emblemTraitIds: string[]
): Champion[] {
  const activeTraitMap = new Map(
    synergies.filter((s) => s.activeBreakpoint).map((s) => [s.trait.id, s.count])
  );
  const emblemSet = new Set(emblemTraitIds);
  const onBoardIds = new Set(units.map((u) => u.championId));

  const matched: Champion[] = [];
  for (const champ of UNLOCKABLE_CHAMPIONS) {
    if (onBoardIds.has(champ.id)) {
      matched.push(champ);
      continue;
    }
    // Check if an emblem trait directly helps unlock a trait-gated unlockable
    const helpsTrait = champ.traits.some(
      (tid) => emblemSet.has(tid) && (activeTraitMap.get(tid) ?? 0) >= 3
    );
    if (helpsTrait) {
      matched.push(champ);
    }
  }
  return matched.slice(0, 4);
}

function runDynamicSolver(
  emblemTraitIds: string[],
  mode: 'item' | 'golem',
  targetLevel: number,
  lockedChampionIds: string[],
  strategy: 'vertical' | 'bridge'
): FlexibleBoardResult | null {
  const safeCount = Math.max(3, Math.min(15, targetLevel));
  const pool = CHAMPIONS.filter((c) => c.cost <= 5); // Exclude 2-slot Baron & Lv10 Sona from base solver
  const selectedIds: string[] = [...new Set(lockedChampionIds)].slice(0, safeCount);
  const uniqueEmblemTraits = [...new Set(emblemTraitIds)];
  const focusTraitSet =
    strategy === 'vertical'
      ? new Set([uniqueEmblemTraits[0]])
      : new Set(uniqueEmblemTraits);

  // Seed with best bridging champions if board is empty
  if (selectedIds.length === 0) {
    const scoredSeeds = pool
      .map((c) => {
        const emblemOverlap = c.traits.filter((t) => focusTraitSet.has(t)).length;
        const allOverlap = c.traits.filter((t) => uniqueEmblemTraits.includes(t)).length;
        return {
          id: c.id,
          seedScore: emblemOverlap * 30 + allOverlap * 18 + (c.cost === 4 ? 14 : c.cost === 3 ? 10 : c.cost * 2),
        };
      })
      .sort((a, b) => b.seedScore - a.seedScore);

    if (scoredSeeds[0]) selectedIds.push(scoredSeeds[0].id);
  }

  // Greedy build up to safeCount
  while (selectedIds.length < safeCount) {
    let bestCandidate: string | null = null;
    let bestScore = -Infinity;

    for (const c of pool) {
      if (selectedIds.includes(c.id)) continue;
      // Fast pre-filter: in bridge mode, prefer units sharing at least 1 trait with emblems or existing board
      const trial = [...selectedIds, c.id];
      const { score } = evaluateBoard(trial, emblemTraitIds, focusTraitSet);
      if (score > bestScore) {
        bestScore = score;
        bestCandidate = c.id;
      }
    }

    if (!bestCandidate) break;
    selectedIds.push(bestCandidate);
  }

  // 1-Pass Local Swap Refinement (unlocked units only)
  const lockedSet = new Set(lockedChampionIds);
  let currentEval = evaluateBoard(selectedIds, emblemTraitIds, focusTraitSet);

  for (let i = 0; i < selectedIds.length; i++) {
    if (lockedSet.has(selectedIds[i])) continue;
    let bestSwapId = selectedIds[i];
    let bestSwapScore = currentEval.score;

    for (const c of pool) {
      if (selectedIds.includes(c.id)) continue;
      const trial = [...selectedIds];
      trial[i] = c.id;
      const ev = evaluateBoard(trial, emblemTraitIds, focusTraitSet);
      if (ev.score > bestSwapScore + 2) {
        bestSwapScore = ev.score;
        bestSwapId = c.id;
      }
    }

    if (bestSwapId !== selectedIds[i]) {
      selectedIds[i] = bestSwapId;
      currentEval = evaluateBoard(selectedIds, emblemTraitIds, focusTraitSet);
    }
  }

  const baseUnits = autoPositionUnits(selectedIds);
  const { units, golemEmblems, assignments } = assignEmblemsToBoard(
    baseUnits,
    emblemTraitIds,
    mode
  );
  const finalSynergies = calculateSynergies(
    units,
    golemEmblems,
    CHAMPION_MAP,
    TRAIT_MAP,
    EMBLEM_BY_ID_MAP
  );

  const topTraits = finalSynergies
    .filter((s) => s.activeBreakpoint)
    .slice(0, 2)
    .map((s) => `${s.count} ${s.trait.name.en}`)
    .join(' + ');

  const topTraitsVi = finalSynergies
    .filter((s) => s.activeBreakpoint)
    .slice(0, 2)
    .map((s) => `${s.count} ${s.trait.name.vi}`)
    .join(' + ');

  const unlockSynergies = detectUnlockSynergies(units, finalSynergies, emblemTraitIds);

  return {
    id: `dynamic_${strategy}_${selectedIds.join('_')}`,
    source: 'dynamic',
    title: {
      en: strategy === 'vertical' ? `Vertical Flex: ${topTraits}` : `Hybrid Bridge: ${topTraits}`,
      vi: strategy === 'vertical' ? `Đội hình Dọc: ${topTraitsVi}` : `Đội hình Cầu Nối: ${topTraitsVi}`,
    },
    summary: {
      en: `Dynamically optimized ${safeCount}-unit board utilizing ${currentEval.usedEmblemsCount}/${emblemTraitIds.length} emblems with balanced frontline & carries.`,
      vi: `Khung bài ${safeCount} tướng tự tối ưu tận dụng ${currentEval.usedEmblemsCount}/${emblemTraitIds.length} Ấn, cân bằng chống chịu và sát thương.`,
    },
    score: Math.round(currentEval.score),
    units,
    golemEmblems,
    synergies: finalSynergies,
    emblemAssignments: assignments,
    unlockSynergies,
    usedEmblemsCount: currentEval.usedEmblemsCount,
    totalEmblemsCount: emblemTraitIds.length,
  };
}

function adjustUnitsToCount(
  baseUnits: BoardUnit[],
  targetCount: number,
  emblemTraitIds: string[],
  emblemSet: Set<string>
): BoardUnit[] {
  const safeCount = Math.max(3, Math.min(15, targetCount));
  const units = baseUnits.map((u) => ({ ...u, items: [...u.items] }));

  if (units.length > safeCount) {
    return units.slice(0, safeCount);
  }

  const existingIds = new Set(units.map((u) => u.championId));
  while (units.length < safeCount) {
    const bestFlex = CHAMPIONS.filter(
      (c) => c.cost >= 3 && c.cost <= 5 && !existingIds.has(c.id)
    )
      .map((c) => {
        const ev = evaluateBoard([...existingIds, c.id], emblemTraitIds, emblemSet);
        return { champ: c, score: ev.score };
      })
      .sort((a, b) => b.score - a.score)[0];

    if (!bestFlex) break;
    existingIds.add(bestFlex.champ.id);
    // Find an unoccupied hex cell
    let row = bestFlex.champ.role === 'tank' ? 0 : bestFlex.champ.role === 'fighter' ? 1 : 3;
    let col = 0;
    outer: for (let rOffset = 0; rOffset < 4; rOffset++) {
      const r = (row + rOffset) % 4;
      for (let c = 0; c < 7; c++) {
        if (!units.some((u) => u.row === r && u.col === c)) {
          row = r;
          col = c;
          break outer;
        }
      }
    }
    units.push({
      championId: bestFlex.champ.id,
      row,
      col,
      stars: 2,
      items: [],
    });
  }
  return units;
}

export function solveFlexibleBoards(
  emblemTraitIds: string[],
  mode: 'item' | 'golem',
  targetLevel: number,
  lockedChampionIds: string[] = []
): FlexibleSolverOutput {
  const t0 = performance.now();
  if (emblemTraitIds.length === 0) {
    return { results: [], computeMs: 0 };
  }

  const safeTargetCount = Math.max(3, Math.min(15, targetLevel));
  const results: FlexibleBoardResult[] = [];
  const emblemSet = new Set(emblemTraitIds);

  // === TIER 0: PRO / CHALLENGER EMBLEM SIGNATURE COMPS ===
  for (const proComp of PRO_EMBLEM_COMPS) {
    const compUnitIds = proComp.units.map((u) => u.championId);
    if (lockedChampionIds.length > 0 && !lockedChampionIds.every((lid) => compUnitIds.includes(lid))) {
      continue;
    }

    const reqMatched = proComp.requiredEmblems.filter((tid) => emblemSet.has(tid)).length;
    if (reqMatched === 0) continue;
    const bonusMatched = proComp.bonusEmblems.filter((tid) => emblemSet.has(tid)).length;

    const unitsForLevel = adjustUnitsToCount(proComp.units, safeTargetCount, emblemTraitIds, emblemSet);

    const { units, golemEmblems, assignments } = assignEmblemsToBoard(
      unitsForLevel,
      emblemTraitIds,
      mode
    );
    const synergies = calculateSynergies(
      units,
      golemEmblems,
      CHAMPION_MAP,
      TRAIT_MAP,
      EMBLEM_BY_ID_MAP
    );
    const ev = evaluateBoard(
      units.map((u) => u.championId),
      emblemTraitIds,
      emblemSet
    );
    const unlockSynergies = detectUnlockSynergies(units, synergies, emblemTraitIds);

    results.push({
      id: `pro_${proComp.id}`,
      source: 'pro',
      sourceNote: proComp.sourceNote,
      title: proComp.name,
      summary: proComp.proAnalysis,
      score: Math.round(ev.score + reqMatched * 48 + bonusMatched * 24 + 30),
      units,
      golemEmblems,
      synergies,
      emblemAssignments: assignments,
      unlockSynergies,
      usedEmblemsCount: ev.usedEmblemsCount,
      totalEmblemsCount: emblemTraitIds.length,
    });
  }

  // === TIER 1: META COMP MATCHING ===
  for (const comp of META_COMPS) {
    const compUnitIds = comp.units.map((u) => u.championId);
    // Respect locked champions if user specified them
    const matchesLocked = lockedChampionIds.every((lid) => compUnitIds.includes(lid));
    if (lockedChampionIds.length > 0 && !matchesLocked) continue;

    // Check emblem relevance to this meta comp
    let relevantCount = 0;
    for (const tid of emblemTraitIds) {
      if (comp.coreTraits.includes(tid) || comp.preferredEmblems.includes(tid)) {
        relevantCount++;
      }
    }
    if (relevantCount === 0) continue;

    // Adjust comp to requested champion count (3..15)
    const unitsForLevel = adjustUnitsToCount(comp.units, safeTargetCount, emblemTraitIds, emblemSet);

    const { units, golemEmblems, assignments } = assignEmblemsToBoard(
      unitsForLevel,
      emblemTraitIds,
      mode
    );
    const synergies = calculateSynergies(
      units,
      golemEmblems,
      CHAMPION_MAP,
      TRAIT_MAP,
      EMBLEM_BY_ID_MAP
    );
    const ev = evaluateBoard(
      units.map((u) => u.championId),
      emblemTraitIds,
      emblemSet
    );
    const unlockSynergies = detectUnlockSynergies(units, synergies, emblemTraitIds);

    results.push({
      id: `meta_${comp.id}`,
      source: 'meta',
      title: comp.name,
      summary: {
        en: `Meta ${comp.tier}-tier comp upgraded with ${relevantCount}/${emblemTraitIds.length} matching emblem(s).`,
        vi: `Đội hình Meta hạng ${comp.tier} được nâng cấp sức mạnh với ${relevantCount}/${emblemTraitIds.length} Ấn phù hợp.`,
      },
      score: Math.round(ev.score + relevantCount * 22 + (comp.tier === 'S' ? 15 : 6)),
      units,
      golemEmblems,
      synergies,
      emblemAssignments: assignments,
      unlockSynergies,
      usedEmblemsCount: ev.usedEmblemsCount,
      totalEmblemsCount: emblemTraitIds.length,
    });
  }

  // === TIER 2: DYNAMIC BOARD SOLVER ===
  const bridgeBoard = runDynamicSolver(
    emblemTraitIds,
    mode,
    targetLevel,
    lockedChampionIds,
    'bridge'
  );
  if (bridgeBoard) results.push(bridgeBoard);

  if (new Set(emblemTraitIds).size >= 2) {
    const verticalBoard = runDynamicSolver(
      emblemTraitIds,
      mode,
      targetLevel,
      lockedChampionIds,
      'vertical'
    );
    if (
      verticalBoard &&
      (!bridgeBoard ||
        verticalBoard.units
          .map((u) => u.championId)
          .sort()
          .join(',') !==
          bridgeBoard.units
            .map((u) => u.championId)
            .sort()
            .join(','))
    ) {
      results.push(verticalBoard);
    }
  }

  results.sort((a, b) => b.score - a.score);
  const computeMs = Math.max(1, Math.round(performance.now() - t0));

  return {
    results: results.slice(0, 5),
    computeMs,
  };
}
