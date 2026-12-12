import { useEffect, useMemo, useState } from 'react';
import {
  AlertCircle,
  CheckCircle2,
  Crown,
  ExternalLink,
  Eye,
  EyeOff,
  Flame,
  KeyRound,
  RefreshCw,
  RotateCcw,
  Search,
} from 'lucide-react';
import { useAppStore } from '../store/useAppStore';
import { UI_STRINGS, tText } from '../i18n/translations';
import {
  CHAMPION_MAP,
  EMBLEM_BY_ID_MAP,
  META_COMPS,
  SET19_PATCH,
  TRAIT_MAP,
  getAnyItemById,
} from '../data/set19';
import { calculateSynergies } from '../engine/synergyCalc';
import { ChampAvatar } from '../components/ChampAvatar';
import { SynergyBadge } from '../components/SynergyBadge';
import { ItemIcon } from '../components/ItemIcon';
import { CopyTeamCodeButton } from '../components/CopyTeamCodeButton';
import {
  RIOT_SERVERS,
  clearChallengerCache,
  fetchSharedChallengerCache,
  getSnapshotChallengerComps,
  loadChallengerCache,
  loadSavedRiotApiKey,
  saveRiotApiKey,
  syncLiveChallengerData,
  type ChallengerCachePayload,
  type RiotServerId,
} from '../services/challengerApiService';

type MetaViewMode = 'meta' | 'challenger';

const VIEW_MODE_KEY = 'tft19_meta_view_mode';

function getInitialViewMode(): MetaViewMode {
  try {
    const saved = localStorage.getItem(VIEW_MODE_KEY);
    return saved === 'challenger' ? 'challenger' : 'meta';
  } catch {
    return 'meta';
  }
}

export function MetaCompsPage() {
  const { lang, loadBoardToBuilder, openChampionDetail, openItemDetail } = useAppStore();
  const [viewMode, setViewModeState] = useState<MetaViewMode>(getInitialViewMode);
  const [search, setSearch] = useState('');
  const [tierFilter, setTierFilter] = useState<'all' | 'S' | 'A' | 'B'>('all');
  const [playstyleFilter, setPlaystyleFilter] = useState<'all' | 'fast8' | 'reroll' | 'fast9' | 'flex'>('all');

  // Challenger Riot API state
  const [serverId, setServerId] = useState<RiotServerId>('vn2');
  const [apiKey, setApiKey] = useState<string>(() => loadSavedRiotApiKey());
  const [showKey, setShowKey] = useState(false);
  const [liveCache, setLiveCache] = useState<ChallengerCachePayload | null>(() => loadChallengerCache());
  const [syncing, setSyncing] = useState(false);
  const [syncProgress, setSyncProgress] = useState<{ msg: string; pct: number } | null>(null);
  const [syncError, setSyncError] = useState<string | null>(null);

  // Auto-load shared Challenger cache from Cloudflare D1 when viewing Challenger tab
  useEffect(() => {
    if (viewMode !== 'challenger') return;
    let cancelled = false;
    fetchSharedChallengerCache(serverId).then((shared) => {
      if (!cancelled && shared) {
        setLiveCache(shared);
      }
    });
    return () => {
      cancelled = true;
    };
  }, [viewMode, serverId]);

  const setViewMode = (mode: MetaViewMode) => {
    setViewModeState(mode);
    try {
      localStorage.setItem(VIEW_MODE_KEY, mode);
    } catch {
      // ignore
    }
  };

  const filteredComps = useMemo(() => {
    const q = search.trim().toLowerCase();
    return META_COMPS.filter((comp) => {
      if (tierFilter !== 'all' && comp.tier !== tierFilter) return false;
      if (playstyleFilter !== 'all' && comp.playstyle !== playstyleFilter) return false;
      if (!q) return true;
      if (comp.name.en.toLowerCase().includes(q) || comp.name.vi.toLowerCase().includes(q)) return true;
      if (
        comp.units.some((u) => {
          const c = CHAMPION_MAP.get(u.championId);
          return c && (c.name.en.toLowerCase().includes(q) || c.name.vi.toLowerCase().includes(q));
        })
      ) {
        return true;
      }
      return comp.coreTraits.some((tid) => {
        const tr = TRAIT_MAP.get(tid);
        return tr && (tr.name.en.toLowerCase().includes(q) || tr.name.vi.toLowerCase().includes(q));
      });
    });
  }, [search, tierFilter, playstyleFilter]);

  const activeChallengerList = useMemo(() => {
    const base = liveCache?.comps ?? getSnapshotChallengerComps(serverId);
    const q = search.trim().toLowerCase();
    return base.filter((comp) => {
      if (tierFilter !== 'all' && comp.tier !== tierFilter) return false;
      if (!q) return true;
      if (comp.name.en.toLowerCase().includes(q) || comp.name.vi.toLowerCase().includes(q)) return true;
      if (
        comp.units.some((u) => {
          const c = CHAMPION_MAP.get(u.championId);
          return c && (c.name.en.toLowerCase().includes(q) || c.name.vi.toLowerCase().includes(q));
        })
      ) {
        return true;
      }
      return comp.coreTraits.some((tid) => {
        const tr = TRAIT_MAP.get(tid);
        return tr && (tr.name.en.toLowerCase().includes(q) || tr.name.vi.toLowerCase().includes(q));
      });
    });
  }, [liveCache, serverId, search, tierFilter]);

  const handleSyncChallenger = async () => {
    if (!apiKey.trim()) {
      setSyncError(
        lang === 'vi'
          ? 'Vui lòng nhập Riot API Key (RGAPI-...) trước khi đồng bộ.'
          : 'Please enter your Riot API Key (RGAPI-...) first.'
      );
      return;
    }
    saveRiotApiKey(apiKey);
    setSyncing(true);
    setSyncError(null);
    setSyncProgress({
      msg: lang === 'vi' ? 'Đang khởi tạo kết nối Riot TFT API...' : 'Connecting to Riot TFT API...',
      pct: 5,
    });
    try {
      const payload = await syncLiveChallengerData(serverId, apiKey, (msg, pct) => {
        setSyncProgress({ msg, pct });
      });
      setLiveCache(payload);
    } catch (err) {
      setSyncError(err instanceof Error ? err.message : String(err));
    } finally {
      setSyncing(false);
    }
  };

  const handleResetToSnapshot = () => {
    clearChallengerCache();
    setLiveCache(null);
    setSyncError(null);
    setSyncProgress(null);
  };

  return (
    <div className="space-y-4">
      {/* Header */}
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h1 className="text-xl sm:text-2xl font-black text-white flex items-center gap-2">
            <Flame className="w-6 h-6 text-amber-400" />
            <span>
              {lang === 'vi' ? `Các bài Meta Mùa 19 (Patch ${SET19_PATCH})` : `Set 19 Meta Comps (Patch ${SET19_PATCH})`}
            </span>
          </h1>
          <p className="text-xs sm:text-sm text-slate-400 mt-0.5">
            {lang === 'vi'
              ? 'Tổng hợp các đội hình leo rank mạnh nhất — bấm "Mở trong Team Builder" để chỉnh sửa vị trí & đồ.'
              : 'Top ranked meta compositions — click "Open in Team Builder" to customize positioning & items.'}
          </p>
        </div>
      </div>

      {/* Search & Filters */}
      <div className="rounded-2xl border border-slate-800 bg-slate-900/60 p-3.5 space-y-3">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div className="relative flex-1 min-w-[200px] max-w-sm">
            <Search className="w-3.5 h-3.5 text-slate-500 absolute left-3 top-1/2 -translate-y-1/2" />
            <input
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder={lang === 'vi' ? 'Tìm theo tên bài, tướng hoặc tộc/hệ...' : 'Search comp, champion, or trait...'}
              className="w-full pl-8 pr-3 py-1.5 rounded-lg bg-slate-950 border border-slate-800 text-xs text-slate-100 focus:outline-none focus:border-amber-500"
            />
          </div>

          <div className="flex flex-wrap items-center gap-2">
            <div className="flex gap-1 bg-slate-950 p-1 rounded-xl border border-slate-800">
              {(['all', 'S', 'A'] as const).map((t) => (
                <button
                  key={t}
                  onClick={() => setTierFilter(t)}
                  className={`px-2.5 py-1 rounded-lg text-xs font-bold cursor-pointer ${
                    tierFilter === t ? 'bg-amber-500 text-slate-950' : 'text-slate-400 hover:text-white'
                  }`}
                >
                  {t === 'all' ? (lang === 'vi' ? 'Mọi Tier' : 'All Tiers') : `Tier ${t}`}
                </button>
              ))}
            </div>

            {viewMode === 'meta' && (
              <div className="flex gap-1 bg-slate-950 p-1 rounded-xl border border-slate-800">
                {(['all', 'fast8', 'reroll', 'fast9', 'flex'] as const).map((ps) => (
                  <button
                    key={ps}
                    onClick={() => setPlaystyleFilter(ps)}
                    className={`px-2.5 py-1 rounded-lg text-xs font-bold uppercase cursor-pointer ${
                      playstyleFilter === ps ? 'bg-fuchsia-600 text-white' : 'text-slate-400 hover:text-white'
                    }`}
                  >
                    {ps === 'all' ? (lang === 'vi' ? 'Tất cả' : 'All') : ps}
                  </button>
                ))}
              </div>
            )}
          </div>
        </div>

        {/* 2 Mode Buttons right below the search bar */}
        <div className="flex flex-wrap items-center gap-2 pt-2 border-t border-slate-800/80">
          <button
            onClick={() => setViewMode('meta')}
            className={`inline-flex items-center gap-2 px-4 py-2 rounded-xl text-xs sm:text-sm font-bold transition cursor-pointer border ${
              viewMode === 'meta'
                ? 'bg-amber-500 text-slate-950 border-amber-400 shadow-lg shadow-amber-500/20'
                : 'bg-slate-950 text-slate-300 border-slate-800 hover:border-slate-700 hover:text-white'
            }`}
          >
            <Flame className="w-4 h-4" />
            <span>{lang === 'vi' ? 'Bài meta' : 'Meta Comps'}</span>
            <span
              className={`text-[10px] px-1.5 py-0.5 rounded-md font-extrabold ${
                viewMode === 'meta' ? 'bg-slate-950/20 text-slate-950' : 'bg-slate-800 text-slate-400'
              }`}
            >
              {META_COMPS.length}
            </span>
          </button>

          <button
            onClick={() => setViewMode('challenger')}
            className={`inline-flex items-center gap-2 px-4 py-2 rounded-xl text-xs sm:text-sm font-bold transition cursor-pointer border ${
              viewMode === 'challenger'
                ? 'bg-gradient-to-r from-sky-500 to-indigo-500 text-white border-sky-400 shadow-lg shadow-sky-500/20'
                : 'bg-slate-950 text-slate-300 border-slate-800 hover:border-slate-700 hover:text-white'
            }`}
          >
            <Crown className="w-4 h-4" />
            <span>{lang === 'vi' ? 'Dữ liệu thách đấu' : 'Challenger Data'}</span>
            <span
              className={`text-[10px] px-1.5 py-0.5 rounded-md font-extrabold ${
                viewMode === 'challenger'
                  ? 'bg-white/20 text-white'
                  : liveCache
                    ? 'bg-emerald-500/20 text-emerald-300'
                    : 'bg-slate-800 text-slate-400'
              }`}
            >
              {liveCache ? 'LIVE API' : 'Riot API'}
            </span>
          </button>
        </div>
      </div>

      {/* MODE 1: Curated Patch 19.1c Meta Comps */}
      {viewMode === 'meta' && (
        <div className="space-y-4">
          {filteredComps.map((comp) => {
            const syns = calculateSynergies(comp.units, [], CHAMPION_MAP, TRAIT_MAP, EMBLEM_BY_ID_MAP).filter(
              (s) => s.activeBreakpoint
            );
            return (
              <div
                key={comp.id}
                className="rounded-2xl border border-slate-800 bg-slate-900/75 p-4 space-y-3 hover:border-slate-700 transition"
              >
                <div className="flex flex-wrap items-start justify-between gap-3">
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
                      <h2 className="text-base sm:text-lg font-extrabold text-white">
                        {tText(comp.name, lang)}
                      </h2>
                      <span className="text-[10px] uppercase font-bold px-2 py-0.5 rounded bg-sky-500/15 border border-sky-500/30 text-sky-300">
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
                        {comp.difficulty === 'easy'
                          ? lang === 'vi'
                            ? 'Dễ'
                            : 'Easy'
                          : comp.difficulty === 'medium'
                            ? lang === 'vi'
                              ? 'Trung bình'
                              : 'Medium'
                            : lang === 'vi'
                              ? 'Khó'
                              : 'Hard'}
                      </span>
                    </div>
                    <p className="text-xs text-slate-300">{tText(comp.description, lang)}</p>
                  </div>

                  <div className="flex items-center gap-2">
                    <CopyTeamCodeButton units={comp.units} lang={lang} />
                    <button
                      onClick={() => loadBoardToBuilder(comp.units)}
                      className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-sky-600 hover:bg-sky-500 text-white text-xs font-bold transition cursor-pointer"
                    >
                      <ExternalLink className="w-3.5 h-3.5" />
                      <span>{tText(UI_STRINGS.reference.openInBuilder, lang)}</span>
                    </button>
                  </div>
                </div>

                {/* Units strip */}
                <div className="flex flex-wrap gap-2.5 pt-1">
                  {comp.units.map((u, idx) => {
                    const champ = CHAMPION_MAP.get(u.championId);
                    if (!champ) return null;
                    return (
                      <div key={idx} className="flex flex-col items-center w-14">
                        <button
                          type="button"
                          onClick={() => openChampionDetail(champ.id)}
                          title={`${tText(champ.name, lang)} — ${
                            lang === 'vi' ? 'Bấm để xem chi tiết tướng' : 'Click to view champion details'
                          }`}
                          className="flex flex-col items-center w-full cursor-pointer group/champ"
                        >
                          <div className="transition-transform group-hover/champ:scale-105">
                            <ChampAvatar champion={champ} size="md" showCost showUnlockBadge />
                          </div>
                          <span className="text-[10px] font-semibold text-slate-200 group-hover/champ:text-sky-300 truncate w-full text-center mt-1 transition-colors">
                            {tText(champ.name, lang)}
                          </span>
                        </button>
                        {u.items.length > 0 && (
                          <div className="flex gap-0.5 mt-0.5">
                            {u.items.map((iid, i2) => {
                              const it = getAnyItemById(iid);
                              return (
                                <button
                                  key={i2}
                                  type="button"
                                  onClick={() => openItemDetail(iid)}
                                  title={`${tText(it?.name, lang)} — ${
                                    lang === 'vi' ? 'Bấm để xem chi tiết trang bị' : 'Click to inspect item'
                                  }`}
                                  className="flex p-0 leading-none rounded hover:scale-125 transition cursor-pointer"
                                >
                                  <ItemIcon
                                    icon={it?.icon}
                                    name={tText(it?.name, lang)}
                                    size="xs"
                                    isEmblem={it?.isEmblem}
                                  />
                                </button>
                              );
                            })}
                          </div>
                        )}
                      </div>
                    );
                  })}
                </div>

                {/* Active Synergies */}
                <div className="flex flex-wrap gap-1.5">
                  {syns.map((s) => (
                    <SynergyBadge key={s.trait.id} synergy={s} lang={lang} compact />
                  ))}
                </div>

                <div className="text-xs text-slate-400 bg-slate-950/70 rounded-xl px-3 py-2 border border-slate-800/80">
                  💡 <strong className="text-slate-200">Tip:</strong> {tText(comp.earlyTips, lang)}
                </div>
              </div>
            );
          })}
        </div>
      )}

      {/* MODE 2: Riot Games TFT API Challenger Data */}
      {viewMode === 'challenger' && (
        <div className="space-y-4">
          {/* Riot TFT API Sync Panel */}
          <div className="rounded-2xl border border-sky-500/30 bg-gradient-to-br from-slate-900/90 via-slate-900/80 to-indigo-950/40 p-4 space-y-3">
            <div className="flex flex-wrap items-start justify-between gap-3">
              <div>
                <h2 className="text-sm sm:text-base font-extrabold text-white flex items-center gap-2">
                  <Crown className="w-4 h-4 text-sky-400" />
                  <span>
                    {lang === 'vi'
                      ? 'Đồng bộ Dữ liệu Thách Đấu (Riot Games TFT API chính thức)'
                      : 'Live Challenger Sync (Official Riot Games TFT API)'}
                  </span>
                </h2>
                <p className="text-xs text-slate-400 mt-0.5">
                  {lang === 'vi'
                    ? 'Tự động quét các trận đấu mới nhất từ Top Thách Đấu, gom cụm đội hình và tính Hạng TB, Top 4%, Top 1%.'
                    : 'Automatically scans recent Challenger matches, clusters boards, and computes Avg Placement, Top 4%, and Win Rate.'}
                </p>
              </div>

              <div className="flex items-center gap-2">
                {liveCache ? (
                  <span className="inline-flex items-center gap-1.5 text-[11px] font-bold px-2.5 py-1 rounded-lg bg-emerald-500/15 border border-emerald-500/40 text-emerald-300">
                    <CheckCircle2 className="w-3.5 h-3.5" />
                    <span>
                      LIVE {liveCache.server.toUpperCase()} • {liveCache.matchesAnalyzed}{' '}
                      {lang === 'vi' ? 'trận' : 'matches'} ({liveCache.updatedAt})
                    </span>
                  </span>
                ) : (
                  <span className="inline-flex items-center gap-1.5 text-[11px] font-bold px-2.5 py-1 rounded-lg bg-amber-500/15 border border-amber-500/30 text-amber-300">
                    <span>
                      {lang === 'vi'
                        ? `Đang hiển thị Snapshot Patch ${SET19_PATCH}`
                        : `Showing Patch ${SET19_PATCH} Snapshot`}
                    </span>
                  </span>
                )}
              </div>
            </div>

            <div className="flex flex-wrap items-center gap-2">
              <select
                value={serverId}
                onChange={(e) => setServerId(e.target.value as RiotServerId)}
                className="px-3 py-2 rounded-xl bg-slate-950 border border-slate-800 text-xs font-bold text-slate-200 focus:outline-none focus:border-sky-500"
              >
                {RIOT_SERVERS.map((sv) => (
                  <option key={sv.id} value={sv.id}>
                    {sv.label[lang]}
                  </option>
                ))}
              </select>

              <div className="relative flex-1 min-w-[220px]">
                <KeyRound className="w-3.5 h-3.5 text-slate-500 absolute left-3 top-1/2 -translate-y-1/2" />
                <input
                  type={showKey ? 'text' : 'password'}
                  value={apiKey}
                  onChange={(e) => setApiKey(e.target.value)}
                  placeholder="RGAPI-xxxxxxxx-xxxx-xxxx-xxxx-xxxxxxxxxxxx"
                  className="w-full pl-8 pr-9 py-2 rounded-xl bg-slate-950 border border-slate-800 text-xs text-slate-100 font-mono focus:outline-none focus:border-sky-500"
                />
                <button
                  type="button"
                  onClick={() => setShowKey((s) => !s)}
                  className="absolute right-2.5 top-1/2 -translate-y-1/2 text-slate-400 hover:text-white cursor-pointer"
                  title={showKey ? 'Ẩn Key' : 'Hiện Key'}
                >
                  {showKey ? <EyeOff className="w-3.5 h-3.5" /> : <Eye className="w-3.5 h-3.5" />}
                </button>
              </div>

              <button
                onClick={handleSyncChallenger}
                disabled={syncing}
                className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl bg-sky-600 hover:bg-sky-500 disabled:opacity-50 text-white text-xs font-bold transition cursor-pointer"
              >
                <RefreshCw className={`w-3.5 h-3.5 ${syncing ? 'animate-spin' : ''}`} />
                <span>
                  {syncing
                    ? lang === 'vi'
                      ? 'Đang đồng bộ...'
                      : 'Syncing...'
                    : lang === 'vi'
                      ? 'Đồng bộ Thách Đấu'
                      : 'Sync Challenger'}
                </span>
              </button>

              {liveCache && (
                <button
                  onClick={handleResetToSnapshot}
                  className="inline-flex items-center gap-1 px-3 py-2 rounded-xl bg-slate-800 hover:bg-slate-700 text-slate-300 text-xs font-semibold transition cursor-pointer"
                  title={lang === 'vi' ? 'Quay về Snapshot 19.1c' : 'Reset to 19.1c Snapshot'}
                >
                  <RotateCcw className="w-3.5 h-3.5" />
                  <span>Snapshot</span>
                </button>
              )}
            </div>

            <div className="text-[11px] text-slate-400 flex flex-wrap items-center justify-between gap-2">
              <span>
                {lang === 'vi' ? 'Lấy miễn phí Riot API Key tại ' : 'Get a free Riot API Key at '}
                <a
                  href="https://developer.riotgames.com/"
                  target="_blank"
                  rel="noreferrer"
                  className="text-sky-400 hover:underline font-semibold"
                >
                  developer.riotgames.com
                </a>
                {lang === 'vi'
                  ? ' (Key chỉ lưu cục bộ trên trình duyệt của bạn, đi qua proxy /api/riot-tft).'
                  : ' (Key is stored locally in your browser only, routed via /api/riot-tft proxy).'}
              </span>
            </div>

            {syncProgress && syncing && (
              <div className="space-y-1.5 pt-1">
                <div className="flex items-center justify-between text-[11px] text-sky-300 font-semibold">
                  <span>{syncProgress.msg}</span>
                  <span>{syncProgress.pct}%</span>
                </div>
                <div className="h-1.5 rounded-full bg-slate-800 overflow-hidden">
                  <div
                    className="h-full bg-gradient-to-r from-sky-500 to-indigo-400 transition-all duration-300"
                    style={{ width: `${syncProgress.pct}%` }}
                  />
                </div>
              </div>
            )}

            {syncError && (
              <div className="flex items-start gap-2 text-xs text-rose-300 bg-rose-500/10 border border-rose-500/30 rounded-xl px-3 py-2">
                <AlertCircle className="w-4 h-4 shrink-0 mt-0.5" />
                <span>{syncError}</span>
              </div>
            )}
          </div>

          {/* Challenger Comps List */}
          <div className="space-y-3">
            {activeChallengerList.map((comp) => {
              const syns = calculateSynergies(comp.units, [], CHAMPION_MAP, TRAIT_MAP, EMBLEM_BY_ID_MAP).filter(
                (s) => s.activeBreakpoint
              );
              const avgColor =
                comp.avgPlacement <= 4.25
                  ? 'text-emerald-400'
                  : comp.avgPlacement <= 4.45
                    ? 'text-amber-300'
                    : 'text-slate-300';

              return (
                <div
                  key={comp.id}
                  className="rounded-2xl border border-slate-800 bg-slate-900/75 p-4 space-y-3 hover:border-sky-500/40 transition"
                >
                  <div className="flex flex-wrap items-center justify-between gap-3">
                    <div className="flex flex-wrap items-center gap-2.5">
                      <span
                        className={`w-7 h-7 rounded-lg font-black text-sm flex items-center justify-center ${
                          comp.tier === 'S'
                            ? 'bg-rose-500 text-white'
                            : comp.tier === 'A'
                              ? 'bg-amber-500 text-slate-950'
                              : 'bg-sky-500/20 text-sky-300 border border-sky-500/40'
                        }`}
                      >
                        {comp.tier}
                      </span>
                      <h3 className="text-base sm:text-lg font-extrabold text-white">
                        {tText(comp.name, lang)}
                      </h3>
                      <span
                        className={`text-[10px] font-bold px-2 py-0.5 rounded border ${
                          comp.source === 'live_riot_api'
                            ? 'bg-emerald-500/15 border-emerald-500/40 text-emerald-300'
                            : 'bg-slate-800 border-slate-700 text-slate-400'
                        }`}
                      >
                        {comp.source === 'live_riot_api'
                          ? `LIVE ${comp.server.toUpperCase()}`
                          : `Snapshot ${SET19_PATCH}`}
                      </span>
                    </div>

                    {/* Challenger Numeric Stats */}
                    <div className="flex flex-wrap items-center gap-4">
                      <div className="text-center">
                        <div className={`text-sm font-black ${avgColor}`}>{comp.avgPlacement.toFixed(2)}</div>
                        <div className="text-[10px] text-slate-400">
                          {lang === 'vi' ? 'Hạng TB' : 'Avg Place'}
                        </div>
                      </div>
                      <div className="text-center">
                        <div className="text-sm font-bold text-sky-300">{comp.top4Rate.toFixed(1)}%</div>
                        <div className="text-[10px] text-slate-400">Top 4</div>
                      </div>
                      <div className="text-center">
                        <div className="text-sm font-bold text-amber-300">{comp.winRate.toFixed(1)}%</div>
                        <div className="text-[10px] text-slate-400">Top 1</div>
                      </div>
                      <div className="text-center">
                        <div className="text-sm font-bold text-slate-200">{comp.pickRate.toFixed(2)}</div>
                        <div className="text-[10px] text-slate-400">
                          {lang === 'vi' ? 'Tỷ lệ chọn' : 'Pick Rate'}
                        </div>
                      </div>
                      <div className="text-center">
                        <div className="text-sm font-bold text-slate-300">{comp.sampleGames}</div>
                        <div className="text-[10px] text-slate-400">
                          {lang === 'vi' ? 'Số trận' : 'Games'}
                        </div>
                      </div>

                      <div className="flex items-center gap-2">
                        <CopyTeamCodeButton units={comp.units} lang={lang} />
                        <button
                          onClick={() => loadBoardToBuilder(comp.units)}
                          className="inline-flex items-center gap-1.5 px-3 py-2 rounded-xl bg-sky-600 hover:bg-sky-500 text-white text-xs font-bold transition cursor-pointer"
                        >
                          <ExternalLink className="w-3.5 h-3.5" />
                          <span>{tText(UI_STRINGS.reference.openInBuilder, lang)}</span>
                        </button>
                      </div>
                    </div>
                  </div>

                  {/* Units strip */}
                  <div className="flex flex-wrap gap-2.5 pt-1">
                    {comp.units.map((u, idx) => {
                      const champ = CHAMPION_MAP.get(u.championId);
                      if (!champ) return null;
                      return (
                        <div key={idx} className="flex flex-col items-center w-14">
                          <button
                            type="button"
                            onClick={() => openChampionDetail(champ.id)}
                            title={`${tText(champ.name, lang)} — ${
                              lang === 'vi' ? 'Bấm để xem chi tiết tướng' : 'Click to view champion details'
                            }`}
                            className="flex flex-col items-center w-full cursor-pointer group/champ"
                          >
                            <div className="transition-transform group-hover/champ:scale-105">
                              <ChampAvatar champion={champ} size="md" showCost showUnlockBadge />
                            </div>
                            <span className="text-[10px] font-semibold text-slate-200 group-hover/champ:text-sky-300 truncate w-full text-center mt-1 transition-colors">
                              {tText(champ.name, lang)}
                            </span>
                          </button>
                          {u.items.length > 0 && (
                            <div className="flex gap-0.5 mt-0.5">
                              {u.items.map((iid, i2) => {
                                const it = getAnyItemById(iid);
                                return (
                                  <button
                                    key={i2}
                                    type="button"
                                    onClick={() => openItemDetail(iid)}
                                    title={`${tText(it?.name, lang)} — ${
                                      lang === 'vi' ? 'Bấm để xem chi tiết trang bị' : 'Click to inspect item'
                                    }`}
                                    className="flex p-0 leading-none rounded hover:scale-125 transition cursor-pointer"
                                  >
                                    <ItemIcon
                                      icon={it?.icon}
                                      name={tText(it?.name, lang)}
                                      size="xs"
                                      isEmblem={it?.isEmblem}
                                    />
                                  </button>
                                );
                              })}
                            </div>
                          )}
                        </div>
                      );
                    })}
                  </div>

                  {/* Active Synergies */}
                  <div className="flex flex-wrap gap-1.5">
                    {syns.map((s) => (
                      <SynergyBadge key={s.trait.id} synergy={s} lang={lang} compact />
                    ))}
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      )}
    </div>
  );
}
