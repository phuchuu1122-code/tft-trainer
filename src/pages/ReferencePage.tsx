import { useMemo, useState } from 'react';
import {
  ArrowDown,
  ArrowLeft,
  ArrowUp,
  CheckCircle2,
  Circle,
  RotateCcw,
  Search,
  X,
} from 'lucide-react';
import { useAppStore, type RefSubTab } from '../store/useAppStore';
import { UI_STRINGS, tText } from '../i18n/translations';
import {
  BAG_SIZES,
  CHAMPIONS,
  CHAMPION_MAP,
  COMPONENT_MAP,
  ITEM_COMPONENTS,
  ROLL_ODDS,
  TRAITS,
  TRAIT_MAP,
  UNLOCKABLE_CHAMPIONS,
  getAnyItemById,
} from '../data/set19';
import { getRecommendedItemsForChampion } from '../data/set19/recommendedItems';
import {
  ALL_UNIFIED_ITEMS,
  getChampionTiersForItem,
  getItemTierList,
  type ItemCategory,
} from '../engine/itemTierEngine';
import type { AugmentMetaTier } from '../types/tft';
import { ChampAvatar } from '../components/ChampAvatar';
import { TraitIcon } from '../components/TraitIcon';
import { ItemIcon } from '../components/ItemIcon';
import { ChampionDetailView } from '../components/ChampionDetailView';

const TIER_BADGE: Record<AugmentMetaTier, string> = {
  S: 'bg-rose-500 text-white shadow-sm shadow-rose-500/30',
  A: 'bg-amber-500 text-slate-950',
  B: 'bg-sky-500 text-slate-950',
  C: 'bg-emerald-600 text-white',
  D: 'bg-slate-600 text-slate-200',
};

const CAT_LABELS: Record<'all' | ItemCategory, { vi: string; en: string }> = {
  all: { vi: 'Tất cả', en: 'All' },
  standard: { vi: 'Đồ thường', en: 'Standard' },
  artifact: { vi: 'Tạo tác', en: 'Artifact' },
  radiant: { vi: 'Ánh sáng', en: 'Radiant' },
  emblem: { vi: 'Ấn tộc/hệ', en: 'Emblem' },
};

const CAT_ICONS: Partial<Record<ItemCategory, { url: string; borderClass: string }>> = {
  standard: {
    url: 'https://raw.communitydragon.org/latest/game/assets/characters/tft_armorykeycompleted/hud/icons2d/tft_armorykeycompleted_square.png',
    borderClass: 'border-slate-500/80',
  },
  artifact: {
    url: 'https://raw.communitydragon.org/latest/game/assets/maps/particles/tft/item_icons/pairs/doubleup_assistarmory_randomitem_ornn.png',
    borderClass: 'border-orange-500/80',
  },
  radiant: {
    url: 'https://raw.communitydragon.org/latest/game/assets/maps/particles/tft/item_icons/pairs/doubleup_assistarmory_randomitem_radiant.png',
    borderClass: 'border-amber-300/90',
  },
  emblem: {
    url: 'https://raw.communitydragon.org/latest/game/assets/characters/tft5_emblemarmorykey/hud/tft5_emblemarmorykey_square.png',
    borderClass: 'border-fuchsia-400/80',
  },
};

export function ReferencePage() {
  const {
    lang,
    referenceSubTab,
    setReferenceSubTab,
    inspectItemId,
    setInspectItemId,
    inspectChampId,
    setInspectChampId,
    unlockedIds,
    toggleUnlocked,
    resetUnlocked,
  } = useAppStore();

  // Safely handle legacy persisted 'unlocks' or 'comps' tab value
  const subTab: RefSubTab =
    referenceSubTab === 'champions' ||
    referenceSubTab === 'items' ||
    referenceSubTab === 'traits' ||
    referenceSubTab === 'odds'
      ? referenceSubTab
      : 'champions';

  // Champions + Unlock Tracker unified filters
  const [champSearch, setChampSearch] = useState('');
  const [champUnlockOnly, setChampUnlockOnly] = useState(false);
  const [champCostFilter, setChampCostFilter] = useState<number | 'all'>('all');
  const [champTraitFilter, setChampTraitFilter] = useState<string>('all');
  const [champRoleFilter, setChampRoleFilter] = useState<'all' | 'tank' | 'ad' | 'ap' | 'fighter' | 'utility'>('all');
  const [unlockCat, setUnlockCat] = useState<'all' | 'flexible' | 'capstone' | 'chase'>('all');

  // Item Tier List filters & inspected item/champion detail (synced with global store)
  const [selectedChampId, setSelectedChampId] = useState<string>('all');
  const inspectedItemId = inspectItemId;
  const setInspectedItemId = setInspectItemId;
  const inspectedChampId = inspectChampId;
  const setInspectedChampId = setInspectChampId;
  const [itemSortDir, setItemSortDir] = useState<'desc' | 'asc'>('desc');
  const [detailSortDir, setDetailSortDir] = useState<'desc' | 'asc'>('desc');
  const [detailChampSearch, setDetailChampSearch] = useState('');
  const [detailTierFilter, setDetailTierFilter] = useState<'all' | AugmentMetaTier>('all');
  const [itemCategory, setItemCategory] = useState<'all' | ItemCategory>('all');
  const [itemTierFilter, setItemTierFilter] = useState<'all' | AugmentMetaTier>('all');
  const [selectedComponent, setSelectedComponent] = useState<string>('all');
  const [itemSearch, setItemSearch] = useState('');

  const [traitSearch, setTraitSearch] = useState('');

  const filteredChampions = useMemo(() => {
    const q = champSearch.trim().toLowerCase();
    return CHAMPIONS.filter((c) => {
      if (champUnlockOnly && !c.isUnlockable) return false;
      if (champUnlockOnly && unlockCat !== 'all' && c.unlockCategory !== unlockCat) return false;
      if (champCostFilter !== 'all' && c.cost !== champCostFilter) return false;
      if (champTraitFilter !== 'all' && !c.traits.includes(champTraitFilter)) return false;
      if (champRoleFilter !== 'all' && c.role !== champRoleFilter) return false;
      if (!q) return true;
      return (
        c.name.en.toLowerCase().includes(q) ||
        c.name.vi.toLowerCase().includes(q) ||
        (c.unlockCondition?.en.toLowerCase().includes(q) ?? false) ||
        (c.unlockCondition?.vi.toLowerCase().includes(q) ?? false) ||
        c.traits.some((tid) => {
          const tr = TRAIT_MAP.get(tid);
          return tr && (tr.name.en.toLowerCase().includes(q) || tr.name.vi.toLowerCase().includes(q));
        })
      );
    }).sort((a, b) => a.cost - b.cost || a.name.en.localeCompare(b.name.en));
  }, [champSearch, champUnlockOnly, unlockCat, champCostFilter, champTraitFilter, champRoleFilter]);

  const itemTierRows = useMemo(() => {
    const TIER_ORD: Record<AugmentMetaTier, number> = { S: 0, A: 1, B: 2, C: 3, D: 4 };
    const allRows = getItemTierList(selectedChampId);
    const q = itemSearch.trim().toLowerCase();
    const filtered = allRows.filter((row) => {
      const it = row.item;
      if (itemCategory !== 'all' && it.category !== itemCategory) return false;
      if (itemTierFilter !== 'all' && row.tier !== itemTierFilter) return false;
      if (selectedComponent !== 'all') {
        if (!it.composition || !it.composition.includes(selectedComponent)) return false;
      }
      if (!q) return true;
      if (
        it.name.en.toLowerCase().includes(q) ||
        it.name.vi.toLowerCase().includes(q) ||
        it.desc.en.toLowerCase().includes(q) ||
        it.desc.vi.toLowerCase().includes(q)
      ) {
        return true;
      }
      return (it.composition ?? []).some((cid) => {
        const comp = COMPONENT_MAP.get(cid);
        return comp && (comp.name.en.toLowerCase().includes(q) || comp.name.vi.toLowerCase().includes(q));
      });
    });

    return filtered.sort((a, b) => {
      const tierDiff = TIER_ORD[a.tier] - TIER_ORD[b.tier];
      if (tierDiff !== 0) return itemSortDir === 'desc' ? tierDiff : -tierDiff;
      return itemSortDir === 'desc' ? a.delta - b.delta : b.delta - a.delta;
    });
  }, [selectedChampId, itemCategory, itemTierFilter, selectedComponent, itemSearch, itemSortDir]);

  const inspectedItemDetail = useMemo(
    () => (inspectedItemId ? getChampionTiersForItem(inspectedItemId) : null),
    [inspectedItemId]
  );

  const filteredDetailChamps = useMemo(() => {
    if (!inspectedItemDetail) return [];
    const TIER_ORD: Record<AugmentMetaTier, number> = { S: 0, A: 1, B: 2, C: 3, D: 4 };
    const q = detailChampSearch.trim().toLowerCase();
    const filtered = inspectedItemDetail.champions.filter((row) => {
      if (detailTierFilter !== 'all' && row.tier !== detailTierFilter) return false;
      if (!q) return true;
      return (
        row.champion.name.en.toLowerCase().includes(q) ||
        row.champion.name.vi.toLowerCase().includes(q)
      );
    });

    return filtered.sort((a, b) => {
      const tierDiff = TIER_ORD[a.tier] - TIER_ORD[b.tier];
      if (tierDiff !== 0) return detailSortDir === 'desc' ? tierDiff : -tierDiff;
      const costDiff = b.champion.cost - a.champion.cost;
      if (costDiff !== 0) return costDiff;
      return a.delta - b.delta;
    });
  }, [inspectedItemDetail, detailChampSearch, detailTierFilter, detailSortDir]);

  const filteredTraits = useMemo(() => {
    const q = traitSearch.trim().toLowerCase();
    return TRAITS.filter(
      (tr) =>
        !q ||
        tr.name.en.toLowerCase().includes(q) ||
        tr.name.vi.toLowerCase().includes(q) ||
        tr.description.en.toLowerCase().includes(q) ||
        tr.description.vi.toLowerCase().includes(q)
    );
  }, [traitSearch]);

  const selectedChampionObj =
    selectedChampId !== 'all' ? CHAMPION_MAP.get(selectedChampId) : undefined;

  const tabs: RefSubTab[] = ['champions', 'items', 'traits', 'odds'];

  if (inspectedChampId) {
    return (
      <ChampionDetailView
        championId={inspectedChampId}
        lang={lang}
        onBack={() => setInspectedChampId(null)}
        onSelectItem={(iid) => {
          setInspectedChampId(null);
          setReferenceSubTab('items');
          setInspectedItemId(iid);
        }}
      />
    );
  }

  return (
    <div className="space-y-5">
      <div>
        <h1 className="text-xl sm:text-2xl font-black text-white">
          {tText(UI_STRINGS.reference.title, lang)}
        </h1>
      </div>

      {/* Sub-navigation (Meta Comps removed since it has its own top-level tab) */}
      <div className="flex gap-1.5 overflow-x-auto pb-1">
        {tabs.map((tab) => (
          <button
            key={tab}
            onClick={() => setReferenceSubTab(tab)}
            className={`px-3.5 py-2 rounded-xl text-xs font-bold whitespace-nowrap transition cursor-pointer ${
              subTab === tab
                ? 'bg-sky-600 text-white shadow-sm'
                : 'bg-slate-900 border border-slate-800 text-slate-400 hover:text-white'
            }`}
          >
            {tText(UI_STRINGS.reference.tabs[tab], lang)}
          </button>
        ))}
      </div>

      {/* ================= TAB 1: CHAMPIONS (+ UNLOCK TRACKER FILTER) ================= */}
      {subTab === 'champions' && (
        <div className="space-y-4">
          {/* Unified Filter Card */}
          <div className="rounded-2xl border border-slate-800 bg-slate-900/70 p-4 space-y-3">
            {/* Top row: Search + All vs Unlock Tracker toggle */}
            <div className="flex flex-wrap items-center justify-between gap-2.5">
              <div className="relative flex-1 min-w-[200px] max-w-sm">
                <Search className="w-3.5 h-3.5 text-slate-500 absolute left-3 top-1/2 -translate-y-1/2" />
                <input
                  value={champSearch}
                  onChange={(e) => setChampSearch(e.target.value)}
                  placeholder={
                    lang === 'vi'
                      ? 'Tìm tướng, tộc/hệ hoặc cách mở khóa...'
                      : 'Search champion, trait, or unlock condition...'
                  }
                  className="w-full pl-8 pr-3 py-1.5 rounded-lg bg-slate-950 border border-slate-800 text-xs text-slate-100 focus:outline-none focus:border-sky-500"
                />
              </div>

              <div className="flex flex-wrap items-center gap-1.5">
                <button
                  type="button"
                  onClick={() => setChampUnlockOnly(false)}
                  className={`px-3 py-1.5 rounded-xl text-xs font-bold border transition cursor-pointer ${
                    !champUnlockOnly
                      ? 'bg-sky-600 border-sky-400 text-white shadow-sm'
                      : 'bg-slate-950 border-slate-800 text-slate-300 hover:border-slate-600'
                  }`}
                >
                  {lang === 'vi' ? `Tất cả tướng (${CHAMPIONS.length})` : `All Champions (${CHAMPIONS.length})`}
                </button>
                <button
                  type="button"
                  onClick={() => setChampUnlockOnly(true)}
                  className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl text-xs font-bold border transition cursor-pointer ${
                    champUnlockOnly
                      ? 'bg-fuchsia-600 border-fuchsia-400 text-white shadow-sm'
                      : 'bg-slate-950 border-slate-800 text-fuchsia-300 hover:border-fuchsia-500/50'
                  }`}
                >
                  <span>🔓 Unlock Tracker</span>
                  <span
                    className={`px-1.5 py-0.5 rounded text-[10px] font-black ${
                      champUnlockOnly ? 'bg-white/20 text-white' : 'bg-fuchsia-500/20 text-fuchsia-200'
                    }`}
                  >
                    {unlockedIds.length}/{UNLOCKABLE_CHAMPIONS.length}
                  </span>
                </button>
              </div>
            </div>

            {/* Second row: Cost + Trait + Role filters */}
            <div className="flex flex-wrap items-center gap-2 pt-2 border-t border-slate-800/80">
              {/* Cost pills */}
              <div className="flex flex-wrap items-center gap-1 bg-slate-950 p-1 rounded-xl border border-slate-800">
                {(['all', 1, 2, 3, 4, 5, 7] as const).map((cost) => (
                  <button
                    key={String(cost)}
                    type="button"
                    onClick={() => setChampCostFilter(cost)}
                    className={`px-2 py-1 rounded-lg text-[11px] font-bold cursor-pointer transition ${
                      champCostFilter === cost
                        ? 'bg-amber-500 text-slate-950'
                        : 'text-slate-400 hover:text-white'
                    }`}
                  >
                    {cost === 'all' ? (lang === 'vi' ? 'Mọi giá' : 'All') : `${cost}v`}
                  </button>
                ))}
              </div>

              {/* Trait dropdown */}
              <select
                value={champTraitFilter}
                onChange={(e) => setChampTraitFilter(e.target.value)}
                className="px-2.5 py-1.5 rounded-xl bg-slate-950 border border-slate-800 text-xs font-semibold text-slate-200 focus:outline-none focus:border-sky-500 cursor-pointer"
              >
                <option value="all">{tText(UI_STRINGS.builder.allTraits, lang)}</option>
                {[...TRAITS]
                  .sort((a, b) => tText(a.name, lang).localeCompare(tText(b.name, lang)))
                  .map((tr) => (
                    <option key={tr.id} value={tr.id}>
                      {tText(tr.name, lang)}
                    </option>
                  ))}
              </select>

              {/* Role pills */}
              <div className="flex flex-wrap items-center gap-1 bg-slate-950 p-1 rounded-xl border border-slate-800">
                {(
                  [
                    { id: 'all', label: lang === 'vi' ? 'Mọi vai trò' : 'All Roles' },
                    { id: 'tank', label: 'Tank' },
                    { id: 'ad', label: 'AD' },
                    { id: 'ap', label: 'AP' },
                    { id: 'fighter', label: 'Fighter' },
                    { id: 'utility', label: 'Utility' },
                  ] as const
                ).map((r) => (
                  <button
                    key={r.id}
                    type="button"
                    onClick={() => setChampRoleFilter(r.id)}
                    className={`px-2 py-1 rounded-lg text-[11px] font-bold cursor-pointer transition ${
                      champRoleFilter === r.id
                        ? 'bg-sky-600 text-white'
                        : 'text-slate-400 hover:text-white'
                    }`}
                  >
                    {r.label}
                  </button>
                ))}
              </div>

              {(champSearch || champCostFilter !== 'all' || champTraitFilter !== 'all' || champRoleFilter !== 'all' || champUnlockOnly) && (
                <button
                  type="button"
                  onClick={() => {
                    setChampSearch('');
                    setChampCostFilter('all');
                    setChampTraitFilter('all');
                    setChampRoleFilter('all');
                    setChampUnlockOnly(false);
                    setUnlockCat('all');
                  }}
                  className="ml-auto inline-flex items-center gap-1 px-2.5 py-1.5 rounded-lg bg-slate-800 hover:bg-slate-700 text-[11px] font-bold text-slate-300 cursor-pointer"
                >
                  <X className="w-3 h-3" />
                  <span>{lang === 'vi' ? 'Xóa lọc' : 'Clear'}</span>
                </button>
              )}
            </div>

            {/* Unlock Tracker progress bar & category filter (shown when Unlock Tracker filter is ON) */}
            {champUnlockOnly && (
              <div className="rounded-xl border border-fuchsia-500/30 bg-fuchsia-950/20 p-3 flex flex-wrap items-center justify-between gap-3">
                <div className="flex items-center gap-3">
                  <div>
                    <div className="text-[11px] text-fuchsia-300 font-semibold">
                      {tText(UI_STRINGS.reference.unlockedCount, lang)}
                    </div>
                    <div className="text-lg font-black text-white leading-tight">
                      {unlockedIds.length} / {UNLOCKABLE_CHAMPIONS.length}
                    </div>
                  </div>
                </div>
                <div className="flex flex-wrap items-center gap-2">
                  <select
                    value={unlockCat}
                    onChange={(e) => setUnlockCat(e.target.value as typeof unlockCat)}
                    className="px-2.5 py-1.5 rounded-lg bg-slate-950 border border-slate-800 text-xs text-slate-200 cursor-pointer"
                  >
                    <option value="all">{lang === 'vi' ? 'Tất cả loại mở khóa' : 'All Unlock Categories'}</option>
                    <option value="flexible">Flexible (1–4★)</option>
                    <option value="capstone">Capstone (5-Cost)</option>
                    <option value="chase">Chase (7-Cost)</option>
                  </select>
                  <button
                    type="button"
                    onClick={resetUnlocked}
                    className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-slate-800 hover:bg-slate-700 text-xs font-bold text-slate-200 cursor-pointer"
                  >
                    <RotateCcw className="w-3.5 h-3.5" />
                    <span>{tText(UI_STRINGS.reference.resetMatch, lang)}</span>
                  </button>
                </div>
              </div>
            )}
          </div>

          {/* Count header */}
          <div className="text-xs text-slate-400 font-semibold px-1">
            {lang === 'vi'
              ? `Hiển thị ${filteredChampions.length} / ${champUnlockOnly ? UNLOCKABLE_CHAMPIONS.length : CHAMPIONS.length} tướng — bấm vào tướng để xem Lối chơi & Build chi tiết.`
              : `Showing ${filteredChampions.length} / ${champUnlockOnly ? UNLOCKABLE_CHAMPIONS.length : CHAMPIONS.length} champions — click any champion for Builds & Positioning.`}
          </div>

          {/* Champions Grid */}
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-3">
            {filteredChampions.map((champ) => {
              const isDone = champ.isUnlockable && unlockedIds.includes(champ.id);
              const rec = getRecommendedItemsForChampion(champ);
              const recItems = [...rec.core, rec.optional].map((id) => getAnyItemById(id));

              return (
                <div
                  key={champ.id}
                  onClick={() => setInspectedChampId(champ.id)}
                  className={`cv-card text-left rounded-xl border p-3.5 flex items-start gap-3 transition cursor-pointer group/ccard ${
                    isDone
                      ? 'bg-emerald-950/25 border-emerald-500/50 hover:border-emerald-400'
                      : 'bg-slate-900/75 border-slate-800 hover:border-sky-500/60'
                  }`}
                >
                  <div className="shrink-0 transition-transform group-hover/ccard:scale-105">
                    <ChampAvatar champion={champ} size="md" showCost showUnlockBadge />
                  </div>

                  <div className="flex-1 min-w-0">
                    <div className="flex items-center justify-between gap-2">
                      <div className="flex items-center gap-1.5 min-w-0">
                        <span
                          className={`font-extrabold text-sm truncate group-hover/ccard:text-sky-300 transition-colors ${
                            isDone ? 'text-emerald-300 line-through' : 'text-white'
                          }`}
                        >
                          {tText(champ.name, lang)}
                        </span>
                        <span className="text-[10px] font-bold uppercase px-1.5 py-0.5 rounded bg-slate-800 text-slate-300 shrink-0">
                          {champ.role}
                        </span>
                        {champ.unlockCategory && (
                          <span
                            className={`text-[9px] font-bold uppercase px-1.5 py-0.5 rounded shrink-0 ${
                              champ.unlockCategory === 'chase'
                                ? 'bg-amber-500/20 text-amber-300 border border-amber-500/30'
                                : champ.unlockCategory === 'capstone'
                                  ? 'bg-fuchsia-500/20 text-fuchsia-300 border border-fuchsia-500/30'
                                  : 'bg-sky-500/15 text-sky-300'
                            }`}
                          >
                            {champ.unlockCategory}
                          </span>
                        )}
                      </div>

                      {champ.isUnlockable && (
                        <button
                          type="button"
                          onClick={(e) => {
                            e.stopPropagation();
                            toggleUnlocked(champ.id);
                          }}
                          title={
                            isDone
                              ? lang === 'vi'
                                ? 'Bỏ đánh dấu đã mở khóa'
                                : 'Unmark unlocked'
                              : lang === 'vi'
                                ? 'Đánh dấu đã mở khóa trong trận'
                                : 'Mark as unlocked in match'
                          }
                          className="p-0.5 rounded-full hover:bg-slate-800 transition cursor-pointer shrink-0"
                        >
                          {isDone ? (
                            <CheckCircle2 className="w-5 h-5 text-emerald-400" />
                          ) : (
                            <Circle className="w-5 h-5 text-slate-600 hover:text-fuchsia-400" />
                          )}
                        </button>
                      )}
                    </div>

                    {/* Traits */}
                    <div className="flex flex-wrap gap-1 mt-1">
                      {champ.traits.map((tid) => {
                        const tr = TRAIT_MAP.get(tid);
                        return (
                          <span
                            key={tid}
                            className="inline-flex items-center gap-1 text-[10px] px-1.5 py-0.5 rounded bg-slate-950 text-slate-300 border border-slate-800/80"
                          >
                            <TraitIcon trait={tr} size="xs" />
                            <span>{tText(tr?.name, lang)}</span>
                          </span>
                        );
                      })}
                    </div>

                    {/* Recommended 3 BiS items preview */}
                    <div className="flex items-center gap-1.5 mt-2">
                      <span className="text-[10px] font-bold text-slate-500 uppercase">BiS:</span>
                      <div className="flex items-center gap-1">
                        {recItems.map((it, idx) =>
                          it ? (
                            <ItemIcon key={idx} icon={it.icon} name={tText(it.name, lang)} size="xs" />
                          ) : null
                        )}
                      </div>
                    </div>

                    {/* Unlock condition if unlockable */}
                    {champ.isUnlockable && champ.unlockCondition && (
                      <p className="mt-1.5 text-[11px] text-fuchsia-200/90 leading-snug bg-fuchsia-950/30 border border-fuchsia-500/20 rounded-lg px-2 py-1">
                        🔓 {tText(champ.unlockCondition, lang)}
                      </p>
                    )}
                  </div>
                </div>
              );
            })}
          </div>

          {filteredChampions.length === 0 && (
            <div className="rounded-2xl border border-slate-800 bg-slate-900/50 p-8 text-center text-xs text-slate-400">
              {lang === 'vi' ? 'Không tìm thấy tướng nào phù hợp với bộ lọc.' : 'No champions match the current filters.'}
            </div>
          )}
        </div>
      )}

      {/* ================= TAB 2: METATFT ITEM TIER LIST & ITEM DETAIL ================= */}
      {subTab === 'items' && inspectedItemDetail ? (
        <div className="space-y-4">
          {/* Back button */}
          <button
            onClick={() => {
              setInspectedItemId(null);
              setDetailChampSearch('');
              setDetailTierFilter('all');
            }}
            className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-slate-900 hover:bg-slate-800 border border-slate-700 text-xs font-bold text-slate-200 cursor-pointer"
          >
            <ArrowLeft className="w-3.5 h-3.5" />
            <span>{lang === 'vi' ? 'Quay lại bảng Trang bị' : 'Back to Item Tier List'}</span>
          </button>

          {/* Top 2-column MetaTFT Item Summary + Top Champions */}
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-4">
            {/* Left: Item Overview */}
            <div className="lg:col-span-5 rounded-2xl border border-slate-800 bg-slate-900/80 p-4 space-y-3">
              <div className="flex items-start gap-3">
                <ItemIcon
                  icon={inspectedItemDetail.item.icon}
                  name={tText(inspectedItemDetail.item.name, lang)}
                  size="lg"
                  isEmblem={inspectedItemDetail.item.category === 'emblem'}
                  className="w-12 h-12"
                />
                <div className="min-w-0 flex-1">
                  <div className="flex items-center gap-2 flex-wrap">
                    <h2 className="text-lg font-black text-white">
                      {tText(inspectedItemDetail.item.name, lang)}
                    </h2>
                    <span
                      className={`inline-flex items-center justify-center w-6 h-6 rounded font-black text-xs ${
                        TIER_BADGE[inspectedItemDetail.globalRow.tier]
                      }`}
                    >
                      {inspectedItemDetail.globalRow.tier}
                    </span>
                  </div>
                  <div className="flex items-center gap-2 mt-1">
                    <span className="text-[10px] font-bold uppercase px-2 py-0.5 rounded bg-slate-800 text-slate-300">
                      {tText(CAT_LABELS[inspectedItemDetail.item.category], lang)}
                    </span>
                    {inspectedItemDetail.item.composition &&
                      inspectedItemDetail.item.composition.length === 2 && (
                        <div className="flex items-center gap-1 text-[11px] text-slate-400">
                          <ItemIcon
                            icon={COMPONENT_MAP.get(inspectedItemDetail.item.composition[0])?.icon}
                            name=""
                            size="xs"
                          />
                          <span>+</span>
                          <ItemIcon
                            icon={COMPONENT_MAP.get(inspectedItemDetail.item.composition[1])?.icon}
                            name=""
                            size="xs"
                          />
                        </div>
                      )}
                  </div>
                </div>
              </div>

              <p className="text-xs text-slate-300 bg-slate-950/80 border border-slate-800 rounded-xl p-3 leading-relaxed">
                {tText(inspectedItemDetail.item.desc, lang)}
              </p>

              <div className="grid grid-cols-3 gap-2 text-center">
                <div className="rounded-xl bg-slate-950/80 border border-slate-800 p-2.5">
                  <div className="text-lg font-black text-emerald-400">
                    {inspectedItemDetail.globalRow.avgPlace.toFixed(2)}
                  </div>
                  <div className="text-[10px] text-slate-400">
                    {lang === 'vi' ? 'Hạng TB' : 'Avg Place'}
                  </div>
                </div>
                <div className="rounded-xl bg-slate-950/80 border border-slate-800 p-2.5">
                  <div
                    className={`text-lg font-black ${
                      inspectedItemDetail.globalRow.delta <= 0 ? 'text-emerald-400' : 'text-rose-400'
                    }`}
                  >
                    {inspectedItemDetail.globalRow.delta > 0
                      ? `+${inspectedItemDetail.globalRow.delta.toFixed(2)}`
                      : inspectedItemDetail.globalRow.delta.toFixed(2)}
                  </div>
                  <div className="text-[10px] text-slate-400">
                    {lang === 'vi' ? 'Biến Động' : 'Delta'}
                  </div>
                </div>
                <div className="rounded-xl bg-slate-950/80 border border-slate-800 p-2.5">
                  <div className="text-lg font-black text-sky-400">
                    {inspectedItemDetail.globalRow.winRate.toFixed(1)}%
                  </div>
                  <div className="text-[10px] text-slate-400">
                    {lang === 'vi' ? 'Tỷ Lệ Thắng' : 'Win %'}
                  </div>
                </div>
              </div>
            </div>

            {/* Right: Top 6 Best Holders Preview */}
            <div className="lg:col-span-7 rounded-2xl border border-slate-800 bg-slate-900/80 p-4 space-y-2.5">
              <h3 className="text-xs font-extrabold uppercase tracking-wider text-amber-300">
                🏆 {lang === 'vi' ? 'Top Tướng Cầm Trang Bị Này Mạnh Nhất' : 'Top Champions Using This Item'}
              </h3>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                {inspectedItemDetail.champions.slice(0, 6).map((row) => (
                  <button
                    key={row.champion.id}
                    type="button"
                    onClick={() => setInspectedChampId(row.champion.id)}
                    className="w-full text-left rounded-xl border border-slate-800 hover:border-amber-400/60 bg-slate-950/80 p-2.5 flex items-center justify-between gap-2 transition cursor-pointer"
                  >
                    <div className="flex items-center gap-2 min-w-0">
                      <ChampAvatar champion={row.champion} size="sm" showCost showUnlockBadge />
                      <div className="min-w-0">
                        <div className="text-xs font-bold text-white truncate">
                          {tText(row.champion.name, lang)}
                        </div>
                        <div className="text-[10px] text-slate-400 truncate">
                          {tText(row.fitLabel, lang)}
                        </div>
                      </div>
                    </div>
                    <div className="flex items-center gap-2 shrink-0 text-right">
                      <div>
                        <div className="text-xs font-extrabold text-emerald-400">
                          {row.delta > 0 ? `+${row.delta.toFixed(2)}` : row.delta.toFixed(2)}
                        </div>
                        <div className="text-[10px] text-slate-400">{row.avgPlace.toFixed(2)}</div>
                      </div>
                      <span
                        className={`w-6 h-6 rounded font-black text-xs flex items-center justify-center ${TIER_BADGE[row.tier]}`}
                      >
                        {row.tier}
                      </span>
                    </div>
                  </button>
                ))}
              </div>
            </div>
          </div>

          {/* Full Champion Tier Table for this Item */}
          <div className="rounded-2xl border border-slate-800 bg-slate-900/75 overflow-hidden">
            <div className="p-3.5 border-b border-slate-800 flex flex-wrap items-center justify-between gap-2.5">
              <div className="flex items-center gap-1.5">
                <span className="text-xs font-bold text-slate-300 mr-1">
                  {lang === 'vi' ? 'Xếp loại Tướng:' : 'Champion Tier:'}
                </span>
                <button
                  onClick={() => setDetailTierFilter('all')}
                  className={`px-2 py-1 rounded-md text-[11px] font-bold cursor-pointer ${
                    detailTierFilter === 'all'
                      ? 'bg-sky-600 text-white'
                      : 'bg-slate-950 border border-slate-800 text-slate-400'
                  }`}
                >
                  {lang === 'vi' ? 'Tất cả' : 'All'}
                </button>
                {(['S', 'A', 'B', 'C', 'D'] as const).map((t) => (
                  <button
                    key={t}
                    onClick={() => setDetailTierFilter(t)}
                    className={`w-7 py-1 rounded-md text-[11px] font-black cursor-pointer ${
                      detailTierFilter === t
                        ? TIER_BADGE[t] + ' ring-2 ring-white/60'
                        : 'bg-slate-950 border border-slate-800 text-slate-300'
                    }`}
                  >
                    {t}
                  </button>
                ))}
              </div>

              <div className="relative min-w-[200px]">
                <Search className="w-3.5 h-3.5 text-slate-500 absolute left-3 top-1/2 -translate-y-1/2" />
                <input
                  value={detailChampSearch}
                  onChange={(e) => setDetailChampSearch(e.target.value)}
                  placeholder={tText(UI_STRINGS.builder.searchChamp, lang)}
                  className="w-full pl-8 pr-3 py-1.5 rounded-lg bg-slate-950 border border-slate-800 text-xs text-slate-100 focus:outline-none focus:border-sky-500"
                />
              </div>
            </div>

            <div className="overflow-x-auto">
              <table className="w-full text-xs text-left">
                <thead className="bg-slate-950 text-slate-400 border-b border-slate-800 text-[11px] uppercase tracking-wider">
                  <tr>
                    <th className="py-3 px-4">{lang === 'vi' ? 'Tướng' : 'Champion'}</th>
                    <th className="py-3 px-3 text-center">
                      <button
                        type="button"
                        onClick={() => setDetailSortDir((d) => (d === 'desc' ? 'asc' : 'desc'))}
                        className="inline-flex items-center gap-1 hover:text-white cursor-pointer"
                        title={lang === 'vi' ? 'Bấm để sắp xếp Bậc tăng/giảm dần' : 'Toggle Tier sort'}
                      >
                        <span>{lang === 'vi' ? 'Bậc' : 'Tier'}</span>
                        {detailSortDir === 'desc' ? (
                          <ArrowDown className="w-3 h-3 text-amber-400" />
                        ) : (
                          <ArrowUp className="w-3 h-3 text-amber-400" />
                        )}
                      </button>
                    </th>
                    <th className="py-3 px-3 text-center">{lang === 'vi' ? 'Hạng TB' : 'Avg Place'}</th>
                    <th className="py-3 px-3 text-center">{lang === 'vi' ? 'Biến Động Thứ Hạng' : 'Delta'}</th>
                    <th className="py-3 px-3 text-center">{lang === 'vi' ? 'Tỷ Lệ Thắng' : 'Win %'}</th>
                    <th className="py-3 px-4 text-right">{lang === 'vi' ? 'Đánh giá' : 'Fit'}</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-800/70">
                  {filteredDetailChamps.map((row) => (
                    <tr
                      key={row.champion.id}
                      onClick={() => setInspectedChampId(row.champion.id)}
                      className="hover:bg-slate-800/55 transition cursor-pointer"
                    >
                      <td className="py-2.5 px-4">
                        <div className="flex items-center gap-2.5">
                          <ChampAvatar champion={row.champion} size="sm" showCost showUnlockBadge />
                          <div>
                            <div className="font-bold text-slate-100 text-xs sm:text-sm">
                              {tText(row.champion.name, lang)}
                            </div>
                            <div className="flex items-center gap-1 mt-0.5">
                              {row.champion.traits.map((tid) => (
                                <TraitIcon key={tid} trait={TRAIT_MAP.get(tid)} size="xs" />
                              ))}
                            </div>
                          </div>
                        </div>
                      </td>
                      <td className="py-2.5 px-3 text-center">
                        <span
                          className={`inline-flex items-center justify-center w-7 h-7 rounded-md font-black text-xs ${TIER_BADGE[row.tier]}`}
                        >
                          {row.tier}
                        </span>
                      </td>
                      <td className="py-2.5 px-3 text-center font-extrabold text-slate-100">
                        {row.avgPlace.toFixed(2)}
                      </td>
                      <td
                        className={`py-2.5 px-3 text-center font-extrabold ${
                          row.delta <= -0.2
                            ? 'text-emerald-400'
                            : row.delta <= 0.05
                              ? 'text-slate-200'
                              : 'text-rose-400'
                        }`}
                      >
                        {row.delta > 0 ? `+${row.delta.toFixed(2)}` : row.delta.toFixed(2)}
                      </td>
                      <td className="py-2.5 px-3 text-center font-semibold text-slate-200">
                        {row.winRate.toFixed(1)}%
                      </td>
                      <td className="py-2.5 px-4 text-right text-[11px] text-slate-300 font-medium">
                        {tText(row.fitLabel, lang)}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        </div>
      ) : subTab === 'items' && (
        <div className="space-y-4">
          {/* Controls Card */}
          <div className="rounded-2xl border border-slate-800 bg-slate-900/70 p-4 space-y-3.5">
            {/* Row 1: Champion Selector + Search */}
            <div className="flex flex-wrap items-center justify-between gap-3">
              <div className="flex flex-wrap items-center gap-2">
                <span className="text-xs font-extrabold text-amber-300">
                  {lang === 'vi' ? '🎯 Xem Tier trên tướng:' : '🎯 Champion Tier:'}
                </span>
                <select
                  value={selectedChampId}
                  onChange={(e) => setSelectedChampId(e.target.value)}
                  className="px-3 py-1.5 rounded-xl bg-slate-950 border border-slate-700 text-xs font-bold text-white focus:outline-none focus:border-amber-500 cursor-pointer min-w-[200px]"
                >
                  <option value="all">
                    {lang === 'vi' ? 'Tất cả tướng (Bảng xếp hạng chung)' : 'All Champions (Global Tier List)'}
                  </option>
                  {CHAMPIONS.map((c) => (
                    <option key={c.id} value={c.id}>
                      [{c.cost}g] {tText(c.name, lang)} ({c.role.toUpperCase()})
                    </option>
                  ))}
                </select>
                {selectedChampionObj && (
                  <button
                    onClick={() => setSelectedChampId('all')}
                    className="inline-flex items-center gap-1 px-2 py-1 rounded-lg bg-amber-500/20 border border-amber-400/50 text-amber-200 text-[11px] font-bold cursor-pointer"
                  >
                    <ChampAvatar champion={selectedChampionObj} size="xs" />
                    <span>{tText(selectedChampionObj.name, lang)}</span>
                    <X className="w-3 h-3" />
                  </button>
                )}
              </div>

              <div className="relative flex-1 min-w-[200px] max-w-xs">
                <Search className="w-3.5 h-3.5 text-slate-500 absolute left-3 top-1/2 -translate-y-1/2" />
                <input
                  value={itemSearch}
                  onChange={(e) => setItemSearch(e.target.value)}
                  placeholder={lang === 'vi' ? 'Tìm đồ thường, tạo tác, ánh sáng, ấn...' : 'Search item, artifact, radiant, emblem...'}
                  className="w-full pl-8 pr-3 py-1.5 rounded-lg bg-slate-950 border border-slate-800 text-xs text-slate-100 placeholder:text-slate-500 focus:outline-none focus:border-amber-500"
                />
              </div>
            </div>

            {/* Row 2: Item Category & Meta Tier filters */}
            <div className="flex flex-wrap items-center justify-between gap-2.5 pt-1 border-t border-slate-800/80">
              {/* Category pills */}
              <div className="flex flex-wrap items-center gap-1.5">
                <span className="text-[11px] font-bold text-slate-400">
                  {lang === 'vi' ? 'Loại:' : 'Type:'}
                </span>
                {(['all', 'standard', 'artifact', 'radiant', 'emblem'] as const).map((cat) => {
                  const count =
                    cat === 'all'
                      ? ALL_UNIFIED_ITEMS.length
                      : ALL_UNIFIED_ITEMS.filter((i) => i.category === cat).length;
                  return (
                    <button
                      key={cat}
                      onClick={() => setItemCategory(cat)}
                      className={`inline-flex items-center gap-1.5 px-2.5 py-1 rounded-lg text-[11px] font-bold transition cursor-pointer ${
                        itemCategory === cat
                          ? 'bg-sky-600 text-white'
                          : 'bg-slate-950 border border-slate-800 text-slate-300 hover:border-slate-600'
                      }`}
                    >
                      {cat !== 'all' && CAT_ICONS[cat] && (
                        <img
                          src={CAT_ICONS[cat]!.url}
                          alt={tText(CAT_LABELS[cat], lang)}
                          className={`w-5 h-5 rounded object-cover border shrink-0 ${CAT_ICONS[cat]!.borderClass}`}
                        />
                      )}
                      <span>
                        {tText(CAT_LABELS[cat], lang)} ({count})
                      </span>
                    </button>
                  );
                })}
              </div>

              {/* Tier S/A/B/C/D pills */}
              <div className="flex items-center gap-1">
                <span className="text-[11px] font-bold text-slate-400 mr-0.5">
                  {lang === 'vi' ? 'Bậc:' : 'Tier:'}
                </span>
                <button
                  onClick={() => setItemTierFilter('all')}
                  className={`px-2 py-1 rounded-md text-[11px] font-bold cursor-pointer ${
                    itemTierFilter === 'all'
                      ? 'bg-slate-700 text-white'
                      : 'bg-slate-950 border border-slate-800 text-slate-400'
                  }`}
                >
                  {lang === 'vi' ? 'Tất cả' : 'All'}
                </button>
                {(['S', 'A', 'B', 'C', 'D'] as const).map((tier) => (
                  <button
                    key={tier}
                    onClick={() => setItemTierFilter(tier)}
                    className={`w-7 py-1 rounded-md text-[11px] font-black cursor-pointer ${
                      itemTierFilter === tier
                        ? TIER_BADGE[tier] + ' ring-2 ring-white/60'
                        : 'bg-slate-950 border border-slate-800 text-slate-300 hover:border-slate-600'
                    }`}
                  >
                    {tier}
                  </button>
                ))}
              </div>
            </div>

            {/* Row 3: Component filter (for craftable recipes) */}
            <div className="flex flex-wrap items-center gap-1.5 pt-1 border-t border-slate-800/80">
              <span className="text-[11px] font-bold text-slate-400 mr-1">
                {lang === 'vi' ? 'Lọc mảnh ghép:' : 'Component:'}
              </span>
              <button
                onClick={() => setSelectedComponent('all')}
                className={`px-2 py-1 rounded-lg text-[11px] font-bold cursor-pointer ${
                  selectedComponent === 'all'
                    ? 'bg-amber-500 text-slate-950'
                    : 'bg-slate-950 border border-slate-800 text-slate-400 hover:text-white'
                }`}
              >
                {tText(UI_STRINGS.reference.allComponents, lang)}
              </button>
              {ITEM_COMPONENTS.map((comp) => (
                <button
                  key={comp.id}
                  onClick={() => setSelectedComponent(selectedComponent === comp.id ? 'all' : comp.id)}
                  title={tText(comp.name, lang)}
                  className={`inline-flex items-center gap-1 px-2 py-1 rounded-lg text-[11px] font-semibold cursor-pointer ${
                    selectedComponent === comp.id
                      ? 'bg-amber-500 text-slate-950 font-bold'
                      : 'bg-slate-950 border border-slate-800 text-slate-300 hover:border-slate-600'
                  }`}
                >
                  <ItemIcon icon={comp.icon} name={tText(comp.name, lang)} size="xs" />
                  <span className="hidden md:inline">{tText(comp.name, lang)}</span>
                </button>
              ))}
            </div>
          </div>

          {/* MetaTFT-style Item Tier Table */}
          <div className="rounded-2xl border border-slate-800 bg-slate-900/75 overflow-hidden">
            <div className="overflow-x-auto">
              <table className="w-full text-xs text-left">
                <thead className="bg-slate-950 text-slate-400 border-b border-slate-800 text-[11px] uppercase tracking-wider">
                  <tr>
                    <th className="py-3 px-4">{lang === 'vi' ? 'Trang Bị' : 'Item'}</th>
                    <th className="py-3 px-3 text-center">
                      <button
                        type="button"
                        onClick={() => setItemSortDir((d) => (d === 'desc' ? 'asc' : 'desc'))}
                        className="inline-flex items-center gap-1 hover:text-white cursor-pointer"
                        title={lang === 'vi' ? 'Bấm để sắp xếp Bậc tăng/giảm dần' : 'Toggle Tier sort'}
                      >
                        <span>{lang === 'vi' ? 'Bậc' : 'Tier'}</span>
                        {itemSortDir === 'desc' ? (
                          <ArrowDown className="w-3 h-3 text-amber-400" />
                        ) : (
                          <ArrowUp className="w-3 h-3 text-amber-400" />
                        )}
                      </button>
                    </th>
                    <th className="py-3 px-3 text-center">{lang === 'vi' ? 'Hạng TB' : 'Avg Place'}</th>
                    <th className="py-3 px-3 text-center">{lang === 'vi' ? 'Biến Động' : 'Delta'}</th>
                    <th className="py-3 px-3 text-center">{lang === 'vi' ? 'Tỷ Lệ Thắng' : 'Win %'}</th>
                    <th className="py-3 px-4 text-right">
                      {selectedChampionObj
                        ? lang === 'vi'
                          ? `Hiệu quả trên ${tText(selectedChampionObj.name, lang)}`
                          : `Fit on ${tText(selectedChampionObj.name, lang)}`
                        : lang === 'vi'
                          ? 'Tướng Phổ Biến (Bấm để lọc)'
                          : 'Popular Champions (Click to filter)'}
                    </th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-800/70">
                  {itemTierRows.map((row) => {
                    const { item, tier, avgPlace, delta, winRate, topChampions } = row;
                    const deltaColor =
                      delta <= -0.2
                        ? 'text-emerald-400'
                        : delta <= 0.05
                          ? 'text-slate-200'
                          : 'text-rose-400';
                    const avgColor =
                      avgPlace <= 4.1
                        ? 'text-emerald-400'
                        : avgPlace <= 4.45
                          ? 'text-amber-300'
                          : 'text-slate-300';

                    return (
                      <tr
                        key={item.id}
                        onClick={() => setInspectedItemId(item.id)}
                        className="hover:bg-slate-800/55 transition cursor-pointer"
                      >
                        {/* Item Icon + Name + Category + Recipe */}
                        <td className="py-2.5 px-4">
                          <div className="flex items-center gap-3">
                            <ItemIcon
                              icon={item.icon}
                              name={tText(item.name, lang)}
                              size="md"
                              isEmblem={item.category === 'emblem'}
                            />
                            <div className="min-w-0">
                              <div className="flex items-center gap-1.5 flex-wrap">
                                <span className="font-bold text-slate-100 text-xs sm:text-sm">
                                  {tText(item.name, lang)}
                                </span>
                                <span
                                  className={`text-[9px] font-bold uppercase px-1.5 py-0.2 rounded ${
                                    item.category === 'artifact'
                                      ? 'bg-amber-500/20 text-amber-300 border border-amber-500/30'
                                      : item.category === 'radiant'
                                        ? 'bg-sky-500/20 text-sky-300 border border-sky-500/30'
                                        : item.category === 'emblem'
                                          ? 'bg-fuchsia-500/20 text-fuchsia-300 border border-fuchsia-500/30'
                                          : 'bg-slate-800 text-slate-400'
                                  }`}
                                >
                                  {tText(CAT_LABELS[item.category], lang)}
                                </span>
                              </div>
                              {item.composition && item.composition.length === 2 ? (
                                <div className="flex items-center gap-1 mt-0.5 text-[10px] text-slate-400">
                                  <ItemIcon icon={COMPONENT_MAP.get(item.composition[0])?.icon} name="" size="xs" />
                                  <span>+</span>
                                  <ItemIcon icon={COMPONENT_MAP.get(item.composition[1])?.icon} name="" size="xs" />
                                  <span className="ml-1 truncate max-w-[220px] hidden sm:inline">
                                    {tText(item.desc, lang)}
                                  </span>
                                </div>
                              ) : (
                                <div className="text-[10px] text-slate-400 truncate max-w-[260px] mt-0.5">
                                  {tText(item.desc, lang)}
                                </div>
                              )}
                            </div>
                          </div>
                        </td>

                        {/* Tier Badge */}
                        <td className="py-2.5 px-3 text-center">
                          <span
                            className={`inline-flex items-center justify-center w-7 h-7 rounded-md font-black text-xs ${TIER_BADGE[tier]}`}
                          >
                            {tier}
                          </span>
                        </td>

                        {/* Avg Place */}
                        <td className={`py-2.5 px-3 text-center font-extrabold ${avgColor}`}>
                          {avgPlace.toFixed(2)}
                        </td>

                        {/* Delta */}
                        <td className={`py-2.5 px-3 text-center font-extrabold ${deltaColor}`}>
                          {delta > 0 ? `+${delta.toFixed(2)}` : delta.toFixed(2)}
                        </td>

                        {/* Win Rate */}
                        <td className="py-2.5 px-3 text-center font-semibold text-slate-200">
                          {winRate.toFixed(1)}%
                        </td>

                        {/* Popular Champions */}
                        <td className="py-2.5 px-4">
                          <div className="flex items-center justify-end gap-1.5">
                            {topChampions.map((c) => (
                              <button
                                key={c.id}
                                type="button"
                                onClick={(e) => {
                                  e.stopPropagation();
                                  setInspectedChampId(c.id);
                                }}
                                title={`${lang === 'vi' ? 'Xem lối chơi & build của' : 'View champion builds for'} ${tText(c.name, lang)}`}
                                className="rounded-full overflow-hidden hover:scale-110 transition cursor-pointer"
                              >
                                <ChampAvatar champion={c} size="xs" className="rounded-full" />
                              </button>
                            ))}
                          </div>
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>

            {itemTierRows.length === 0 && (
              <div className="p-8 text-center text-xs text-slate-400">
                {lang === 'vi' ? 'Không tìm thấy trang bị phù hợp với bộ lọc.' : 'No items match the current filters.'}
              </div>
            )}
          </div>
        </div>
      )}

      {/* ================= TAB 3: TRAITS ================= */}
      {subTab === 'traits' && (
        <div className="space-y-4">
          <div className="relative max-w-sm">
            <Search className="w-3.5 h-3.5 text-slate-500 absolute left-3 top-1/2 -translate-y-1/2" />
            <input
              value={traitSearch}
              onChange={(e) => setTraitSearch(e.target.value)}
              placeholder={lang === 'vi' ? 'Tìm tộc / hệ...' : 'Search traits...'}
              className="w-full pl-8 pr-3 py-2 rounded-xl bg-slate-900 border border-slate-800 text-xs text-slate-100 focus:outline-none focus:border-sky-500"
            />
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
            {filteredTraits.map((tr) => {
              const members = CHAMPIONS.filter((c) => c.traits.includes(tr.id));
              return (
                <div
                  key={tr.id}
                  className="rounded-2xl border border-slate-800 bg-slate-900/70 p-4 space-y-2.5"
                >
                  <div className="flex items-center justify-between gap-2">
                    <div className="flex items-center gap-2">
                      <div className="w-7 h-7 rounded-lg bg-slate-950 border border-slate-700 flex items-center justify-center">
                        <TraitIcon trait={tr} size="md" />
                      </div>
                      <span className="font-extrabold text-sm text-white">{tText(tr.name, lang)}</span>
                    </div>
                    <div className="flex items-center gap-1">
                      {tr.breakpoints.map((bp) => (
                        <span
                          key={bp.minUnits}
                          className="text-[11px] font-bold px-2 py-0.5 rounded bg-slate-950 border border-slate-700 text-slate-200"
                        >
                          {bp.minUnits}
                        </span>
                      ))}
                    </div>
                  </div>
                  <p className="text-xs text-slate-300 leading-relaxed">{tText(tr.description, lang)}</p>
                  <div className="flex flex-wrap gap-1.5 pt-1">
                    {members.map((c) => (
                      <button
                        key={c.id}
                        type="button"
                        onClick={() => setInspectedChampId(c.id)}
                        title={`${tText(c.name, lang)} — ${
                          lang === 'vi' ? 'Bấm để xem chi tiết tướng' : 'Click to view champion details'
                        }`}
                        className="flex items-center gap-1 pr-2 rounded-lg bg-slate-950 border border-slate-800 hover:border-sky-500/70 hover:bg-slate-900 transition cursor-pointer group/tchamp"
                      >
                        <ChampAvatar champion={c} size="xs" />
                        <span className="text-[10px] font-semibold text-slate-200 group-hover/tchamp:text-sky-300 transition-colors">
                          {tText(c.name, lang)}
                        </span>
                      </button>
                    ))}
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      )}

      {/* ================= TAB 4: ROLL ODDS ================= */}
      {subTab === 'odds' && (
        <div className="space-y-5">
          <div className="rounded-2xl border border-slate-800 bg-slate-900/70 overflow-hidden">
            <div className="overflow-x-auto">
              <table className="w-full text-xs text-center">
                <thead className="bg-slate-950 text-slate-300 border-b border-slate-800">
                  <tr>
                    <th className="py-3 px-3">{tText(UI_STRINGS.reference.levelCol, lang)}</th>
                    <th className="py-3 px-3 text-slate-300">1-Cost</th>
                    <th className="py-3 px-3 text-emerald-400">2-Cost</th>
                    <th className="py-3 px-3 text-sky-400">3-Cost</th>
                    <th className="py-3 px-3 text-fuchsia-400">4-Cost</th>
                    <th className="py-3 px-3 text-amber-400">5-Cost</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-800/70">
                  {ROLL_ODDS.map((row) => (
                    <tr key={row.level} className="hover:bg-slate-800/40">
                      <td className="py-2.5 px-3 font-black text-white">Lv {row.level}</td>
                      {row.odds.map((pct, idx) => (
                        <td
                          key={idx}
                          className={`py-2.5 px-3 font-bold ${
                            pct === 0
                              ? 'text-slate-700'
                              : idx === 0
                                ? 'text-slate-200'
                                : idx === 1
                                  ? 'text-emerald-300'
                                  : idx === 2
                                    ? 'text-sky-300'
                                    : idx === 3
                                      ? 'text-fuchsia-300'
                                      : 'text-amber-300'
                          }`}
                        >
                          {pct}%
                        </td>
                      ))}
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>

          <div className="rounded-2xl border border-slate-800 bg-slate-900/70 p-4 space-y-3">
            <h3 className="text-sm font-extrabold text-white">
              {tText(UI_STRINGS.reference.poolSizeTitle, lang)}
            </h3>
            <div className="grid grid-cols-2 sm:grid-cols-5 gap-2.5">
              {BAG_SIZES.map((b) => (
                <div
                  key={b.cost}
                  className="rounded-xl border border-slate-800 bg-slate-950 p-3 text-center"
                >
                  <div className="text-xs font-bold text-slate-400">{b.cost}-Cost</div>
                  <div className="text-2xl font-black text-white mt-0.5">{b.copies}</div>
                  <div className="text-[10px] text-slate-500">
                    {tText(UI_STRINGS.reference.copiesEach, lang)}
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
