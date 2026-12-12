import { useEffect, useMemo, useRef, useState } from 'react';
import {
  Bookmark,
  Check,
  ChevronDown,
  ChevronRight,
  LayoutGrid,
  List,
  Lock,
  Plus,
  Save,
  Search,
  Share2,
  Shield,
  Star,
  Trash2,
  Users,
  X,
} from 'lucide-react';
import { useAppStore } from '../store/useAppStore';
import { UI_STRINGS, tText } from '../i18n/translations';
import {
  CHAMPIONS,
  CHAMPION_MAP,
  EMBLEM_BY_ID_MAP,
  ITEM_EMBLEMS,
  ITEMS,
  TRAITS,
  TRAIT_MAP,
  getAnyItemById,
} from '../data/set19';
import { calculateSynergies, getCostBgClass, getCostBorderClass } from '../engine/synergyCalc';
import { getRecommendedItemsForChampion } from '../data/set19/recommendedItems';
import { ChampAvatar } from '../components/ChampAvatar';
import { SynergyBadge } from '../components/SynergyBadge';
import { TraitIcon } from '../components/TraitIcon';
import { ItemIcon } from '../components/ItemIcon';
import { CopyTeamCodeButton } from '../components/CopyTeamCodeButton';
import { encodeBoardToHash } from '../utils/shareBoard';

const ROWS = [0, 1, 2, 3];
const COLS = [0, 1, 2, 3, 4, 5, 6];

export function TeamBuilderPage() {
  const {
    lang,
    boardUnits,
    builderLevel,
    golemEmblems,
    savedBoards,
    setBuilderLevel,
    placeUnit,
    quickAddUnit,
    moveUnit,
    removeUnit,
    setUnitStars,
    addItemToUnit,
    removeItemFromUnit,
    setGolemEmblems,
    clearBoard,
    saveCurrentBoard,
    deleteSavedBoard,
    loadBoardToBuilder,
    openItemDetail,
  } = useAppStore();

  const [selectedCell, setSelectedCell] = useState<{ row: number; col: number } | null>(null);
  const [dragOverHex, setDragOverHex] = useState<string | null>(null);
  const selectedTeamItemRefs = useRef<Map<string, HTMLDivElement>>(new Map());

  useEffect(() => {
    if (!selectedCell) return;
    const key = `${selectedCell.row}-${selectedCell.col}`;
    const el = selectedTeamItemRefs.current.get(key);
    if (el) {
      el.scrollIntoView({ behavior: 'smooth', block: 'nearest' });
    }
  }, [selectedCell]);

  const [pickerTab, setPickerTab] = useState<'champions' | 'items'>('champions');
  const [champSearch, setChampSearch] = useState('');
  const [costFilter, setCostFilter] = useState<number | 'all'>('all');
  const [traitFilter, setTraitFilter] = useState<string>('all');
  const [sortBy, setSortBy] = useState<'cost_asc' | 'cost_desc' | 'name_asc'>('cost_asc');
  const [viewMode, setViewMode] = useState<'grid' | 'list'>('grid');

  const [itemSearch, setItemSearch] = useState('');
  const [boardName, setBoardName] = useState('');
  const [copied, setCopied] = useState(false);
  const [showGolemPicker, setShowGolemPicker] = useState(false);
  const [showSavedDrawer, setShowSavedDrawer] = useState(false);
  const [showInactiveTraits, setShowInactiveTraits] = useState(true);

  const unitByPos = useMemo(() => {
    const map = new Map<string, (typeof boardUnits)[number]>();
    for (const u of boardUnits) map.set(`${u.row}-${u.col}`, u);
    return map;
  }, [boardUnits]);

  const synergies = useMemo(
    () => calculateSynergies(boardUnits, golemEmblems, CHAMPION_MAP, TRAIT_MAP, EMBLEM_BY_ID_MAP),
    [boardUnits, golemEmblems]
  );

  const activeSynergies = useMemo(() => synergies.filter((s) => s.activeBreakpoint), [synergies]);
  const inactiveSynergies = useMemo(() => synergies.filter((s) => !s.activeBreakpoint), [synergies]);

  const selectedUnit = selectedCell ? unitByPos.get(`${selectedCell.row}-${selectedCell.col}`) : undefined;
  const selectedChamp = selectedUnit ? CHAMPION_MAP.get(selectedUnit.championId) : undefined;

  const remainingSlots = Math.max(0, builderLevel - boardUnits.length);

  const sortedBoardUnits = useMemo(() => {
    return [...boardUnits].sort((a, b) => {
      const ca = CHAMPION_MAP.get(a.championId);
      const cb = CHAMPION_MAP.get(b.championId);
      return (cb?.cost ?? 0) - (ca?.cost ?? 0) || a.row - b.row || a.col - b.col;
    });
  }, [boardUnits]);

  const filteredChampions = useMemo(() => {
    const q = champSearch.trim().toLowerCase();
    const list = CHAMPIONS.filter((c) => {
      if (costFilter !== 'all' && c.cost !== costFilter) return false;
      if (traitFilter !== 'all' && !c.traits.includes(traitFilter)) return false;
      if (!q) return true;
      return (
        c.name.en.toLowerCase().includes(q) ||
        c.name.vi.toLowerCase().includes(q) ||
        c.traits.some((tid) => {
          const tr = TRAIT_MAP.get(tid);
          return tr && (tr.name.en.toLowerCase().includes(q) || tr.name.vi.toLowerCase().includes(q));
        })
      );
    });

    return list.sort((a, b) => {
      if (sortBy === 'cost_asc') return a.cost - b.cost || a.name.en.localeCompare(b.name.en);
      if (sortBy === 'cost_desc') return b.cost - a.cost || a.name.en.localeCompare(b.name.en);
      return tText(a.name, lang).localeCompare(tText(b.name, lang));
    });
  }, [champSearch, costFilter, traitFilter, sortBy, lang]);

  const filteredEmblems = useMemo(() => {
    const q = itemSearch.trim().toLowerCase();
    return ITEM_EMBLEMS.filter(
      (e) => !q || e.name.en.toLowerCase().includes(q) || e.name.vi.toLowerCase().includes(q)
    );
  }, [itemSearch]);

  const filteredItems = useMemo(() => {
    const q = itemSearch.trim().toLowerCase();
    return ITEMS.filter(
      (i) => !q || i.name.en.toLowerCase().includes(q) || i.name.vi.toLowerCase().includes(q)
    );
  }, [itemSearch]);

  const getPreferredRow = (champId: string) => {
    const c = CHAMPION_MAP.get(champId);
    if (!c) return 0;
    if (c.role === 'tank') return 0;
    if (c.role === 'fighter') return 1;
    return 3;
  };

  const handleHexClick = (row: number, col: number) => {
    const existing = unitByPos.get(`${row}-${col}`);
    if (existing) {
      setSelectedCell({ row, col });
    } else if (selectedCell && unitByPos.has(`${selectedCell.row}-${selectedCell.col}`)) {
      moveUnit(selectedCell.row, selectedCell.col, row, col);
      setSelectedCell({ row, col });
    } else {
      setSelectedCell({ row, col });
    }
  };

  const handleDropOnHex = (e: React.DragEvent, row: number, col: number) => {
    e.preventDefault();
    setDragOverHex(null);
    const champId = e.dataTransfer.getData('text/champ-id');
    const itemId = e.dataTransfer.getData('text/item-id');
    const fromPos = e.dataTransfer.getData('text/board-pos');

    if (champId) {
      placeUnit(champId, row, col);
      setSelectedCell({ row, col });
    } else if (fromPos) {
      const [fr, fc] = fromPos.split('-').map(Number);
      moveUnit(fr, fc, row, col);
      setSelectedCell({ row, col });
    } else if (itemId && unitByPos.has(`${row}-${col}`)) {
      addItemToUnit(row, col, itemId);
      setSelectedCell({ row, col });
    }
  };

  const handleShare = async () => {
    if (boardUnits.length === 0) return;
    const encoded = encodeBoardToHash(boardUnits, golemEmblems);
    const url = `${window.location.origin}${window.location.pathname}?board=${encoded}`;
    try {
      await navigator.clipboard.writeText(url);
      setCopied(true);
      setTimeout(() => setCopied(false), 2200);
    } catch {
      window.history.replaceState(null, '', `?board=${encoded}`);
      setCopied(true);
      setTimeout(() => setCopied(false), 2200);
    }
  };

  const handleSave = () => {
    if (boardUnits.length === 0) return;
    saveCurrentBoard(boardName);
    setBoardName('');
  };

  return (
    <div className="space-y-4">
      {/* ================= TOP HEADER ================= */}
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h1 className="text-xl sm:text-2xl font-black text-white">
            {tText(UI_STRINGS.builder.title, lang)}
          </h1>
          <p className="text-xs text-slate-400 mt-0.5">
            {lang === 'vi'
              ? 'Tạo, thử nghiệm và tối ưu đội hình TFT Mùa 19 trực quan và nhanh chóng.'
              : 'Build, test, and optimize TFT Set 19 compositions intuitively.'}
          </p>
        </div>

        <button
          onClick={() => setShowSavedDrawer((v) => !v)}
          className={`inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl border text-xs font-bold transition cursor-pointer ${
            showSavedDrawer
              ? 'bg-emerald-600/25 border-emerald-400 text-emerald-200'
              : 'bg-slate-900 border-slate-700 text-slate-200 hover:border-slate-500'
          }`}
        >
          <Bookmark className="w-3.5 h-3.5 text-emerald-400" />
          <span>
            {tText(UI_STRINGS.builder.savedBoards, lang)} ({savedBoards.length})
          </span>
        </button>
      </div>

      {/* Expandable Saved Boards Drawer */}
      {showSavedDrawer && (
        <section className="rounded-2xl border border-emerald-500/30 bg-slate-900/90 p-4 space-y-3">
          <div className="flex items-center justify-between">
            <span className="text-xs font-extrabold uppercase tracking-wider text-emerald-300">
              {tText(UI_STRINGS.builder.savedBoards, lang)} ({savedBoards.length})
            </span>
            <button
              onClick={() => setShowSavedDrawer(false)}
              className="text-slate-400 hover:text-white cursor-pointer"
            >
              <X className="w-4 h-4" />
            </button>
          </div>
          {savedBoards.length === 0 ? (
            <p className="text-xs text-slate-500">{tText(UI_STRINGS.builder.emptySaved, lang)}</p>
          ) : (
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3">
              {savedBoards.map((board) => (
                <div
                  key={board.id}
                  className="rounded-xl border border-slate-800 bg-slate-950/80 p-3 flex flex-col justify-between gap-2"
                >
                  <div className="flex items-center justify-between gap-2">
                    <span className="font-bold text-xs text-white truncate">{board.name}</span>
                    <button
                      onClick={() => deleteSavedBoard(board.id)}
                      className="text-slate-500 hover:text-rose-400 cursor-pointer"
                    >
                      <Trash2 className="w-3.5 h-3.5" />
                    </button>
                  </div>
                  <div className="flex flex-wrap gap-1">
                    {board.units.slice(0, 8).map((u, idx) => {
                      const c = CHAMPION_MAP.get(u.championId);
                      if (!c) return null;
                      return (
                        <div key={idx} className={`w-6 h-6 rounded border overflow-hidden ${getCostBorderClass(c.cost)}`}>
                          <ChampAvatar champion={c} size="xs" />
                        </div>
                      );
                    })}
                  </div>
                  <button
                    onClick={() => {
                      loadBoardToBuilder(board.units, board.golemEmblems);
                      setShowSavedDrawer(false);
                    }}
                    className="w-full py-1.5 rounded-lg bg-slate-800 hover:bg-sky-600 text-xs font-bold text-slate-200 hover:text-white transition cursor-pointer"
                  >
                    {lang === 'vi' ? 'Nạp lên bàn cờ' : 'Load Board'}
                  </button>
                </div>
              ))}
            </div>
          )}
        </section>
      )}

      {/* ================= 3-COLUMN MAIN WORKSPACE ================= */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-4 items-start">
        {/* LEFT COLUMN (3 cols): TỘC / HỆ KÍCH HOẠT */}
        <aside className="lg:col-span-3 rounded-2xl border border-slate-800 bg-slate-900/60 p-3.5 space-y-3 order-2 lg:order-1">
          <div>
            <h2 className="text-sm font-extrabold text-white flex items-center gap-1.5">
              <Shield className="w-4 h-4 text-sky-400" />
              <span>{tText(UI_STRINGS.builder.activeTraits, lang)}</span>
            </h2>
            <p className="text-[11px] text-slate-400 mt-0.5">
              {lang === 'vi' ? 'Các tộc/hệ đang có trong đội hình của bạn.' : 'Traits currently present on your board.'}
            </p>
          </div>

          {/* Active Traits Group */}
          <div className="space-y-1.5">
            <div className="text-[11px] font-bold text-sky-300 flex items-center gap-1">
              <ChevronDown className="w-3.5 h-3.5" />
              <span>
                {lang === 'vi' ? 'Đang kích hoạt' : 'Active'} ({activeSynergies.length})
              </span>
            </div>
            {activeSynergies.length === 0 ? (
              <div className="text-[11px] text-slate-500 px-2 py-2 rounded-lg bg-slate-950/60 border border-slate-800/70">
                {lang === 'vi' ? 'Chưa có mốc tộc/hệ nào kích hoạt.' : 'No active breakpoints yet.'}
              </div>
            ) : (
              <div className="space-y-1.5 max-h-[240px] overflow-y-auto pr-0.5">
                {activeSynergies.map((syn) => (
                  <SynergyBadge key={syn.trait.id} synergy={syn} lang={lang} />
                ))}
              </div>
            )}
          </div>

          {/* Inactive Traits Group */}
          {inactiveSynergies.length > 0 && (
            <div className="space-y-1.5 pt-1 border-t border-slate-800/80">
              <button
                onClick={() => setShowInactiveTraits((v) => !v)}
                className="w-full text-left text-[11px] font-bold text-slate-400 hover:text-slate-200 flex items-center gap-1 cursor-pointer"
              >
                {showInactiveTraits ? <ChevronDown className="w-3.5 h-3.5" /> : <ChevronRight className="w-3.5 h-3.5" />}
                <span>
                  {lang === 'vi' ? 'Chưa kích hoạt' : 'Inactive'} ({inactiveSynergies.length})
                </span>
              </button>
              {showInactiveTraits && (
                <div className="space-y-1.5 max-h-[180px] overflow-y-auto pr-0.5">
                  {inactiveSynergies.map((syn) => (
                    <SynergyBadge key={syn.trait.id} synergy={syn} lang={lang} />
                  ))}
                </div>
              )}
            </div>
          )}

          {/* Golem Emblems */}
          <div className="pt-2 border-t border-slate-800 space-y-2">
            {golemEmblems.length > 0 && (
              <div className="flex flex-wrap gap-1">
                {golemEmblems.map((tid, idx) => {
                  const tr = TRAIT_MAP.get(tid);
                  if (!tr) return null;
                  return (
                    <button
                      key={`${tid}-${idx}`}
                      onClick={() => setGolemEmblems(golemEmblems.filter((_, i) => i !== idx))}
                      className="inline-flex items-center gap-1 px-2 py-0.5 rounded bg-fuchsia-950/70 border border-fuchsia-500/40 text-[11px] text-fuchsia-200 hover:bg-rose-950 cursor-pointer"
                    >
                      <TraitIcon trait={tr} size="xs" />
                      <span>{tText(tr.name, lang)}</span>
                      <X className="w-3 h-3" />
                    </button>
                  );
                })}
              </div>
            )}

            <button
              onClick={() => setShowGolemPicker((v) => !v)}
              className="w-full py-2 px-3 rounded-xl bg-sky-600/20 hover:bg-sky-600/30 border border-sky-500/40 text-sky-200 text-xs font-bold transition cursor-pointer"
            >
              {showGolemPicker
                ? lang === 'vi'
                  ? 'Đóng danh sách Ấn'
                  : 'Close Emblem Picker'
                : `+ ${tText(UI_STRINGS.builder.golemEmblems, lang)}`}
            </button>

            {showGolemPicker && (
              <div className="grid grid-cols-2 gap-1 max-h-40 overflow-y-auto p-1.5 rounded-xl bg-slate-950 border border-slate-800">
                {ITEM_EMBLEMS.map((emb) => (
                  <button
                    key={emb.id}
                    onClick={() => {
                      setGolemEmblems([...golemEmblems, emb.traitId]);
                      setShowGolemPicker(false);
                    }}
                    className="flex items-center gap-1.5 px-1.5 py-1 rounded text-[11px] text-left bg-slate-900 hover:bg-slate-800 text-slate-200 truncate cursor-pointer"
                  >
                    <ItemIcon icon={emb.icon} name={tText(emb.name, lang)} size="xs" isEmblem />
                    <span className="truncate">{tText(TRAIT_MAP.get(emb.traitId)?.name, lang)}</span>
                  </button>
                ))}
              </div>
            )}
          </div>
        </aside>

        {/* CENTER COLUMN (6 cols): BÀN CỜ LỤC GIÁC + HÀNG CHỜ */}
        <div className="lg:col-span-6 space-y-3 order-1 lg:order-2">
          {/* Board Card */}
          <div className="rounded-2xl border border-slate-800 bg-gradient-to-b from-slate-900/90 to-slate-950 p-3 sm:p-4 space-y-3">
            {/* Board Top Bar: Level + Counter + Share + Clear */}
            <div className="flex flex-wrap items-center justify-between gap-2 pb-2 border-b border-slate-800/80">
              <div className="flex items-center gap-2.5">
                <select
                  value={builderLevel}
                  onChange={(e) => setBuilderLevel(Number(e.target.value))}
                  className="px-2.5 py-1.5 rounded-lg bg-slate-950 border border-slate-700 text-xs font-bold text-white focus:outline-none focus:border-sky-500 cursor-pointer"
                >
                  {[1, 2, 3, 4, 5, 6, 7, 8, 9, 10].map((lv) => (
                    <option key={lv} value={lv}>
                      {lang === 'vi' ? `Cấp ${lv}` : `Level ${lv}`}
                    </option>
                  ))}
                </select>
                <div
                  className={`inline-flex items-center gap-1.5 text-xs font-bold ${
                    boardUnits.length > builderLevel ? 'text-amber-400' : 'text-slate-200'
                  }`}
                >
                  <Users className="w-3.5 h-3.5 text-sky-400" />
                  <span>
                    {tText(UI_STRINGS.builder.unitsOnBoard, lang)}: {boardUnits.length}/{builderLevel}
                  </span>
                </div>
              </div>

              <div className="flex items-center gap-1.5">
                <CopyTeamCodeButton units={boardUnits} lang={lang} size="sm" />
                <button
                  onClick={handleShare}
                  disabled={boardUnits.length === 0}
                  className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-lg bg-sky-600 hover:bg-sky-500 disabled:opacity-40 text-white text-xs font-bold transition cursor-pointer"
                >
                  {copied ? <Check className="w-3.5 h-3.5" /> : <Share2 className="w-3.5 h-3.5" />}
                  <span>{copied ? tText(UI_STRINGS.builder.linkCopied, lang) : tText(UI_STRINGS.builder.shareLink, lang)}</span>
                </button>
                <button
                  onClick={clearBoard}
                  disabled={boardUnits.length === 0 && golemEmblems.length === 0}
                  className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-lg bg-slate-800 hover:bg-rose-600/80 disabled:opacity-40 text-slate-200 text-xs font-bold transition cursor-pointer"
                >
                  <Trash2 className="w-3.5 h-3.5" />
                  <span>{tText(UI_STRINGS.builder.clearBoard, lang)}</span>
                </button>
              </div>
            </div>

            {/* 4x7 Hex Grid — fluid 100% width, zero horizontal/vertical scrollbars */}
            <div className="w-full pt-2.5 pb-3 px-0.5 overflow-visible">
              <div className="w-full max-w-[620px] mx-auto space-y-2.5">
                {ROWS.map((row) => (
                  <div
                    key={row}
                    className={`grid grid-cols-7 gap-1 sm:gap-1.5 ${
                      row % 2 === 1 ? 'pl-[7%]' : 'pr-[7%]'
                    }`}
                  >
                    {COLS.map((col) => {
                      const posKey = `${row}-${col}`;
                      const unit = unitByPos.get(posKey);
                      const champ = unit ? CHAMPION_MAP.get(unit.championId) : undefined;
                      const isSelected = selectedCell?.row === row && selectedCell?.col === col;
                      const isDragOver = dragOverHex === posKey;

                      return (
                        <div
                          key={posKey}
                          onClick={() => handleHexClick(row, col)}
                          onDragOver={(e) => {
                            e.preventDefault();
                            if (dragOverHex !== posKey) setDragOverHex(posKey);
                          }}
                          onDragLeave={() => {
                            if (dragOverHex === posKey) setDragOverHex(null);
                          }}
                          onDrop={(e) => handleDropOnHex(e, row, col)}
                          draggable={Boolean(unit)}
                          onDragStart={(e) => {
                            if (unit) e.dataTransfer.setData('text/board-pos', posKey);
                          }}
                          className={`relative aspect-[1/1.1] flex flex-col items-center justify-center cursor-pointer transition-transform hover:scale-105 group/hexunlock ${
                            isSelected || isDragOver ? 'scale-105 z-20' : 'hover:z-40'
                          }`}
                        >
                          <div
                            className={`w-full h-full hex-clip flex items-center justify-center p-[2.5px] ${
                              isDragOver
                                ? 'bg-sky-400'
                                : isSelected
                                  ? 'bg-sky-400'
                                  : champ
                                    ? getCostBgClass(champ.cost)
                                    : 'bg-slate-800/90 hover:bg-slate-700'
                            }`}
                          >
                            <div className="w-full h-full hex-clip bg-[#151821] flex flex-col items-center justify-center relative overflow-hidden">
                              {champ && unit ? (
                                <>
                                  {champ.icon ? (
                                    <img
                                      src={champ.icon}
                                      alt={champ.name.en}
                                      className="w-full h-full object-cover"
                                      onError={(e) => {
                                        (e.currentTarget as HTMLImageElement).style.display = 'none';
                                      }}
                                    />
                                  ) : (
                                    <span className="text-xs font-black text-white">
                                      {champ.name.en.slice(0, 3).toUpperCase()}
                                    </span>
                                  )}
                                  <div className="absolute inset-x-0 bottom-2 text-center bg-gradient-to-t from-black/85 via-black/55 to-transparent pt-2 pb-0.5 px-1">
                                    <div className="text-[9px] font-extrabold text-white drop-shadow truncate leading-tight">
                                      {tText(champ.name, lang)}
                                    </div>
                                  </div>
                                </>
                              ) : (
                                <Plus
                                  className={`w-4 h-4 ${
                                    isDragOver ? 'text-sky-400 scale-125' : 'text-slate-700'
                                  } transition`}
                                />
                              )}
                            </div>
                          </div>

                          {/* Unlockable padlock icon (top-left) + instant hover tooltip */}
                          {champ && champ.isUnlockable && (
                            <>
                              <div
                                title={tText(champ.unlockCondition, lang)}
                                className="absolute top-[14%] left-[4%] z-20 w-4 h-4 rounded-full bg-slate-950/90 border border-fuchsia-400/90 flex items-center justify-center shadow"
                              >
                                <Lock className="w-2.5 h-2.5 text-fuchsia-200" />
                              </div>
                              {champ.unlockCondition && (
                                <div
                                  role="tooltip"
                                  className="pointer-events-none opacity-0 group-hover/hexunlock:opacity-100 transition-opacity duration-150 absolute bottom-full left-1/2 -translate-x-1/2 mb-2.5 z-50 w-52 rounded-xl border border-fuchsia-500/60 bg-slate-950/95 px-2.5 py-2 shadow-xl shadow-black/70 backdrop-blur-sm text-left"
                                >
                                  <div className="text-[10px] font-extrabold text-fuchsia-300 flex items-center gap-1 mb-0.5">
                                    <span>🔓</span>
                                    <span>
                                      {lang === 'vi'
                                        ? `Cách mở khóa ${champ.name.vi}`
                                        : `Unlock ${champ.name.en}`}
                                    </span>
                                  </div>
                                  <p className="text-[11px] leading-snug text-slate-200 font-medium">
                                    {tText(champ.unlockCondition, lang)}
                                  </p>
                                  <div className="absolute top-full left-1/2 -translate-x-1/2 -mt-px border-4 border-transparent border-t-fuchsia-500/60" />
                                </div>
                              )}
                            </>
                          )}

                          {/* Quick Remove "x" button (top-right, symmetric to padlock) */}
                          {unit && (
                            <button
                              type="button"
                              title={tText(UI_STRINGS.builder.removeUnit, lang)}
                              onClick={(e) => {
                                e.stopPropagation();
                                removeUnit(row, col);
                                if (isSelected) setSelectedCell(null);
                              }}
                              className="absolute top-[14%] right-[4%] z-30 w-4 h-4 rounded-full bg-slate-950/90 border border-slate-400/80 hover:bg-rose-600 hover:border-rose-400 text-slate-200 hover:text-white flex items-center justify-center shadow transition cursor-pointer"
                            >
                              <X className="w-2.5 h-2.5" />
                            </button>
                          )}

                          {/* Clickable Stars badge (top-center) — cycles 1★ -> 2★ -> 3★ -> 4★ */}
                          {unit && (
                            <button
                              type="button"
                              title={
                                lang === 'vi'
                                  ? `Cấp ${unit.stars}★ — Bấm để đổi cấp sao (1★–4★)`
                                  : `${unit.stars}★ — Click to cycle stars (1★–4★)`
                              }
                              onClick={(e) => {
                                e.stopPropagation();
                                const nextStar = ((unit.stars % 4) + 1) as 1 | 2 | 3 | 4;
                                setUnitStars(row, col, nextStar);
                              }}
                              className={`absolute -top-1.5 left-1/2 -translate-x-1/2 z-30 flex px-1.5 rounded-full border text-[8px] leading-none py-0.5 shadow transition hover:scale-110 cursor-pointer ${
                                unit.stars === 4
                                  ? 'bg-gradient-to-r from-sky-600 via-fuchsia-600 to-amber-500 border-white text-white font-black'
                                  : unit.stars === 3
                                    ? 'bg-slate-950/95 border-amber-400 text-amber-400'
                                    : unit.stars === 2
                                      ? 'bg-slate-950/95 border-slate-400 text-slate-200'
                                      : 'bg-slate-950/95 border-amber-700/80 text-amber-600'
                              }`}
                            >
                              {'★'.repeat(unit.stars)}
                            </button>
                          )}

                          {/* Equipped Items (mid-right — click to view Item Detail) */}
                          {unit && unit.items.length > 0 && (
                            <div className="absolute top-[38%] -right-1 z-30 flex flex-col gap-0.5">
                              {unit.items.map((iid, idx) => {
                                const itemObj = getAnyItemById(iid);
                                return (
                                  <button
                                    key={idx}
                                    type="button"
                                    title={`${tText(itemObj?.name, lang)} — ${
                                      lang === 'vi' ? 'Bấm để xem chi tiết trang bị' : 'Click to view item details'
                                    }`}
                                    onClick={(e) => {
                                      e.stopPropagation();
                                      openItemDetail(iid);
                                    }}
                                    className="flex p-0 leading-none rounded hover:scale-125 transition cursor-pointer"
                                  >
                                    <ItemIcon
                                      icon={itemObj?.icon}
                                      name={tText(itemObj?.name, lang)}
                                      size="xs"
                                      isEmblem={itemObj?.isEmblem}
                                      className="bg-slate-950 shadow-md"
                                    />
                                  </button>
                                );
                              })}
                            </div>
                          )}

                          {/* Small hexagonal Trait Logos at the BOTTOM of the hex */}
                          {champ && (
                            <div className="absolute -bottom-2 left-1/2 -translate-x-1/2 z-20 flex items-center justify-center gap-0.5">
                              {champ.traits.map((tid) => (
                                <div
                                  key={tid}
                                  className="w-[17px] h-[19px] sm:w-[19px] sm:h-[21px] hex-clip bg-slate-400/80 p-[1px] flex items-center justify-center shadow-md"
                                >
                                  <div className="w-full h-full hex-clip bg-[#14151a] flex items-center justify-center p-[2px]">
                                    <TraitIcon trait={TRAIT_MAP.get(tid)} size="xs" className="w-full h-full" />
                                  </div>
                                </div>
                              ))}
                            </div>
                          )}
                        </div>
                      );
                    })}
                  </div>
                ))}
              </div>
            </div>

            {/* Subtle Instruction Pill */}
            <div className="text-[11px] text-slate-400 bg-slate-950/80 border border-slate-800/80 rounded-xl px-3 py-1.5 text-center">
              ℹ️{' '}
              {lang === 'vi'
                ? 'Bấm 1 lần vào tướng bên dưới để tự xếp vào vị trí chuẩn (tối đa 4 bản sao) • Bấm ★ trên đầu tướng để đổi 1–4 sao.'
                : 'Click any champion below to auto-place by role (max 4 copies) • Click ★ above a unit to cycle 1–4 stars.'}
            </div>
          </div>
        </div>

        {/* RIGHT COLUMN (3 cols): ĐỘI HÌNH ĐÃ CHỌN */}
        <aside className="lg:col-span-3 rounded-2xl border border-slate-800 bg-slate-900/60 p-3.5 space-y-3 order-3">
          <div>
            <h2 className="text-sm font-extrabold text-white flex items-center gap-1.5">
              <Users className="w-4 h-4 text-fuchsia-400" />
              <span>{lang === 'vi' ? 'Đội hình đã chọn' : 'Selected Team'}</span>
            </h2>
            <p className="text-[11px] text-slate-400 mt-0.5">
              {lang === 'vi' ? 'Danh sách tướng đang sử dụng trong đội hình.' : 'Champions currently fielded on your board.'}
            </p>
            <div className="mt-2 px-2.5 py-1.5 rounded-lg bg-slate-950/80 border border-slate-800 text-[11px] text-slate-300 font-semibold text-center">
              {lang === 'vi'
                ? `${boardUnits.length} tướng • Cấp ${builderLevel} • Còn ${remainingSlots} ô`
                : `${boardUnits.length} units • Lv ${builderLevel} • ${remainingSlots} open`}
            </div>
          </div>

          {sortedBoardUnits.length === 0 ? (
            <div className="py-8 px-3 text-center space-y-3">
              <div className="w-12 h-12 mx-auto rounded-2xl bg-slate-950 border border-slate-800 flex items-center justify-center text-slate-500">
                <Shield className="w-6 h-6" />
              </div>
              <div>
                <div className="text-sm font-bold text-slate-200">
                  {lang === 'vi' ? 'Chưa có tướng nào' : 'No champions yet'}
                </div>
                <p className="text-[11px] text-slate-400 mt-1">
                  {lang === 'vi'
                    ? 'Kéo tướng từ danh sách vào bàn cờ hoặc bấm + Thêm.'
                    : 'Drag champions onto the board or click + Add below.'}
                </p>
              </div>
              <div className="text-left text-[11px] text-slate-400 bg-slate-950/70 border border-slate-800/80 rounded-xl p-2.5 space-y-1">
                <div>• {lang === 'vi' ? 'Kéo thả để sắp xếp vị trí' : 'Drag & drop to reposition'}</div>
                <div>• {lang === 'vi' ? 'Nhấn × để gỡ tướng khỏi đội hình' : 'Click × to remove unit'}</div>
                <div>• {lang === 'vi' ? 'Chạm vào tướng để gắn trang bị / Ấn' : 'Select unit to equip items/emblems'}</div>
              </div>
            </div>
          ) : (
            <div className="space-y-2 max-h-[380px] overflow-y-auto pr-0.5">
              {sortedBoardUnits.map((u) => {
                const c = CHAMPION_MAP.get(u.championId);
                if (!c) return null;
                const isSel = selectedCell?.row === u.row && selectedCell?.col === u.col;
                return (
                  <div
                    key={`${u.row}-${u.col}`}
                    ref={(node) => {
                      const key = `${u.row}-${u.col}`;
                      if (node) selectedTeamItemRefs.current.set(key, node);
                      else selectedTeamItemRefs.current.delete(key);
                    }}
                    onClick={() => setSelectedCell({ row: u.row, col: u.col })}
                    className={`rounded-xl border p-2 transition cursor-pointer ${
                      isSel
                        ? 'bg-sky-950/55 border-sky-400 ring-1 ring-sky-400/70'
                        : 'bg-slate-950/70 border-slate-800 hover:border-slate-700'
                    }`}
                  >
                    <div className="flex items-center justify-between gap-2">
                      <div className="flex items-center gap-2 min-w-0">
                        <ChampAvatar champion={c} size="sm" showCost showUnlockBadge />
                        <div className="min-w-0">
                          <div className="text-xs font-bold text-white truncate">
                            {tText(c.name, lang)}
                          </div>
                          {/* Star selector (1★ - 4★) */}
                          <div className="flex items-center gap-0.5 mt-0.5">
                            {([1, 2, 3, 4] as const).map((s) => (
                              <button
                                key={s}
                                type="button"
                                onClick={(e) => {
                                  e.stopPropagation();
                                  setUnitStars(u.row, u.col, s);
                                }}
                                className={`cursor-pointer ${
                                  u.stars >= s
                                    ? u.stars === 4
                                      ? 'text-fuchsia-400'
                                      : 'text-amber-400'
                                    : 'text-slate-700'
                                }`}
                              >
                                <Star className="w-3 h-3 fill-current" />
                              </button>
                            ))}
                          </div>
                        </div>
                      </div>

                      <button
                        type="button"
                        onClick={(e) => {
                          e.stopPropagation();
                          removeUnit(u.row, u.col);
                          if (isSel) setSelectedCell(null);
                        }}
                        className="p-1 rounded-lg text-slate-500 hover:text-rose-400 hover:bg-rose-950/40 cursor-pointer"
                      >
                        <X className="w-3.5 h-3.5" />
                      </button>
                    </div>

                    {/* Equipped items row inside selected team card */}
                    <div className="flex items-center gap-1 mt-2">
                      {[0, 1, 2].map((slotIdx) => {
                        const iid = u.items[slotIdx];
                        const itemObj = iid ? getAnyItemById(iid) : null;
                        return (
                          <div key={slotIdx} className="relative group/eqitem">
                            <button
                              type="button"
                              onClick={(e) => {
                                e.stopPropagation();
                                if (itemObj) {
                                  openItemDetail(iid);
                                } else {
                                  setSelectedCell({ row: u.row, col: u.col });
                                  setPickerTab('items');
                                }
                              }}
                              title={
                                itemObj
                                  ? `${tText(itemObj.name, lang)} — ${
                                      lang === 'vi' ? 'Bấm để xem chi tiết trang bị' : 'Click to inspect item'
                                    }`
                                  : lang === 'vi'
                                    ? 'Thêm trang bị'
                                    : 'Add item'
                              }
                              className={`w-6 h-6 rounded border flex items-center justify-center overflow-hidden cursor-pointer hover:scale-110 transition ${
                                itemObj
                                  ? itemObj.isEmblem
                                    ? 'border-fuchsia-400 bg-fuchsia-950'
                                    : 'border-amber-400/60 bg-slate-900'
                                  : 'border-dashed border-slate-700 bg-slate-900/50 text-slate-600 hover:border-sky-500'
                              }`}
                            >
                              {itemObj ? (
                                <ItemIcon
                                  icon={itemObj.icon}
                                  name={tText(itemObj.name, lang)}
                                  size="sm"
                                  isEmblem={itemObj.isEmblem}
                                  className="w-full h-full border-0"
                                />
                              ) : (
                                <Plus className="w-3 h-3" />
                              )}
                            </button>
                            {itemObj && (
                              <button
                                type="button"
                                title={lang === 'vi' ? 'Gỡ trang bị' : 'Remove item'}
                                onClick={(e) => {
                                  e.stopPropagation();
                                  removeItemFromUnit(u.row, u.col, slotIdx);
                                }}
                                className="opacity-0 group-hover/eqitem:opacity-100 transition-opacity absolute -top-1.5 -right-1.5 z-20 w-3.5 h-3.5 rounded-full bg-slate-950 border border-rose-400 text-rose-300 hover:bg-rose-600 hover:text-white flex items-center justify-center cursor-pointer"
                              >
                                <X className="w-2 h-2" />
                              </button>
                            )}
                          </div>
                        );
                      })}
                      {c.isUnlockable && c.unlockCondition && (
                        <span className="relative ml-auto inline-flex group/badge">
                          <span
                            title={tText(c.unlockCondition, lang)}
                            className="text-[10px] text-fuchsia-300 font-semibold cursor-help"
                          >
                            🔒 Unlock
                          </span>
                          <div
                            role="tooltip"
                            className="pointer-events-none opacity-0 group-hover/badge:opacity-100 transition-opacity duration-150 absolute bottom-full right-0 mb-1.5 z-50 w-52 rounded-xl border border-fuchsia-500/60 bg-slate-950/95 px-2.5 py-2 shadow-xl shadow-black/70 backdrop-blur-sm text-left"
                          >
                            <div className="text-[10px] font-extrabold text-fuchsia-300 flex items-center gap-1 mb-0.5">
                              <span>🔓</span>
                              <span>
                                {lang === 'vi'
                                  ? `Cách mở khóa ${c.name.vi}`
                                  : `Unlock ${c.name.en}`}
                              </span>
                            </div>
                            <p className="text-[11px] leading-snug text-slate-200 font-medium">
                              {tText(c.unlockCondition, lang)}
                            </p>
                          </div>
                        </span>
                      )}
                    </div>

                    {/* 3 Recommended Items: 2 Core + 1 Optional (click to quick-equip) */}
                    {(() => {
                      const rec = getRecommendedItemsForChampion(c);
                      const coreItems = rec.core.map((id) => getAnyItemById(id));
                      const optItem = getAnyItemById(rec.optional);
                      return (
                        <div className="mt-2 pt-1.5 border-t border-slate-800/80 flex items-center justify-between gap-1.5">
                          <div className="flex items-center gap-1">
                            <span className="text-[9px] font-bold uppercase tracking-wide text-amber-300/90">
                              Core
                            </span>
                            {coreItems.map((it, idx) =>
                              it ? (
                                <button
                                  key={`core-${idx}`}
                                  type="button"
                                  title={`${tText(it.name, lang)} — ${
                                    lang === 'vi' ? 'Bấm để xem chi tiết trang bị' : 'Click to view item details'
                                  }`}
                                  onClick={(e) => {
                                    e.stopPropagation();
                                    openItemDetail(it.id);
                                  }}
                                  className="rounded hover:scale-110 transition cursor-pointer ring-1 ring-amber-400/60"
                                >
                                  <ItemIcon icon={it.icon} name={tText(it.name, lang)} size="sm" />
                                </button>
                              ) : null
                            )}
                          </div>

                          {optItem && (
                            <div className="flex items-center gap-1">
                              <span className="text-[9px] font-bold uppercase tracking-wide text-sky-300/90">
                                {lang === 'vi' ? 'Tùy chọn' : 'Flex'}
                              </span>
                              <button
                                type="button"
                                title={`${tText(optItem.name, lang)} — ${
                                  lang === 'vi' ? 'Bấm để xem chi tiết trang bị' : 'Click to view item details'
                                }`}
                                onClick={(e) => {
                                  e.stopPropagation();
                                  openItemDetail(optItem.id);
                                }}
                                className="rounded hover:scale-110 transition cursor-pointer ring-1 ring-sky-400/60"
                              >
                                <ItemIcon icon={optItem.icon} name={tText(optItem.name, lang)} size="sm" />
                              </button>
                            </div>
                          )}
                        </div>
                      );
                    })()}
                  </div>
                );
              })}
            </div>
          )}

          {/* Save Current Board */}
          <div className="pt-2 border-t border-slate-800 space-y-2">
            <input
              type="text"
              value={boardName}
              onChange={(e) => setBoardName(e.target.value)}
              placeholder={tText(UI_STRINGS.builder.boardNamePlaceholder, lang)}
              className="w-full px-2.5 py-1.5 rounded-lg bg-slate-950 border border-slate-800 text-xs text-slate-100 placeholder:text-slate-500 focus:outline-none focus:border-emerald-500"
            />
            <button
              onClick={handleSave}
              disabled={boardUnits.length === 0}
              className="w-full inline-flex items-center justify-center gap-1.5 py-2 rounded-xl bg-emerald-600 hover:bg-emerald-500 disabled:opacity-40 text-white text-xs font-bold cursor-pointer"
            >
              <Save className="w-3.5 h-3.5" />
              <span>{tText(UI_STRINGS.builder.saveBoard, lang)}</span>
            </button>
          </div>
        </aside>
      </div>

      {/* ================= BOTTOM SECTION: DANH SÁCH TƯỚNG & TRANG BỊ ================= */}
      <section className="rounded-2xl border border-slate-800 bg-slate-900/60 p-4 space-y-3">
        {/* Toolbar */}
        <div className="flex flex-wrap items-center justify-between gap-2.5">
          <div className="flex items-center gap-1 bg-slate-950 p-1 rounded-xl border border-slate-800">
            <button
              onClick={() => setPickerTab('champions')}
              className={`px-3 py-1.5 rounded-lg text-xs font-bold cursor-pointer ${
                pickerTab === 'champions' ? 'bg-sky-600 text-white' : 'text-slate-400 hover:text-white'
              }`}
            >
              {lang === 'vi' ? 'Danh sách tướng' : 'Champions'} ({CHAMPIONS.length})
            </button>
            <button
              onClick={() => setPickerTab('items')}
              className={`px-3 py-1.5 rounded-lg text-xs font-bold cursor-pointer ${
                pickerTab === 'items' ? 'bg-fuchsia-600 text-white' : 'text-slate-400 hover:text-white'
              }`}
            >
              {tText(UI_STRINGS.builder.itemsTab, lang)} ({ITEMS.length + ITEM_EMBLEMS.length})
            </button>
          </div>

          {pickerTab === 'champions' ? (
            <div className="flex flex-wrap items-center gap-2 flex-1 justify-end">
              <div className="relative flex-1 min-w-[170px] max-w-xs">
                <Search className="w-3.5 h-3.5 text-slate-500 absolute left-3 top-1/2 -translate-y-1/2" />
                <input
                  value={champSearch}
                  onChange={(e) => setChampSearch(e.target.value)}
                  placeholder={lang === 'vi' ? 'Tìm tướng (ví dụ: Katarina, Zoe...)' : 'Search champion (e.g. Ahri, Zoe...)'}
                  className="w-full pl-8 pr-3 py-1.5 rounded-lg bg-slate-950 border border-slate-800 text-xs text-slate-100 focus:outline-none focus:border-sky-500"
                />
              </div>

              <select
                value={costFilter}
                onChange={(e) => setCostFilter(e.target.value === 'all' ? 'all' : Number(e.target.value))}
                className="px-2.5 py-1.5 rounded-lg bg-slate-950 border border-slate-800 text-xs text-slate-200 cursor-pointer"
              >
                <option value="all">{tText(UI_STRINGS.builder.allCosts, lang)}</option>
                {[1, 2, 3, 4, 5, 7].map((c) => (
                  <option key={c} value={c}>
                    {c} {lang === 'vi' ? 'vàng' : 'Gold'}
                  </option>
                ))}
              </select>

              <select
                value={traitFilter}
                onChange={(e) => setTraitFilter(e.target.value)}
                className="px-2.5 py-1.5 rounded-lg bg-slate-950 border border-slate-800 text-xs text-slate-200 max-w-[150px] cursor-pointer"
              >
                <option value="all">{tText(UI_STRINGS.builder.allTraits, lang)}</option>
                {TRAITS.map((tr) => (
                  <option key={tr.id} value={tr.id}>
                    {tText(tr.name, lang)}
                  </option>
                ))}
              </select>

              <select
                value={sortBy}
                onChange={(e) => setSortBy(e.target.value as typeof sortBy)}
                className="px-2.5 py-1.5 rounded-lg bg-slate-950 border border-slate-800 text-xs text-slate-200 cursor-pointer"
              >
                <option value="cost_asc">{lang === 'vi' ? 'Giá: Thấp → Cao' : 'Cost: Low → High'}</option>
                <option value="cost_desc">{lang === 'vi' ? 'Giá: Cao → Thấp' : 'Cost: High → Low'}</option>
                <option value="name_asc">{lang === 'vi' ? 'Sắp xếp: A → Z' : 'Sort: A → Z'}</option>
              </select>

              <div className="flex items-center bg-slate-950 p-0.5 rounded-lg border border-slate-800">
                <button
                  onClick={() => setViewMode('grid')}
                  className={`p-1.5 rounded-md cursor-pointer ${
                    viewMode === 'grid' ? 'bg-sky-600 text-white' : 'text-slate-400 hover:text-white'
                  }`}
                  title="Grid view"
                >
                  <LayoutGrid className="w-3.5 h-3.5" />
                </button>
                <button
                  onClick={() => setViewMode('list')}
                  className={`p-1.5 rounded-md cursor-pointer ${
                    viewMode === 'list' ? 'bg-sky-600 text-white' : 'text-slate-400 hover:text-white'
                  }`}
                  title="List view"
                >
                  <List className="w-3.5 h-3.5" />
                </button>
              </div>
            </div>
          ) : (
            <div className="flex items-center gap-2 flex-1 justify-end">
              {selectedChamp && (
                <span className="text-[11px] text-sky-300 bg-sky-950/60 border border-sky-500/30 px-2.5 py-1 rounded-lg">
                  {lang === 'vi' ? 'Gắn cho:' : 'Equip to:'} <strong>{tText(selectedChamp.name, lang)}</strong>
                </span>
              )}
              <div className="relative flex-1 min-w-[180px] max-w-xs">
                <Search className="w-3.5 h-3.5 text-slate-500 absolute left-3 top-1/2 -translate-y-1/2" />
                <input
                  value={itemSearch}
                  onChange={(e) => setItemSearch(e.target.value)}
                  placeholder={tText(UI_STRINGS.builder.searchItem, lang)}
                  className="w-full pl-8 pr-3 py-1.5 rounded-lg bg-slate-950 border border-slate-800 text-xs text-slate-100 focus:outline-none focus:border-fuchsia-500"
                />
              </div>
            </div>
          )}
        </div>

        {/* Picker Body */}
        {pickerTab === 'champions' ? (
          viewMode === 'grid' ? (
            <div className="grid grid-cols-3 sm:grid-cols-5 md:grid-cols-7 lg:grid-cols-9 gap-2 max-h-96 overflow-y-auto pr-1">
              {filteredChampions.map((champ) => {
                const onBoardCount = boardUnits.filter((u) => u.championId === champ.id).length;
                const isMaxed = onBoardCount >= 4;
                return (
                  <button
                    key={champ.id}
                    type="button"
                    draggable={!isMaxed}
                    onDragStart={(e) => e.dataTransfer.setData('text/champ-id', champ.id)}
                    onClick={() => {
                      if (!isMaxed) quickAddUnit(champ.id, getPreferredRow(champ.id));
                    }}
                    disabled={isMaxed}
                    className={`relative flex flex-col items-center p-2 rounded-xl border transition cursor-pointer disabled:opacity-50 disabled:cursor-not-allowed ${
                      onBoardCount > 0
                        ? 'bg-sky-950/35 border-sky-500/60 hover:border-sky-400'
                        : 'bg-slate-950/80 border-slate-800 hover:border-sky-500/70'
                    }`}
                  >
                    {onBoardCount > 0 && (
                      <span className="absolute top-1 right-1 z-20 px-1.5 py-0.2 rounded-full bg-sky-600 text-white text-[9px] font-black leading-tight shadow">
                        ×{onBoardCount}
                      </span>
                    )}

                    <ChampAvatar champion={champ} size="md" showCost showUnlockBadge />

                    {/* Small hexagonal trait logos directly below champion avatar */}
                    <div className="-mt-1.5 z-10 flex items-center justify-center gap-0.5 min-h-[18px]">
                      {champ.traits.map((tid) => (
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

                    <span className="mt-1 text-[11px] font-bold text-slate-100 truncate w-full text-center leading-tight">
                      {tText(champ.name, lang)}
                    </span>
                  </button>
                );
              })}
            </div>
          ) : (
            /* Compact List View */
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-2 max-h-96 overflow-y-auto pr-1">
              {filteredChampions.map((champ) => (
                <div
                  key={champ.id}
                  draggable
                  onDragStart={(e) => e.dataTransfer.setData('text/champ-id', champ.id)}
                  className="flex items-center justify-between gap-2 p-2 rounded-xl bg-slate-950/80 border border-slate-800 hover:border-slate-600"
                >
                  <div className="flex items-center gap-2.5 min-w-0">
                    <ChampAvatar champion={champ} size="sm" showCost showUnlockBadge />
                    <div className="min-w-0">
                      <div className="text-xs font-bold text-white truncate">{tText(champ.name, lang)}</div>
                      <div className="flex flex-wrap gap-1 mt-0.5">
                        {champ.traits.map((tid) => (
                          <span key={tid} className="inline-flex items-center gap-0.5 text-[10px] text-slate-400">
                            <TraitIcon trait={TRAIT_MAP.get(tid)} size="xs" />
                            <span>{tText(TRAIT_MAP.get(tid)?.name, lang)}</span>
                          </span>
                        ))}
                      </div>
                    </div>
                  </div>
                  <button
                    type="button"
                    onClick={() => quickAddUnit(champ.id, getPreferredRow(champ.id))}
                    className="px-2.5 py-1.5 rounded-lg bg-slate-800 hover:bg-sky-600 text-[11px] font-bold text-slate-200 hover:text-white shrink-0 cursor-pointer"
                  >
                    + {lang === 'vi' ? 'Thêm' : 'Add'}
                  </button>
                </div>
              ))}
            </div>
          )
        ) : (
          <div className="space-y-3 max-h-80 overflow-y-auto pr-1">
            <div>
              <div className="text-[11px] font-bold uppercase tracking-wider text-fuchsia-300 mb-1.5">
                🏅 {lang === 'vi' ? 'Ấn Tộc / Hệ (Emblems)' : 'Trait Emblems'}
              </div>
              <div className="grid grid-cols-2 sm:grid-cols-4 md:grid-cols-6 gap-1.5">
                {filteredEmblems.map((emb) => (
                  <button
                    key={emb.id}
                    draggable
                    onDragStart={(e) => e.dataTransfer.setData('text/item-id', emb.id)}
                    onClick={() => {
                      if (selectedCell && selectedUnit) {
                        addItemToUnit(selectedCell.row, selectedCell.col, emb.id);
                      }
                    }}
                    className="flex items-center gap-2 px-2 py-1.5 rounded-lg bg-fuchsia-950/40 border border-fuchsia-500/30 hover:border-fuchsia-400 text-left text-xs text-fuchsia-100 cursor-pointer"
                  >
                    <ItemIcon icon={emb.icon} name={tText(emb.name, lang)} size="sm" isEmblem />
                    <span className="truncate">{tText(emb.name, lang)}</span>
                  </button>
                ))}
              </div>
            </div>

            <div>
              <div className="text-[11px] font-bold uppercase tracking-wider text-amber-300 mb-1.5">
                ⚔️ {lang === 'vi' ? 'Trang bị Hoàn chỉnh' : 'Completed Items'}
              </div>
              <div className="grid grid-cols-2 sm:grid-cols-4 md:grid-cols-6 gap-1.5">
                {filteredItems.map((item) => (
                  <button
                    key={item.id}
                    draggable
                    onDragStart={(e) => e.dataTransfer.setData('text/item-id', item.id)}
                    onClick={() => {
                      if (selectedCell && selectedUnit) {
                        addItemToUnit(selectedCell.row, selectedCell.col, item.id);
                      }
                    }}
                    className="flex items-center gap-2 px-2 py-1.5 rounded-lg bg-slate-950 border border-slate-800 hover:border-amber-400/60 text-left text-xs text-slate-200 cursor-pointer"
                  >
                    <ItemIcon icon={item.icon} name={tText(item.name, lang)} size="sm" />
                    <span className="truncate">{tText(item.name, lang)}</span>
                  </button>
                ))}
              </div>
            </div>
          </div>
        )}
      </section>
    </div>
  );
}
