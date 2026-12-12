import type { ActiveSynergy, BoardUnit, Champion, EmblemItem, Trait } from '../types/tft';

export function calculateSynergies(
  units: BoardUnit[],
  golemEmblems: string[],
  championMap: Map<string, Champion>,
  traitMap: Map<string, Trait>,
  emblemByIdMap: Map<string, EmblemItem>
): ActiveSynergy[] {
  const uniqueChampIds = new Set<string>();
  const traitCounts = new Map<string, number>();
  const emblemCounts = new Map<string, number>();

  for (const unit of units) {
    const champ = championMap.get(unit.championId);
    if (!champ) continue;

    // Traits from unique champion species
    if (!uniqueChampIds.has(champ.id)) {
      uniqueChampIds.add(champ.id);
      for (const tid of champ.traits) {
        traitCounts.set(tid, (traitCounts.get(tid) ?? 0) + 1);
      }
    }

    // Emblems equipped on this unit (only count if champion does not inherently have that trait)
    const unitAppliedEmblems = new Set<string>();
    for (const itemId of unit.items) {
      const emb = emblemByIdMap.get(itemId);
      if (!emb) continue;
      if (champ.traits.includes(emb.traitId) || unitAppliedEmblems.has(emb.traitId)) {
        continue;
      }
      unitAppliedEmblems.add(emb.traitId);
      traitCounts.set(emb.traitId, (traitCounts.get(emb.traitId) ?? 0) + 1);
      emblemCounts.set(emb.traitId, (emblemCounts.get(emb.traitId) ?? 0) + 1);
    }
  }

  // Emblems on Golem / Dummy (always count)
  for (const tid of golemEmblems) {
    if (!traitMap.has(tid)) continue;
    traitCounts.set(tid, (traitCounts.get(tid) ?? 0) + 1);
    emblemCounts.set(tid, (emblemCounts.get(tid) ?? 0) + 1);
  }

  const results: ActiveSynergy[] = [];
  for (const [tid, count] of traitCounts.entries()) {
    const trait = traitMap.get(tid);
    if (!trait) continue;

    let activeBreakpoint = null;
    let nextBreakpoint = null;

    for (const bp of trait.breakpoints) {
      if (count >= bp.minUnits) {
        activeBreakpoint = bp;
      } else if (!nextBreakpoint) {
        nextBreakpoint = bp;
      }
    }

    results.push({
      trait,
      count,
      activeBreakpoint,
      nextBreakpoint,
      style: activeBreakpoint ? activeBreakpoint.style : 0,
      fromEmblems: emblemCounts.get(tid) ?? 0,
    });
  }

  // Sort: highest style first, then active over inactive, then highest count
  return results.sort((a, b) => {
    const aActive = a.activeBreakpoint ? 1 : 0;
    const bActive = b.activeBreakpoint ? 1 : 0;
    if (bActive !== aActive) return bActive - aActive;
    if (b.style !== a.style) return b.style - a.style;
    if (b.count !== a.count) return b.count - a.count;
    return a.trait.name.en.localeCompare(b.trait.name.en);
  });
}

export function getStyleBadgeClasses(style: number): string {
  switch (style) {
    case 5: // Prismatic / Chromatic
      return 'bg-gradient-to-r from-sky-500/30 via-fuchsia-500/30 to-amber-400/30 border-fuchsia-400 text-fuchsia-100 shadow-sm shadow-fuchsia-500/20';
    case 4: // Gold
      return 'bg-amber-500/20 border-amber-400/80 text-amber-200';
    case 3: // Silver
      return 'bg-slate-300/20 border-slate-300/70 text-slate-100';
    case 6: // Unique / 5-cost solo
      return 'bg-orange-500/25 border-orange-400 text-orange-200';
    case 1: // Bronze
      return 'bg-amber-900/35 border-amber-700/80 text-amber-300';
    default: // Inactive
      return 'bg-slate-800/70 border-slate-700/80 text-slate-400';
  }
}

export function getCostBorderClass(cost: number): string {
  switch (cost) {
    case 1:
      return 'border-slate-400';
    case 2:
      return 'border-emerald-400';
    case 3:
      return 'border-sky-400';
    case 4:
      return 'border-fuchsia-400';
    case 5:
      return 'border-amber-400';
    default:
      return 'border-rose-400';
  }
}

export function getCostBgClass(cost: number): string {
  switch (cost) {
    case 1:
      return 'bg-slate-600';
    case 2:
      return 'bg-emerald-600';
    case 3:
      return 'bg-sky-600';
    case 4:
      return 'bg-fuchsia-600';
    case 5:
      return 'bg-amber-500';
    default:
      return 'bg-gradient-to-r from-sky-500 via-fuchsia-500 to-amber-400';
  }
}
