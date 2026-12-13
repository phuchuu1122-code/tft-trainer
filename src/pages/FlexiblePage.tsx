import { useMemo, useState } from 'react';
import {
  Clock,
  ExternalLink,
  Lock,
  Search,
  Sparkles,
  Trash2,
  Wand2,
  X,
} from 'lucide-react';
import { useAppStore } from '../store/useAppStore';
import { UI_STRINGS, tText } from '../i18n/translations';
import {
  CHAMPIONS,
  CHAMPION_MAP,
  EMBLEM_BY_TRAIT_MAP,
  ITEM_EMBLEMS,
  TRAIT_MAP,
} from '../data/set19';
import { solveFlexibleBoards } from '../engine/flexibleSolver';
import { ChampAvatar } from '../components/ChampAvatar';
import { SynergyBadge } from '../components/SynergyBadge';
import { TraitIcon } from '../components/TraitIcon';
import { ItemIcon } from '../components/ItemIcon';
import { CopyTeamCodeButton } from '../components/CopyTeamCodeButton';

export function FlexiblePage() {
  const {
    lang,
    selectedEmblemTraitIds,
    emblemMode,
    targetLevel,
    lockedChampionIds,
    toggleFlexibleEmblem,
    setFlexibleEmblemCount,
    clearFlexibleEmblems,
    setEmblemMode,
    setTargetLevel,
    toggleLockedChampion,
    loadBoardToBuilder,
    openChampionDetail,
  } = useAppStore();

  const [emblemSearch, setEmblemSearch] = useState('');
  const [showChampLockPicker, setShowChampLockPicker] = useState(false);
  const [champLockSearch, setChampLockSearch] = useState('');

  const filteredEmblems = useMemo(() => {
    const q = emblemSearch.trim().toLowerCase();
    return ITEM_EMBLEMS.filter((e) => {
      if (!q) return true;
      const tr = TRAIT_MAP.get(e.traitId);
      return (
        e.name.en.toLowerCase().includes(q) ||
        e.name.vi.toLowerCase().includes(q) ||
        (tr?.name.en.toLowerCase().includes(q) ?? false) ||
        (tr?.name.vi.toLowerCase().includes(q) ?? false)
      );
    });
  }, [emblemSearch]);

  const filteredLockChamps = useMemo(() => {
    const q = champLockSearch.trim().toLowerCase();
    return CHAMPIONS.filter(
      (c) =>
        c.cost <= 5 &&
        (!q || c.name.en.toLowerCase().includes(q) || c.name.vi.toLowerCase().includes(q))
    );
  }, [champLockSearch]);

  const groupedSelectedEmblems = useMemo(() => {
    const map = new Map<string, number>();
    for (const tid of selectedEmblemTraitIds) {
      map.set(tid, (map.get(tid) ?? 0) + 1);
    }
    return Array.from(map.entries()).map(([traitId, count]) => ({ traitId, count }));
  }, [selectedEmblemTraitIds]);

  const { results, computeMs } = useMemo(
    () => solveFlexibleBoards(selectedEmblemTraitIds, emblemMode, targetLevel, lockedChampionIds),
    [selectedEmblemTraitIds, emblemMode, targetLevel, lockedChampionIds]
  );

  return (
    <div className="space-y-5">
      {/* Header */}
      <div className="rounded-2xl border border-fuchsia-500/30 bg-gradient-to-r from-fuchsia-950/40 via-slate-900 to-sky-950/40 p-4 sm:p-5">
        <h1 className="text-xl sm:text-2xl font-black text-white flex items-center gap-2">
          <Wand2 className="w-6 h-6 text-fuchsia-400" />
          <span>{tText(UI_STRINGS.flexible.title, lang)}</span>
        </h1>
        <p className="text-xs sm:text-sm text-slate-300 mt-1">
          {tText(UI_STRINGS.flexible.subtitle, lang)}
        </p>
      </div>

      {/* Controls & Selected Emblems */}
      <section className="rounded-2xl border border-slate-800 bg-slate-900/70 p-4 space-y-4">
        {/* Selected Emblems Strip */}
        <div className="flex flex-wrap items-center justify-between gap-2">
          <span className="text-xs font-extrabold uppercase tracking-wider text-fuchsia-300">
            🏅 {tText(UI_STRINGS.flexible.selectedEmblems, lang)} ({selectedEmblemTraitIds.length})
          </span>
          {(selectedEmblemTraitIds.length > 0 || lockedChampionIds.length > 0) && (
            <button
              onClick={clearFlexibleEmblems}
              className="inline-flex items-center gap-1 text-xs font-bold text-rose-300 hover:text-rose-200 cursor-pointer"
            >
              <Trash2 className="w-3.5 h-3.5" />
              <span>{tText(UI_STRINGS.augments.clearAll, lang)}</span>
            </button>
          )}
        </div>

        <div className="flex flex-wrap items-center gap-2 min-h-[48px] p-2.5 rounded-xl bg-slate-950/80 border border-slate-800">
          {groupedSelectedEmblems.length === 0 ? (
            <span className="text-xs text-slate-500">
              {lang === 'vi'
                ? 'Bấm chọn Ấn bên dưới (bấm lại lần nữa để bỏ chọn; chỉnh số lượng nếu có 2–3 Ấn cùng loại)...'
                : 'Click Emblems below to toggle on/off; adjust quantity if you have 2–3 of the same emblem...'}
            </span>
          ) : (
            groupedSelectedEmblems.map(({ traitId, count }) => {
              const emb = EMBLEM_BY_TRAIT_MAP.get(traitId);
              const tr = TRAIT_MAP.get(traitId);
              return (
                <div
                  key={traitId}
                  className="inline-flex items-center gap-2 px-2.5 py-1.5 rounded-xl bg-gradient-to-r from-fuchsia-600/25 to-sky-600/25 border border-fuchsia-400/60 text-xs font-bold text-white"
                >
                  {/* Emblem icon with small quantity badge at top-right corner of the icon */}
                  <div className="relative shrink-0">
                    <ItemIcon icon={emb?.icon} name={tText(emb?.name ?? tr?.name, lang)} size="md" isEmblem />
                    <span className="absolute -top-1.5 -right-1.5 min-w-[16px] h-4 px-1 rounded-full bg-fuchsia-500 border border-slate-950 text-[10px] font-black text-white flex items-center justify-center leading-none shadow">
                      {count}
                    </span>
                  </div>

                  <span className="truncate max-w-[110px]">{tText(emb?.name ?? tr?.name, lang)}</span>

                  {/* Quantity stepper / numeric input */}
                  <div className="inline-flex items-center rounded-lg bg-slate-950/90 border border-slate-700/80 overflow-hidden">
                    <button
                      type="button"
                      onClick={() => setFlexibleEmblemCount(traitId, count - 1)}
                      className="px-1.5 py-0.5 text-slate-300 hover:bg-slate-800 hover:text-white cursor-pointer"
                      title="-1"
                    >
                      −
                    </button>
                    <input
                      type="number"
                      min={1}
                      max={12}
                      value={count}
                      onChange={(e) => {
                        const val = parseInt(e.target.value, 10);
                        if (!Number.isNaN(val)) setFlexibleEmblemCount(traitId, val);
                      }}
                      className="w-7 text-center bg-transparent text-[11px] font-black text-white focus:outline-none [appearance:textfield] [&::-webkit-outer-spin-button]:appearance-none [&::-webkit-inner-spin-button]:appearance-none"
                    />
                    <button
                      type="button"
                      onClick={() => setFlexibleEmblemCount(traitId, count + 1)}
                      className="px-1.5 py-0.5 text-slate-300 hover:bg-slate-800 hover:text-white cursor-pointer"
                      title="+1"
                    >
                      +
                    </button>
                  </div>

                  <button
                    type="button"
                    onClick={() => setFlexibleEmblemCount(traitId, 0)}
                    className="p-0.5 rounded hover:bg-rose-600/60 text-slate-300 hover:text-white cursor-pointer"
                    title={lang === 'vi' ? 'Xóa Ấn' : 'Remove'}
                  >
                    <X className="w-3.5 h-3.5" />
                  </button>
                </div>
              );
            })
          )}
        </div>

        {/* Options Row: Mode, Level, Lock Champions */}
        <div className="flex flex-wrap items-center gap-3 pt-1">
          {/* Emblem Mode */}
          <div className="flex items-center gap-1 bg-slate-950 p-1 rounded-xl border border-slate-800">
            <button
              onClick={() => setEmblemMode('item')}
              className={`px-3 py-1.5 rounded-lg text-xs font-bold cursor-pointer ${
                emblemMode === 'item' ? 'bg-fuchsia-600 text-white' : 'text-slate-400 hover:text-white'
              }`}
            >
              ⚔️ {tText(UI_STRINGS.flexible.emblemModeItem, lang)}
            </button>
            <button
              onClick={() => setEmblemMode('golem')}
              className={`px-3 py-1.5 rounded-lg text-xs font-bold cursor-pointer ${
                emblemMode === 'golem' ? 'bg-sky-600 text-white' : 'text-slate-400 hover:text-white'
              }`}
            >
              🗿 {tText(UI_STRINGS.flexible.emblemModeGolem, lang)}
            </button>
          </div>

          {/* Target Champion Count (3..15) */}
          <div className="flex items-center gap-1.5 bg-slate-950 p-1 rounded-xl border border-slate-800">
            <span className="text-[11px] text-slate-400 font-semibold pl-2">
              {tText(UI_STRINGS.flexible.targetLevel, lang)}:
            </span>
            <div className="inline-flex items-center rounded-lg bg-slate-900 border border-slate-700/80 overflow-hidden">
              <button
                type="button"
                onClick={() => setTargetLevel(targetLevel - 1)}
                disabled={targetLevel <= 3}
                className="px-2 py-1 text-xs font-bold text-slate-300 hover:bg-slate-800 hover:text-white disabled:opacity-35 cursor-pointer"
                title="-1"
              >
                −
              </button>
              <input
                type="number"
                min={3}
                max={15}
                value={targetLevel}
                onChange={(e) => {
                  const val = parseInt(e.target.value, 10);
                  if (!Number.isNaN(val)) setTargetLevel(val);
                }}
                className="w-9 text-center bg-transparent text-xs font-black text-amber-400 focus:outline-none [appearance:textfield] [&::-webkit-outer-spin-button]:appearance-none [&::-webkit-inner-spin-button]:appearance-none"
              />
              <button
                type="button"
                onClick={() => setTargetLevel(targetLevel + 1)}
                disabled={targetLevel >= 15}
                className="px-2 py-1 text-xs font-bold text-slate-300 hover:bg-slate-800 hover:text-white disabled:opacity-35 cursor-pointer"
                title="+1"
              >
                +
              </button>
            </div>
            <div className="hidden sm:flex items-center gap-0.5 pr-1">
              {[8, 9, 10].map((preset) => (
                <button
                  key={preset}
                  type="button"
                  onClick={() => setTargetLevel(preset)}
                  className={`px-2 py-1 rounded-md text-[10px] font-bold cursor-pointer ${
                    targetLevel === preset
                      ? 'bg-amber-500 text-slate-950'
                      : 'text-slate-400 hover:text-white hover:bg-slate-800'
                  }`}
                >
                  {preset}
                </button>
              ))}
            </div>
          </div>

          {/* Lock Owned Champions */}
          <button
            onClick={() => setShowChampLockPicker((v) => !v)}
            className={`inline-flex items-center gap-1.5 px-3 py-2 rounded-xl border text-xs font-bold cursor-pointer ${
              lockedChampionIds.length > 0
                ? 'bg-emerald-950/50 border-emerald-500/50 text-emerald-300'
                : 'bg-slate-950 border-slate-800 text-slate-300 hover:border-slate-600'
            }`}
          >
            <Lock className="w-3.5 h-3.5" />
            <span>
              {tText(UI_STRINGS.flexible.lockedChamps, lang)}
              {lockedChampionIds.length > 0 ? ` (${lockedChampionIds.length})` : ''}
            </span>
          </button>
        </div>

        {/* Optional Champion Lock Picker */}
        {showChampLockPicker && (
          <div className="rounded-xl border border-emerald-500/30 bg-slate-950/90 p-3 space-y-2.5">
            <div className="flex items-center justify-between gap-2">
              <input
                value={champLockSearch}
                onChange={(e) => setChampLockSearch(e.target.value)}
                placeholder={tText(UI_STRINGS.builder.searchChamp, lang)}
                className="flex-1 px-3 py-1.5 rounded-lg bg-slate-900 border border-slate-800 text-xs text-slate-100 focus:outline-none focus:border-emerald-500"
              />
              <button
                onClick={() => setShowChampLockPicker(false)}
                className="px-2.5 py-1.5 rounded-lg bg-slate-800 text-xs text-slate-200 cursor-pointer"
              >
                Done
              </button>
            </div>
            <div className="flex flex-wrap gap-1.5 max-h-40 overflow-y-auto">
              {filteredLockChamps.map((c) => {
                const locked = lockedChampionIds.includes(c.id);
                return (
                  <button
                    key={c.id}
                    onClick={() => toggleLockedChampion(c.id)}
                    className={`inline-flex items-center gap-1.5 px-2 py-1 rounded-lg border text-xs cursor-pointer ${
                      locked
                        ? 'bg-emerald-600/30 border-emerald-400 text-emerald-100 font-bold'
                        : 'bg-slate-900 border-slate-800 text-slate-300 hover:border-slate-600'
                    }`}
                  >
                    <ChampAvatar champion={c} size="xs" />
                    <span>{tText(c.name, lang)}</span>
                  </button>
                );
              })}
            </div>
          </div>
        )}

        {/* Emblem Picker Grid */}
        <div className="space-y-2 pt-2 border-t border-slate-800">
          <div className="relative max-w-xs">
            <Search className="w-3.5 h-3.5 text-slate-500 absolute left-3 top-1/2 -translate-y-1/2" />
            <input
              value={emblemSearch}
              onChange={(e) => setEmblemSearch(e.target.value)}
              placeholder={tText(UI_STRINGS.flexible.searchEmblem, lang)}
              className="w-full pl-8 pr-3 py-1.5 rounded-lg bg-slate-950 border border-slate-800 text-xs text-slate-100 focus:outline-none focus:border-fuchsia-500"
            />
          </div>

          <div className="grid grid-cols-2 sm:grid-cols-4 md:grid-cols-6 gap-2">
            {filteredEmblems.map((emb) => {
              const countSelected = selectedEmblemTraitIds.filter((id) => id === emb.traitId).length;
              return (
                <button
                  key={emb.id}
                  onClick={() => toggleFlexibleEmblem(emb.traitId)}
                  className={`flex items-center gap-2.5 px-2.5 py-2 rounded-xl border text-left transition cursor-pointer ${
                    countSelected > 0
                      ? 'bg-fuchsia-950/60 border-fuchsia-400 text-white shadow-sm shadow-fuchsia-500/20'
                      : 'bg-slate-950/70 border-slate-800 hover:border-fuchsia-500/50 text-slate-200'
                  }`}
                >
                  <div className="relative shrink-0">
                    <ItemIcon icon={emb.icon} name={tText(emb.name, lang)} size="md" isEmblem />
                    {countSelected > 0 && (
                      <span className="absolute -top-1.5 -right-1.5 min-w-[16px] h-4 px-1 rounded-full bg-fuchsia-500 border border-slate-950 text-white text-[10px] font-black flex items-center justify-center leading-none shadow">
                        {countSelected}
                      </span>
                    )}
                  </div>
                  <span className="text-xs font-semibold truncate">
                    {tText(TRAIT_MAP.get(emb.traitId)?.name ?? emb.name, lang)}
                  </span>
                </button>
              );
            })}
          </div>
        </div>
      </section>

      {/* Results Section */}
      <section className="space-y-3">
        <div className="flex items-center justify-between">
          <h2 className="text-sm font-extrabold uppercase tracking-wider text-slate-300">
            {tText(UI_STRINGS.flexible.resultsTitle, lang)}
          </h2>
          {results.length > 0 && (
            <span className="inline-flex items-center gap-1 text-[11px] text-emerald-400 font-semibold">
              <Clock className="w-3.5 h-3.5" />
              {tText(UI_STRINGS.flexible.computeTime, lang)} {computeMs}ms
            </span>
          )}
        </div>

        {results.length === 0 ? (
          <div className="rounded-2xl border border-dashed border-slate-800 bg-slate-900/40 p-10 text-center space-y-2">
            <div className="text-3xl">🏅✨</div>
            <p className="text-sm text-slate-400 max-w-md mx-auto">
              {tText(UI_STRINGS.flexible.emptyPrompt, lang)}
            </p>
          </div>
        ) : (
          <div className="space-y-4">
            {results.map((res, idx) => (
              <div
                key={res.id}
                className={`rounded-2xl border p-4 space-y-3.5 ${
                  idx === 0
                    ? 'border-fuchsia-500/50 bg-gradient-to-br from-slate-900 via-[#141229] to-slate-900 shadow-lg shadow-fuchsia-950/30'
                    : 'border-slate-800 bg-slate-900/75'
                }`}
              >
                {/* Card Header */}
                <div className="flex flex-wrap items-start justify-between gap-3">
                  <div className="space-y-1">
                    <div className="flex flex-wrap items-center gap-2">
                      <span className="px-2 py-0.5 rounded-lg bg-white/10 text-white text-xs font-black">
                        #{idx + 1}
                      </span>
                      <span
                        className={`text-[10px] font-bold uppercase px-2 py-0.5 rounded-full border ${
                          res.source === 'pro'
                            ? 'bg-fuchsia-500/20 border-fuchsia-400/70 text-fuchsia-200'
                            : res.source === 'meta'
                              ? 'bg-amber-500/15 border-amber-400/50 text-amber-300'
                              : 'bg-sky-500/15 border-sky-400/50 text-sky-300'
                        }`}
                      >
                        {res.source === 'pro'
                          ? `🏆 Pro Emblem${res.sourceNote ? ` • ${res.sourceNote}` : ''}`
                          : res.source === 'meta'
                            ? tText(UI_STRINGS.flexible.metaMatchBadge, lang)
                            : tText(UI_STRINGS.flexible.dynamicSolverBadge, lang)}
                      </span>
                      <h3 className="text-base sm:text-lg font-extrabold text-white">
                        {tText(res.title, lang)}
                      </h3>
                    </div>
                    <p className="text-xs text-slate-300">{tText(res.summary, lang)}</p>
                  </div>

                  <div className="flex items-center gap-2">
                    <CopyTeamCodeButton units={res.units} lang={lang} />
                    <button
                      onClick={() => loadBoardToBuilder(res.units, res.golemEmblems)}
                      className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-gradient-to-r from-fuchsia-600 to-sky-600 hover:from-fuchsia-500 hover:to-sky-500 text-white text-xs font-bold shadow-sm cursor-pointer"
                    >
                      <ExternalLink className="w-3.5 h-3.5" />
                      <span>{tText(UI_STRINGS.reference.openInBuilder, lang)}</span>
                    </button>
                  </div>
                </div>

                {/* Emblem Assignments */}
                <div className="flex flex-wrap gap-2">
                  {res.emblemAssignments.map((asg, aIdx) => {
                    const tr = TRAIT_MAP.get(asg.traitId);
                    const holder = asg.holderChampionId
                      ? CHAMPION_MAP.get(asg.holderChampionId)
                      : null;
                    return (
                      <div
                        key={aIdx}
                        className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-lg bg-fuchsia-950/60 border border-fuchsia-500/40 text-xs text-fuchsia-100"
                      >
                        <TraitIcon trait={tr} size="xs" />
                        <span className="font-bold">{tText(tr?.name, lang)}</span>
                        <span className="opacity-50">→</span>
                        <span className="text-sky-300 font-semibold">
                          {holder
                            ? `${tText(UI_STRINGS.flexible.emblemHolder, lang)}: ${tText(holder.name, lang)}`
                            : '🗿 Golem'}
                        </span>
                      </div>
                    );
                  })}
                </div>

                {/* Units Strip */}
                <div className="flex flex-wrap gap-2.5">
                  {res.units.map((u, uIdx) => {
                    const c = CHAMPION_MAP.get(u.championId);
                    if (!c) return null;
                    const heldEmblems = res.emblemAssignments.filter(
                      (a) => a.holderChampionId === c.id
                    );
                    return (
                      <button
                        key={uIdx}
                        type="button"
                        onClick={() => openChampionDetail(c.id)}
                        title={`${tText(c.name, lang)} — ${
                          lang === 'vi' ? 'Bấm để xem chi tiết tướng' : 'Click to view champion details'
                        }`}
                        className="flex flex-col items-center w-14 cursor-pointer group/fchamp"
                      >
                        <div className="relative transition-transform group-hover/fchamp:scale-105">
                          <ChampAvatar champion={c} size="md" showCost showUnlockBadge />
                          {heldEmblems.length > 0 && (
                            <div className="absolute -top-1.5 -right-1.5 flex gap-0.5">
                              {heldEmblems.map((he, hIdx) => (
                                <ItemIcon
                                  key={hIdx}
                                  icon={EMBLEM_BY_TRAIT_MAP.get(he.traitId)?.icon}
                                  name={tText(TRAIT_MAP.get(he.traitId)?.name, lang)}
                                  size="xs"
                                  isEmblem
                                  className="rounded-full shadow"
                                />
                              ))}
                            </div>
                          )}
                        </div>
                        {/* Small hexagonal trait logos directly under champion avatar */}
                        <div className="-mt-1.5 z-10 flex items-center justify-center gap-0.5 min-h-[18px]">
                          {c.traits.map((tid) => (
                            <div
                              key={tid}
                              className="w-[17px] h-[19px] hex-clip bg-slate-400/80 p-[1px] flex items-center justify-center shadow"
                            >
                              <div className="w-full h-full hex-clip bg-[#14151a] flex items-center justify-center p-[2px]">
                                <TraitIcon trait={TRAIT_MAP.get(tid)} size="xs" className="w-full h-full" />
                              </div>
                            </div>
                          ))}
                        </div>
                        <span className="text-[10px] font-semibold text-slate-200 group-hover/fchamp:text-sky-300 truncate w-full text-center mt-0.5 transition-colors">
                          {tText(c.name, lang)}
                        </span>
                      </button>
                    );
                  })}
                </div>

                {/* Active Synergies */}
                <div className="flex flex-wrap gap-1.5">
                  {res.synergies
                    .filter((s) => s.activeBreakpoint)
                    .map((s) => (
                      <SynergyBadge key={s.trait.id} synergy={s} lang={lang} compact />
                    ))}
                </div>

                {/* Set 19 Unlock Synergy Highlight */}
                {res.unlockSynergies.length > 0 && (
                  <div className="rounded-xl border border-fuchsia-500/30 bg-fuchsia-950/25 px-3 py-2 flex flex-wrap items-center gap-2 text-xs">
                    <span className="inline-flex items-center gap-1 font-bold text-fuchsia-300">
                      <Sparkles className="w-3.5 h-3.5" />
                      {tText(UI_STRINGS.flexible.unlockSynergyBadge, lang)}:
                    </span>
                    {res.unlockSynergies.map((uc) => (
                      <span
                        key={uc.id}
                        className="px-2 py-0.5 rounded-md bg-slate-950/80 border border-fuchsia-500/30 text-fuchsia-100 font-semibold"
                        title={tText(uc.unlockCondition, lang)}
                      >
                        🔓 {tText(uc.name, lang)} ({uc.cost}g)
                      </span>
                    ))}
                  </div>
                )}
              </div>
            ))}
          </div>
        )}
      </section>
    </div>
  );
}
