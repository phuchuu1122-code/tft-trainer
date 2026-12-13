import { useMemo, useState } from 'react';
import { ExternalLink, Search, Sparkles, Trash2, Wand2, X } from 'lucide-react';
import { useAppStore } from '../store/useAppStore';
import { UI_STRINGS, tText } from '../i18n/translations';
import { CHAMPION_MAP, EMBLEM_BY_ID_MAP, TRAIT_MAP, getAnyItemById } from '../data/set19';
import { SET19_AUGMENTS as AUGMENTS } from '../data/set19/augments';
import { recommendCompsForAugments } from '../engine/augmentAdvisor';
import { calculateSynergies } from '../engine/synergyCalc';
import { ChampAvatar } from '../components/ChampAvatar';
import { SynergyBadge } from '../components/SynergyBadge';
import { ItemIcon } from '../components/ItemIcon';
import { CopyTeamCodeButton } from '../components/CopyTeamCodeButton';
import type { AugmentMetaTier, AugmentTier } from '../types/tft';

const TIER_STYLES: Record<AugmentTier, string> = {
  silver: 'border-slate-400/50 bg-slate-800/60 text-slate-200',
  gold: 'border-amber-400/60 bg-amber-950/30 text-amber-200',
  prismatic: 'border-fuchsia-400/70 bg-gradient-to-br from-sky-950/50 via-fuchsia-950/50 to-amber-950/40 text-fuchsia-100',
};

const META_TIER_BADGE: Record<AugmentMetaTier, string> = {
  S: 'bg-rose-500 text-white shadow-sm shadow-rose-500/30',
  A: 'bg-amber-500 text-slate-950',
  B: 'bg-sky-500 text-slate-950',
  C: 'bg-emerald-600 text-white',
  D: 'bg-slate-600 text-slate-200',
};

const META_TIER_ORDER: Record<AugmentMetaTier, number> = {
  S: 0,
  A: 1,
  B: 2,
  C: 3,
  D: 4,
};

export function AugmentsPage() {
  const {
    lang,
    selectedAugmentIds,
    toggleAugment,
    clearAugments,
    loadBoardToBuilder,
    setActiveTab,
  } = useAppStore();

  const [search, setSearch] = useState('');
  const [tierFilter, setTierFilter] = useState<'all' | AugmentTier>('all');
  const [metaTierFilter, setMetaTierFilter] = useState<'all' | AugmentMetaTier>('all');

  const filteredAugments = useMemo(() => {
    const q = search.trim().toLowerCase();
    return AUGMENTS.filter((a) => {
      if (tierFilter !== 'all' && a.tier !== tierFilter) return false;
      if (metaTierFilter !== 'all' && (a.metaTier ?? 'B') !== metaTierFilter) return false;
      if (!q) return true;
      return (
        a.name.en.toLowerCase().includes(q) ||
        a.name.vi.toLowerCase().includes(q) ||
        a.desc.en.toLowerCase().includes(q) ||
        a.desc.vi.toLowerCase().includes(q)
      );
    }).sort((a, b) => {
      const ma = META_TIER_ORDER[a.metaTier ?? 'B'];
      const mb = META_TIER_ORDER[b.metaTier ?? 'B'];
      if (ma !== mb) return ma - mb;
      return tText(a.name, lang).localeCompare(tText(b.name, lang));
    });
  }, [search, tierFilter, metaTierFilter, lang]);

  const recommendations = useMemo(
    () => recommendCompsForAugments(selectedAugmentIds),
    [selectedAugmentIds]
  );

  const selectedAugments = selectedAugmentIds
    .map((id) => AUGMENTS.find((a) => a.id === id))
    .filter((a): a is NonNullable<typeof a> => Boolean(a));

  return (
    <div className="space-y-5">
      <div>
        <h1 className="text-xl sm:text-2xl font-black text-white flex items-center gap-2">
          <Sparkles className="w-6 h-6 text-amber-400" />
          <span>{tText(UI_STRINGS.augments.title, lang)}</span>
        </h1>
        <p className="text-xs sm:text-sm text-slate-400 mt-1">
          {tText(UI_STRINGS.augments.subtitle, lang)}
        </p>
      </div>

      {/* Selected Augment Slots (2-1, 3-2, 4-2) */}
      <section className="rounded-2xl border border-slate-800 bg-slate-900/70 p-4 space-y-3">
        <div className="flex items-center justify-between">
          <span className="text-xs font-extrabold uppercase tracking-wider text-slate-300">
            {tText(UI_STRINGS.augments.selectedAugments, lang)} ({selectedAugments.length}/3)
          </span>
          {selectedAugments.length > 0 && (
            <button
              onClick={clearAugments}
              className="inline-flex items-center gap-1 text-xs text-rose-300 hover:text-rose-200 font-semibold cursor-pointer"
            >
              <Trash2 className="w-3.5 h-3.5" />
              <span>{tText(UI_STRINGS.augments.clearAll, lang)}</span>
            </button>
          )}
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-3 gap-2.5">
          {[0, 1, 2].map((slotIdx) => {
            const aug = selectedAugments[slotIdx];
            const stageLabel = ['2-1', '3-2', '4-2'][slotIdx];
            return (
              <div
                key={slotIdx}
                className={`rounded-xl border p-3 min-h-[72px] flex items-center justify-between gap-2 ${
                  aug ? TIER_STYLES[aug.tier] : 'border-dashed border-slate-700 bg-slate-950/50 text-slate-500'
                }`}
              >
                {aug ? (
                  <>
                    <div className="flex items-center gap-2.5 min-w-0">
                      <img
                        src={aug.icon}
                        alt={aug.name.en}
                        className="w-10 h-10 rounded-lg object-cover border border-white/15 bg-slate-950 shrink-0"
                        loading="lazy"
                      />
                      <div className="min-w-0">
                        <div className="text-[10px] uppercase font-bold opacity-75">
                          Stage {stageLabel} • {tText(UI_STRINGS.augments[aug.tier], lang)}
                        </div>
                        <div className="text-xs font-bold truncate">{tText(aug.name, lang)}</div>
                      </div>
                    </div>
                    <button
                      onClick={() => toggleAugment(aug.id)}
                      className="p-1 rounded-lg bg-black/30 hover:bg-rose-600/60 cursor-pointer"
                    >
                      <X className="w-3.5 h-3.5" />
                    </button>
                  </>
                ) : (
                  <div className="w-full text-center text-xs">
                    Stage {stageLabel} — {lang === 'vi' ? 'Chưa chọn lõi' : 'Empty slot'}
                  </div>
                )}
              </div>
            );
          })}
        </div>
      </section>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-5">
        {/* Left: Augment Picker */}
        <section className="lg:col-span-5 rounded-2xl border border-slate-800 bg-slate-900/60 p-4 space-y-3">
          <div className="flex flex-wrap gap-2">
            <div className="relative flex-1 min-w-[160px]">
              <Search className="w-3.5 h-3.5 text-slate-500 absolute left-3 top-1/2 -translate-y-1/2" />
              <input
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                placeholder={tText(UI_STRINGS.augments.searchAugment, lang)}
                className="w-full pl-8 pr-3 py-1.5 rounded-lg bg-slate-950 border border-slate-800 text-xs text-slate-100 focus:outline-none focus:border-amber-500"
              />
            </div>
            <div className="flex gap-1">
              {(['all', 'silver', 'gold', 'prismatic'] as const).map((tier) => (
                <button
                  key={tier}
                  onClick={() => setTierFilter(tier)}
                  className={`px-2.5 py-1.5 rounded-lg text-[11px] font-bold cursor-pointer ${
                    tierFilter === tier
                      ? 'bg-amber-500 text-slate-950'
                      : 'bg-slate-950 border border-slate-800 text-slate-400 hover:text-white'
                  }`}
                >
                  {tier === 'all'
                    ? tText(UI_STRINGS.augments.allTiers, lang)
                    : tText(UI_STRINGS.augments[tier], lang)}
                </button>
              ))}
            </div>
          </div>

          {/* MetaTFT S / A / B / C / D Tier Filter */}
          <div className="flex flex-wrap items-center gap-1.5">
            <span className="text-[11px] font-bold text-slate-400">Meta Tier:</span>
            <button
              onClick={() => setMetaTierFilter('all')}
              className={`px-2 py-1 rounded-md text-[11px] font-bold cursor-pointer ${
                metaTierFilter === 'all'
                  ? 'bg-sky-600 text-white'
                  : 'bg-slate-950 border border-slate-800 text-slate-400 hover:text-white'
              }`}
            >
              {lang === 'vi' ? 'Tất cả' : 'All'}
            </button>
            {(['S', 'A', 'B', 'C', 'D'] as const).map((mt) => (
              <button
                key={mt}
                onClick={() => setMetaTierFilter(mt)}
                className={`w-7 py-1 rounded-md text-[11px] font-black cursor-pointer transition ${
                  metaTierFilter === mt
                    ? META_TIER_BADGE[mt] + ' ring-2 ring-white/60'
                    : 'bg-slate-950 border border-slate-800 text-slate-300 hover:border-slate-600'
                }`}
              >
                {mt}
              </button>
            ))}
          </div>

          <div className="flex items-center justify-between text-[11px] text-slate-400">
            <span>
              {lang === 'vi'
                ? `Hiển thị ${filteredAugments.length} / ${AUGMENTS.length} nâng cấp Mùa 19`
                : `Showing ${filteredAugments.length} / ${AUGMENTS.length} Set 19 augments`}
            </span>
          </div>

          <div className="space-y-2 max-h-[520px] overflow-y-auto pr-1">
            {filteredAugments.map((aug) => {
              const isSelected = selectedAugmentIds.includes(aug.id);
              return (
                <button
                  key={aug.id}
                  onClick={() => toggleAugment(aug.id)}
                  className={`w-full text-left rounded-xl border p-3 transition cursor-pointer ${
                    isSelected
                      ? 'ring-2 ring-amber-400 ' + TIER_STYLES[aug.tier]
                      : 'bg-slate-950/70 border-slate-800 hover:border-slate-600'
                  }`}
                >
                  <div className="flex items-start gap-2.5">
                    <img
                      src={aug.icon}
                      alt={aug.name.en}
                      loading="lazy"
                      className="w-10 h-10 rounded-lg object-cover border border-white/15 bg-slate-900 shrink-0 mt-0.5"
                    />
                    <div className="min-w-0 flex-1">
                      <div className="flex items-center justify-between gap-2">
                        <div className="flex items-center gap-1.5 min-w-0">
                          <span
                            className={`w-5 h-5 rounded text-[10px] font-black flex items-center justify-center shrink-0 ${
                              META_TIER_BADGE[aug.metaTier ?? 'B']
                            }`}
                            title={`MetaTFT Tier ${aug.metaTier ?? 'B'}`}
                          >
                            {aug.metaTier ?? 'B'}
                          </span>
                          <span className="text-xs font-bold text-white truncate">
                            {tText(aug.name, lang)}
                          </span>
                        </div>
                        <span className="text-[10px] uppercase font-bold px-1.5 py-0.5 rounded bg-black/40 text-slate-300 shrink-0">
                          {tText(UI_STRINGS.augments[aug.tier], lang)}
                        </span>
                      </div>
                      <p className="text-[11px] text-slate-400 mt-1 leading-relaxed">
                        {tText(aug.desc, lang)}
                      </p>
                    </div>
                  </div>
                </button>
              );
            })}
          </div>
        </section>

        {/* Right: Recommended Comps */}
        <section className="lg:col-span-7 space-y-3">
          <h2 className="text-sm font-extrabold uppercase tracking-wider text-slate-300">
            {tText(UI_STRINGS.augments.recommendedComps, lang)}
          </h2>

          {recommendations.length === 0 ? (
            <div className="rounded-2xl border border-dashed border-slate-800 bg-slate-900/40 p-10 text-center text-sm text-slate-400">
              ✨ {tText(UI_STRINGS.augments.pickPrompt, lang)}
            </div>
          ) : (
            <div className="space-y-3">
              {recommendations.slice(0, 5).map(({ comp, matchPercent, reasons, grantedTraitEmblems, mentionedChampionIds, isDynamicHeroBoard }) => {
                const syns = calculateSynergies(
                  comp.units,
                  grantedTraitEmblems,
                  CHAMPION_MAP,
                  TRAIT_MAP,
                  EMBLEM_BY_ID_MAP
                ).filter((s) => s.activeBreakpoint);

                return (
                  <div
                    key={comp.id}
                    className={`rounded-2xl border p-4 space-y-3 ${
                      isDynamicHeroBoard
                        ? 'border-amber-400/60 bg-gradient-to-br from-amber-950/25 via-slate-900 to-slate-900'
                        : 'border-slate-800 bg-slate-900/75'
                    }`}
                  >
                    <div className="flex flex-wrap items-start justify-between gap-2">
                      <div>
                        <div className="flex flex-wrap items-center gap-2">
                          <span className="px-2 py-0.5 rounded-lg bg-emerald-500/20 border border-emerald-400/50 text-emerald-300 text-xs font-black">
                            {matchPercent}% {tText(UI_STRINGS.augments.matchScore, lang)}
                          </span>
                          {isDynamicHeroBoard && (
                            <span className="px-2 py-0.5 rounded-lg bg-amber-500/20 border border-amber-400/50 text-amber-300 text-[10px] font-black uppercase">
                              {lang === 'vi' ? 'Chuẩn Tướng Lõi' : 'Hero Augment'}
                            </span>
                          )}
                          <h3 className="font-extrabold text-sm sm:text-base text-white">
                            {tText(comp.name, lang)}
                          </h3>
                        </div>
                      </div>

                      <div className="flex items-center gap-1.5">
                        <CopyTeamCodeButton units={comp.units} lang={lang} size="sm" />
                        <button
                          onClick={() => loadBoardToBuilder(comp.units, grantedTraitEmblems)}
                          className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-lg bg-sky-600 hover:bg-sky-500 text-white text-xs font-bold cursor-pointer"
                        >
                          <ExternalLink className="w-3.5 h-3.5" />
                          <span>Builder</span>
                        </button>
                        {grantedTraitEmblems.length > 0 && (
                          <button
                            onClick={() => setActiveTab('flexible')}
                            className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-lg bg-fuchsia-600 hover:bg-fuchsia-500 text-white text-xs font-bold cursor-pointer"
                          >
                            <Wand2 className="w-3.5 h-3.5" />
                            <span>Flexible</span>
                          </button>
                        )}
                      </div>
                    </div>

                    {/* Reasons */}
                    <ul className="space-y-1">
                      {reasons.map((r, idx) => (
                        <li key={idx} className="text-xs text-amber-200/90 flex items-start gap-1.5">
                          <span>•</span>
                          <span>{tText(r, lang)}</span>
                        </li>
                      ))}
                    </ul>

                    {/* Units with Stars & Recommended Items (matching reference image) */}
                    <div className="flex flex-wrap gap-2.5 pt-1">
                      {comp.units.map((u, idx) => {
                        const c = CHAMPION_MAP.get(u.championId);
                        if (!c) return null;
                        const isHero = mentionedChampionIds.includes(c.id);
                        return (
                          <div key={idx} className="flex flex-col items-center w-14">
                            {/* 3-star indicator above avatar */}
                            <div className="h-3 flex items-center justify-center text-[10px] leading-none text-amber-400 font-bold">
                              {u.stars === 3 ? '★★★' : ''}
                            </div>
                            <div className="relative">
                              <ChampAvatar
                                champion={c}
                                size="md"
                                showCost
                                showUnlockBadge
                                className={isHero ? 'ring-2 ring-amber-400 shadow-md shadow-amber-500/30' : ''}
                              />
                              {u.items.length > 0 && (
                                <div className="absolute -bottom-1.5 left-1/2 -translate-x-1/2 flex gap-0.5 z-10">
                                  {u.items.map((iid, i2) => {
                                    const it = getAnyItemById(iid);
                                    return (
                                      <ItemIcon
                                        key={i2}
                                        icon={it?.icon}
                                        name={tText(it?.name, lang)}
                                        size="xs"
                                        isEmblem={it?.isEmblem}
                                        className="bg-slate-950 shadow"
                                      />
                                    );
                                  })}
                                </div>
                              )}
                            </div>
                            <span
                              className={`text-[10px] truncate w-full text-center mt-2 ${
                                isHero ? 'text-amber-300 font-bold' : 'text-slate-200 font-medium'
                              }`}
                            >
                              {tText(c.name, lang)}
                            </span>
                          </div>
                        );
                      })}
                    </div>

                    {/* Synergies */}
                    <div className="flex flex-wrap gap-1.5">
                      {syns.map((s) => (
                        <SynergyBadge key={s.trait.id} synergy={s} lang={lang} compact />
                      ))}
                    </div>
                  </div>
                );
              })}
            </div>
          )}
        </section>
      </div>
    </div>
  );
}
