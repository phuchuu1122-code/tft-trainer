import { useMemo, useState } from 'react';
import { ArrowDown, ArrowLeft, ArrowUp, ExternalLink, Lock } from 'lucide-react';
import type { AugmentMetaTier, Lang } from '../types/tft';
import { CHAMPION_MAP, EMBLEM_BY_ID_MAP, META_COMPS, TRAIT_MAP, getAnyItemById } from '../data/set19';
import { calculateSynergies } from '../engine/synergyCalc';
import {
  ALL_UNIFIED_ITEMS,
  getChampionDetailProfile,
  getItemTierList,
} from '../engine/itemTierEngine';
import { tText, UI_STRINGS } from '../i18n/translations';
import { useAppStore } from '../store/useAppStore';
import { ChampAvatar } from './ChampAvatar';
import { TraitIcon } from './TraitIcon';
import { ItemIcon } from './ItemIcon';
import { SynergyBadge } from './SynergyBadge';
import { CopyTeamCodeButton } from './CopyTeamCodeButton';

const TIER_BADGE: Record<AugmentMetaTier, string> = {
  S: 'bg-rose-500 text-white shadow-sm shadow-rose-500/30',
  A: 'bg-amber-500 text-slate-950',
  B: 'bg-sky-500 text-slate-950',
  C: 'bg-emerald-600 text-white',
  D: 'bg-slate-600 text-slate-200',
};

const TIER_ORDER: Record<AugmentMetaTier, number> = { S: 0, A: 1, B: 2, C: 3, D: 4 };

interface ChampionDetailViewProps {
  championId: string;
  lang: Lang;
  onBack: () => void;
  onSelectItem?: (itemId: string) => void;
}

export function ChampionDetailView({
  championId,
  lang,
  onBack,
  onSelectItem,
}: ChampionDetailViewProps) {
  const { loadBoardToBuilder } = useAppStore();
  const [innerTab, setInnerTab] = useState<'builds' | 'items' | 'comps'>('builds');
  const [includeArtifacts, setIncludeArtifacts] = useState(true);
  const [includeRadiants, setIncludeRadiants] = useState(true);
  const [tierSortDir, setTierSortDir] = useState<'desc' | 'asc'>('desc'); // desc = S->D, asc = D->S

  const profile = useMemo(() => getChampionDetailProfile(championId), [championId]);
  const singleItemRows = useMemo(() => getItemTierList(championId), [championId]);

  const itemLookup = useMemo(
    () => new Map(ALL_UNIFIED_ITEMS.map((i) => [i.id, i])),
    []
  );

  const matchingComps = useMemo(
    () => META_COMPS.filter((comp) => comp.units.some((u) => u.championId === championId)),
    [championId]
  );

  if (!profile) return null;
  const { champion } = profile;

  const visibleBuilds = profile.builds
    .filter((b) => (includeArtifacts || !b.hasArtifact) && (includeRadiants || !b.hasRadiant))
    .sort((a, b) => {
      const diff = TIER_ORDER[a.tier] - TIER_ORDER[b.tier] || a.delta - b.delta;
      return tierSortDir === 'desc' ? diff : -diff;
    });

  const sortedSingleItems = singleItemRows
    .filter((row) => {
      if (!includeArtifacts && row.item.category === 'artifact') return false;
      if (!includeRadiants && row.item.category === 'radiant') return false;
      return true;
    })
    .sort((a, b) => {
      const diff = TIER_ORDER[a.tier] - TIER_ORDER[b.tier] || a.delta - b.delta;
      return tierSortDir === 'desc' ? diff : -diff;
    });

  const toggleTierSort = () => setTierSortDir((d) => (d === 'desc' ? 'asc' : 'desc'));

  return (
    <div className="space-y-4">
      <button
        onClick={onBack}
        className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-slate-900 hover:bg-slate-800 border border-slate-700 text-xs font-bold text-slate-200 cursor-pointer"
      >
        <ArrowLeft className="w-3.5 h-3.5" />
        <span>{lang === 'vi' ? 'Quay lại' : 'Back'}</span>
      </button>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-4 items-start">
        {/* LEFT SIDEBAR: Info + Stats + Hex Positioning Heatmap (like MetaTFT screenshot) */}
        <aside className="lg:col-span-4 space-y-3">
          <div className="rounded-2xl border border-slate-800 bg-slate-900/80 p-4 space-y-3">
            <div className="flex items-center gap-3">
              <ChampAvatar champion={champion} size="lg" showCost showUnlockBadge />
              <div className="min-w-0">
                <h2 className="text-lg font-black text-white truncate">
                  {tText(champion.name, lang)}
                </h2>
                <div className="text-xs text-slate-400 font-semibold">
                  {champion.cost} {lang === 'vi' ? 'Vàng' : 'Gold'} • {champion.role.toUpperCase()}
                </div>
                <div className="flex flex-wrap gap-1 mt-1.5">
                  {champion.traits.map((tid) => {
                    const tr = TRAIT_MAP.get(tid);
                    return (
                      <span
                        key={tid}
                        className="inline-flex items-center gap-1 px-1.5 py-0.5 rounded bg-slate-950 border border-slate-800 text-[10px] font-semibold text-slate-200"
                      >
                        <TraitIcon trait={tr} size="xs" />
                        <span>{tText(tr?.name, lang)}</span>
                      </span>
                    );
                  })}
                </div>
              </div>
            </div>

            {champion.isUnlockable && champion.unlockCondition && (
              <div className="rounded-xl bg-fuchsia-950/30 border border-fuchsia-500/40 p-2.5 text-xs text-fuchsia-200">
                <div className="font-bold flex items-center gap-1 text-fuchsia-300">
                  <Lock className="w-3.5 h-3.5" />
                  <span>Unlock:</span>
                </div>
                <p className="mt-0.5 text-[11px] leading-relaxed">
                  {tText(champion.unlockCondition, lang)}
                </p>
              </div>
            )}

            {/* Stats */}
            <div className="grid grid-cols-2 gap-2 text-center pt-1">
              <div className="rounded-xl bg-slate-950/80 border border-slate-800 p-2.5">
                <div className="text-lg font-black text-amber-300">{profile.avgPlace.toFixed(2)}</div>
                <div className="text-[10px] text-slate-400">
                  {lang === 'vi' ? 'Hạng TB' : 'Avg Place'}
                </div>
              </div>
              <div className="rounded-xl bg-slate-950/80 border border-slate-800 p-2.5">
                <div className="text-lg font-black text-sky-400">{profile.pickRate.toFixed(2)}</div>
                <div className="text-[10px] text-slate-400">
                  {lang === 'vi' ? 'Tỷ Lệ Chọn' : 'Pick Rate'}
                </div>
              </div>
            </div>
          </div>

          {/* Mini 4x7 Hex Positioning Heatmap */}
          <div className="rounded-2xl border border-slate-800 bg-slate-900/80 p-4 space-y-2.5">
            <h3 className="text-xs font-extrabold text-white text-center">
              {lang === 'vi' ? 'Vị Trí Đề Xuất' : 'Recommended Positioning'}
            </h3>
            <p className="text-[11px] text-slate-400 text-center">
              {tText(profile.positionHint, lang)}
            </p>
            <div className="space-y-1 pt-1 max-w-[240px] mx-auto">
              {[0, 1, 2, 3].map((r) => (
                <div
                  key={r}
                  className={`grid grid-cols-7 gap-1 ${r % 2 === 1 ? 'translate-x-2' : ''}`}
                >
                  {[0, 1, 2, 3, 4, 5, 6].map((c) => {
                    const hit = profile.recommendedHexes.find((h) => h.row === r && h.col === c);
                    return (
                      <div
                        key={c}
                        className={`aspect-[1/1.1] hex-clip p-[1.5px] ${
                          hit
                            ? hit.weight >= 0.9
                              ? 'bg-amber-400'
                              : 'bg-amber-500/50'
                            : 'bg-slate-800'
                        }`}
                      >
                        <div
                          className={`w-full h-full hex-clip ${
                            hit
                              ? hit.weight >= 0.9
                                ? 'bg-amber-500/35'
                                : 'bg-amber-500/15'
                              : 'bg-slate-950'
                          }`}
                        />
                      </div>
                    );
                  })}
                </div>
              ))}
            </div>
          </div>
        </aside>

        {/* RIGHT MAIN PANEL: Lối Chơi / Trang Bị / Đội Hình */}
        <div className="lg:col-span-8 space-y-3">
          {/* Sub-tabs */}
          <div className="flex flex-wrap items-center justify-between gap-2 border-b border-slate-800 pb-2">
            <div className="flex gap-1.5">
              {(
                [
                  ['builds', { vi: 'Lối Chơi (Builds)', en: 'Builds' }],
                  ['items', { vi: 'Trang Bị', en: 'Items' }],
                  ['comps', { vi: `Đội Hình (${matchingComps.length})`, en: `Comps (${matchingComps.length})` }],
                ] as const
              ).map(([tabKey, label]) => (
                <button
                  key={tabKey}
                  onClick={() => setInnerTab(tabKey)}
                  className={`px-3.5 py-1.5 rounded-xl text-xs font-bold transition cursor-pointer ${
                    innerTab === tabKey
                      ? 'bg-amber-500 text-slate-950'
                      : 'bg-slate-900 border border-slate-800 text-slate-300 hover:text-white'
                  }`}
                >
                  {tText(label, lang)}
                </button>
              ))}
            </div>

            {(innerTab === 'builds' || innerTab === 'items') && (
              <div className="flex flex-wrap items-center gap-3.5">
                <label className="inline-flex items-center gap-2 text-xs font-semibold text-slate-300 cursor-pointer select-none">
                  <span>{lang === 'vi' ? 'Trang Bị Tạo Tác' : 'Artifacts'}</span>
                  <button
                    type="button"
                    onClick={() => setIncludeArtifacts((v) => !v)}
                    className={`w-9 h-5 rounded-full transition-colors p-0.5 cursor-pointer ${
                      includeArtifacts ? 'bg-emerald-500' : 'bg-slate-700'
                    }`}
                  >
                    <div
                      className={`w-4 h-4 rounded-full bg-white transition-transform ${
                        includeArtifacts ? 'translate-x-4' : 'translate-x-0'
                      }`}
                    />
                  </button>
                </label>

                <label className="inline-flex items-center gap-2 text-xs font-semibold text-amber-200 cursor-pointer select-none">
                  <span>{lang === 'vi' ? 'Trang Bị Ánh Sáng' : 'Radiant Items'}</span>
                  <button
                    type="button"
                    onClick={() => setIncludeRadiants((v) => !v)}
                    className={`w-9 h-5 rounded-full transition-colors p-0.5 cursor-pointer ${
                      includeRadiants ? 'bg-amber-400' : 'bg-slate-700'
                    }`}
                  >
                    <div
                      className={`w-4 h-4 rounded-full bg-white transition-transform ${
                        includeRadiants ? 'translate-x-4' : 'translate-x-0'
                      }`}
                    />
                  </button>
                </label>
              </div>
            )}
          </div>

          {/* TAB 1: LỐI CHƠI (3-Item Builds Table) */}
          {innerTab === 'builds' && (
            <div className="rounded-2xl border border-slate-800 bg-slate-900/75 overflow-hidden">
              <div className="overflow-x-auto">
                <table className="w-full text-xs text-left">
                  <thead className="bg-slate-950 text-slate-400 border-b border-slate-800 text-[11px] uppercase tracking-wider">
                    <tr>
                      <th className="py-3 px-4">Build</th>
                      <th className="py-3 px-3 text-center">
                        <button
                          onClick={toggleTierSort}
                          className="inline-flex items-center gap-1 hover:text-white cursor-pointer"
                        >
                          <span>{lang === 'vi' ? 'Bậc' : 'Tier'}</span>
                          {tierSortDir === 'desc' ? (
                            <ArrowDown className="w-3 h-3 text-amber-400" />
                          ) : (
                            <ArrowUp className="w-3 h-3 text-amber-400" />
                          )}
                        </button>
                      </th>
                      <th className="py-3 px-3 text-center">{lang === 'vi' ? 'Hạng TB' : 'Avg Place'}</th>
                      <th className="py-3 px-3 text-center">{lang === 'vi' ? 'Biến Động Thứ Hạng' : 'Delta'}</th>
                      <th className="py-3 px-3 text-center">{lang === 'vi' ? 'Tỷ Lệ Thắng' : 'Win %'}</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-800/70">
                    {visibleBuilds.map((b) => (
                      <tr key={b.id} className="hover:bg-slate-800/40 transition">
                        <td className="py-2.5 px-4">
                          <div className="flex items-center gap-1.5">
                            {b.itemIds.map((iid, idx) => {
                              const it = itemLookup.get(iid);
                              return (
                                <button
                                  key={idx}
                                  type="button"
                                  onClick={() => onSelectItem?.(iid)}
                                  title={tText(it?.name, lang)}
                                  className="hover:scale-110 transition cursor-pointer"
                                >
                                  <ItemIcon icon={it?.icon} name={tText(it?.name, lang)} size="md" />
                                </button>
                              );
                            })}
                          </div>
                        </td>
                        <td className="py-2.5 px-3 text-center">
                          <span
                            className={`inline-flex items-center justify-center w-7 h-7 rounded-md font-black text-xs ${TIER_BADGE[b.tier]}`}
                          >
                            {b.tier}
                          </span>
                        </td>
                        <td className="py-2.5 px-3 text-center font-extrabold text-slate-100">
                          {b.avgPlace.toFixed(2)}
                        </td>
                        <td
                          className={`py-2.5 px-3 text-center font-extrabold ${
                            b.delta <= -0.2 ? 'text-emerald-400' : 'text-slate-200'
                          }`}
                        >
                          {b.delta > 0 ? `+${b.delta.toFixed(2)}` : b.delta.toFixed(2)}
                        </td>
                        <td className="py-2.5 px-3 text-center font-semibold text-slate-200">
                          {b.winRate.toFixed(1)}%
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>
          )}

          {/* TAB 2: SINGLE ITEMS FOR THIS CHAMPION */}
          {innerTab === 'items' && (
            <div className="rounded-2xl border border-slate-800 bg-slate-900/75 overflow-hidden">
              <div className="overflow-x-auto max-h-[540px] overflow-y-auto">
                <table className="w-full text-xs text-left">
                  <thead className="bg-slate-950 text-slate-400 border-b border-slate-800 text-[11px] uppercase sticky top-0 z-10">
                    <tr>
                      <th className="py-3 px-4">{lang === 'vi' ? 'Trang Bị' : 'Item'}</th>
                      <th className="py-3 px-3 text-center">
                        <button
                          onClick={toggleTierSort}
                          className="inline-flex items-center gap-1 hover:text-white cursor-pointer"
                        >
                          <span>{lang === 'vi' ? 'Bậc' : 'Tier'}</span>
                          {tierSortDir === 'desc' ? (
                            <ArrowDown className="w-3 h-3 text-amber-400" />
                          ) : (
                            <ArrowUp className="w-3 h-3 text-amber-400" />
                          )}
                        </button>
                      </th>
                      <th className="py-3 px-3 text-center">{lang === 'vi' ? 'Hạng TB' : 'Avg Place'}</th>
                      <th className="py-3 px-3 text-center">{lang === 'vi' ? 'Biến Động' : 'Delta'}</th>
                      <th className="py-3 px-3 text-center">{lang === 'vi' ? 'Tỷ Lệ Thắng' : 'Win %'}</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-800/70">
                    {sortedSingleItems.map((row) => (
                      <tr
                        key={row.item.id}
                        onClick={() => onSelectItem?.(row.item.id)}
                        className="hover:bg-slate-800/50 transition cursor-pointer"
                      >
                        <td className="py-2 px-4">
                          <div className="flex items-center gap-2.5">
                            <ItemIcon
                              icon={row.item.icon}
                              name={tText(row.item.name, lang)}
                              size="sm"
                              isEmblem={row.item.category === 'emblem'}
                            />
                            <span className="font-bold text-slate-100">
                              {tText(row.item.name, lang)}
                            </span>
                          </div>
                        </td>
                        <td className="py-2 px-3 text-center">
                          <span
                            className={`inline-flex items-center justify-center w-6 h-6 rounded font-black text-xs ${TIER_BADGE[row.tier]}`}
                          >
                            {row.tier}
                          </span>
                        </td>
                        <td className="py-2 px-3 text-center font-bold text-slate-200">
                          {row.avgPlace.toFixed(2)}
                        </td>
                        <td
                          className={`py-2 px-3 text-center font-extrabold ${
                            row.delta <= -0.2
                              ? 'text-emerald-400'
                              : row.delta <= 0.05
                                ? 'text-slate-200'
                                : 'text-rose-400'
                          }`}
                        >
                          {row.delta > 0 ? `+${row.delta.toFixed(2)}` : row.delta.toFixed(2)}
                        </td>
                        <td className="py-2 px-3 text-center text-slate-300">
                          {row.winRate.toFixed(1)}%
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>
          )}

          {/* TAB 3: MATCHING META COMPS */}
          {innerTab === 'comps' && (
            <div className="space-y-3">
              {matchingComps.length === 0 ? (
                <div className="rounded-2xl border border-slate-800 bg-slate-900/60 p-8 text-center text-xs text-slate-400">
                  {lang === 'vi'
                    ? 'Chưa có bài Meta cố định cho tướng này (thường dùng kẹp linh hoạt).'
                    : 'No fixed meta comp — typically played as a flexible splash unit.'}
                </div>
              ) : (
                matchingComps.map((comp) => {
                  const syns = calculateSynergies(
                    comp.units,
                    [],
                    CHAMPION_MAP,
                    TRAIT_MAP,
                    EMBLEM_BY_ID_MAP
                  ).filter((s) => s.activeBreakpoint);

                  const diffLabel =
                    comp.difficulty === 'easy'
                      ? lang === 'vi'
                        ? 'Dễ'
                        : 'Easy'
                      : comp.difficulty === 'medium'
                        ? lang === 'vi'
                          ? 'Trung bình'
                          : 'Medium'
                        : lang === 'vi'
                          ? 'Khó'
                          : 'Hard';

                  return (
                    <div
                      key={comp.id}
                      className="rounded-2xl border border-slate-800 bg-slate-900/75 p-4 space-y-3"
                    >
                      <div className="flex flex-wrap items-start justify-between gap-2">
                        <div className="space-y-1">
                          <div className="flex flex-wrap items-center gap-2">
                            <span
                              className={`w-7 h-7 rounded-lg font-black text-sm flex items-center justify-center ${
                                comp.tier === 'S'
                                  ? 'bg-rose-500 text-white'
                                  : 'bg-amber-500 text-slate-950'
                              }`}
                            >
                              {comp.tier}
                            </span>
                            <h4 className="font-extrabold text-sm sm:text-base text-white">
                              {tText(comp.name, lang)}
                            </h4>
                            <span className="text-[10px] uppercase font-bold px-2 py-0.5 rounded bg-slate-800 text-slate-300">
                              {comp.playstyle}
                            </span>
                            <span
                              className={`text-[10px] font-bold px-2 py-0.5 rounded border ${
                                comp.difficulty === 'easy'
                                  ? 'bg-emerald-500/15 border-emerald-500/40 text-emerald-300'
                                  : comp.difficulty === 'medium'
                                    ? 'bg-amber-500/15 border-amber-500/40 text-amber-300'
                                    : 'bg-rose-500/15 border-rose-500/40 text-rose-300'
                              }`}
                            >
                              {diffLabel}
                            </span>
                          </div>
                          <p className="text-xs text-slate-300">{tText(comp.description, lang)}</p>
                        </div>

                        <div className="flex items-center gap-1.5">
                          <CopyTeamCodeButton units={comp.units} lang={lang} size="sm" />
                          <button
                            onClick={() => loadBoardToBuilder(comp.units)}
                            className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-lg bg-sky-600 hover:bg-sky-500 text-white text-xs font-bold cursor-pointer"
                          >
                            <ExternalLink className="w-3.5 h-3.5" />
                            <span>{tText(UI_STRINGS.reference.openInBuilder, lang)}</span>
                          </button>
                        </div>
                      </div>

                      {/* Active Synergies strip */}
                      <div className="flex flex-wrap gap-1.5">
                        {syns.map((s) => (
                          <SynergyBadge key={s.trait.id} synergy={s} lang={lang} compact />
                        ))}
                      </div>

                      {/* Champions in Comp with 3-star badges & Equipped Items (matching MetaTFT screenshot) */}
                      <div className="flex flex-wrap gap-2.5 pt-0.5">
                        {comp.units.map((u, idx) => {
                          const c = CHAMPION_MAP.get(u.championId);
                          if (!c) return null;
                          const isCurrent = c.id === championId;
                          return (
                            <div key={idx} className="flex flex-col items-center w-14">
                              <div className="h-3 flex items-center justify-center text-[10px] leading-none text-amber-400 font-bold">
                                {u.stars === 3 ? '★★★' : ''}
                              </div>
                              <div className="relative">
                                <ChampAvatar
                                  champion={c}
                                  size="md"
                                  showCost
                                  showUnlockBadge
                                  className={
                                    isCurrent ? 'ring-2 ring-amber-400 shadow-md shadow-amber-500/30' : ''
                                  }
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
                                  isCurrent ? 'text-amber-300 font-bold' : 'text-slate-200 font-medium'
                                }`}
                              >
                                {tText(c.name, lang)}
                              </span>
                            </div>
                          );
                        })}
                      </div>

                      <div className="text-xs text-slate-400 bg-slate-950/70 rounded-xl px-3 py-2 border border-slate-800/80">
                        💡 <strong className="text-slate-200">Tip:</strong> {tText(comp.earlyTips, lang)}
                      </div>
                    </div>
                  );
                })
              )}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
