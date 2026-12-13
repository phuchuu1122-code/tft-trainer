import { useEffect, useState, type ReactNode } from 'react';
import {
  BookOpen,
  Download,
  Flame,
  Grid2x2,
  Home,
  Languages,
  RefreshCw,
  Share,
  Smartphone,
  Sparkles,
  Wand2,
  WifiOff,
  X,
} from 'lucide-react';
import { useAppStore } from '../store/useAppStore';
import { UI_STRINGS, tText } from '../i18n/translations';
import { SET19_PATCH } from '../data/set19';
import {
  checkLiveTftPatchUpdate,
  getCachedSyncStatus,
  shouldAutoCheck,
  type MetaSyncStatus,
} from '../services/metaSyncService';
import type { AppTab } from '../types/tft';

interface BeforeInstallPromptEvent extends Event {
  prompt: () => Promise<void>;
  userChoice: Promise<{ outcome: 'accepted' | 'dismissed' }>;
}

const NAV_ITEMS: { id: AppTab; icon: typeof Home; highlight?: boolean }[] = [
  { id: 'home', icon: Home },
  { id: 'meta', icon: Flame },
  { id: 'builder', icon: Grid2x2 },
  { id: 'reference', icon: BookOpen },
  { id: 'augments', icon: Sparkles },
  { id: 'flexible', icon: Wand2, highlight: true },
];

export function AppShell({ children }: { children: ReactNode }) {
  const lang = useAppStore((s) => s.lang);
  const setLang = useAppStore((s) => s.setLang);
  const activeTab = useAppStore((s) => s.activeTab);
  const setActiveTab = useAppStore((s) => s.setActiveTab);
  const [installPrompt, setInstallPrompt] = useState<BeforeInstallPromptEvent | null>(null);
  const [isInstalled, setIsInstalled] = useState<boolean>(() => {
    if (typeof window === 'undefined') return false;
    return (
      window.matchMedia('(display-mode: standalone)').matches ||
      (window.navigator as Navigator & { standalone?: boolean }).standalone === true
    );
  });
  const [showInstallModal, setShowInstallModal] = useState(false);
  const [isOffline, setIsOffline] = useState(!navigator.onLine);
  const [syncStatus, setSyncStatus] = useState<MetaSyncStatus>(() => getCachedSyncStatus());
  const [isSyncing, setIsSyncing] = useState(false);

  const runPatchCheck = async () => {
    setIsSyncing(true);
    const next = await checkLiveTftPatchUpdate();
    setSyncStatus(next);
    setIsSyncing(false);
  };

  useEffect(() => {
    const onBeforeInstall = (e: Event) => {
      e.preventDefault();
      setInstallPrompt(e as BeforeInstallPromptEvent);
    };
    const onAppInstalled = () => {
      setInstallPrompt(null);
      setIsInstalled(true);
      setShowInstallModal(false);
    };
    const onOnline = () => {
      setIsOffline(false);
      runPatchCheck();
    };
    const onOffline = () => setIsOffline(true);

    window.addEventListener('beforeinstallprompt', onBeforeInstall);
    window.addEventListener('appinstalled', onAppInstalled);
    window.addEventListener('online', onOnline);
    window.addEventListener('offline', onOffline);

    // Auto-check live Riot DataDragon patch on startup (if >6h since last check)
    if (navigator.onLine && shouldAutoCheck(getCachedSyncStatus())) {
      runPatchCheck();
    }

    return () => {
      window.removeEventListener('beforeinstallprompt', onBeforeInstall);
      window.removeEventListener('appinstalled', onAppInstalled);
      window.removeEventListener('online', onOnline);
      window.removeEventListener('offline', onOffline);
    };
  }, []);

  const handleInstall = async () => {
    if (installPrompt) {
      await installPrompt.prompt();
      const choice = await installPrompt.userChoice;
      if (choice.outcome === 'accepted') {
        setIsInstalled(true);
      }
      setInstallPrompt(null);
      return;
    }
    setShowInstallModal(true);
  };

  return (
    <div className="min-h-screen flex flex-col bg-[#0b0e17] text-slate-100">
      {/* Top Header */}
      <header className="sticky top-0 z-40 border-b border-slate-800/80 bg-[#0b0e17]/90 backdrop-blur-md">
        <div className="max-w-7xl mx-auto px-3 sm:px-5 h-14 flex items-center justify-between gap-2">
          {/* Brand */}
          <button
            onClick={() => setActiveTab('home')}
            className="flex items-center gap-2 text-left group cursor-pointer shrink-0"
          >
            <div className="w-8 h-8 sm:w-9 sm:h-9 rounded-xl prismatic-gradient p-[2px] shadow-md shadow-fuchsia-500/20 shrink-0">
              <div className="w-full h-full rounded-[10px] bg-slate-950 flex items-center justify-center font-black text-sm text-white">
                19
              </div>
            </div>
            <div className="whitespace-nowrap">
              <div className="text-sm font-extrabold tracking-tight leading-tight flex items-center gap-1.5 whitespace-nowrap">
                <span>{tText(UI_STRINGS.appTitle, lang)}</span>
                <span className="hidden xl:inline-block text-[10px] font-bold px-1.5 py-0.5 rounded bg-fuchsia-500/20 text-fuchsia-300 border border-fuchsia-500/30 whitespace-nowrap">
                  {tText(UI_STRINGS.patchLabel, lang)} {SET19_PATCH}
                </span>
              </div>
              <div className="text-[11px] text-slate-400 leading-none whitespace-nowrap">
                {tText(UI_STRINGS.appSubtitle, lang)}
              </div>
            </div>
          </button>

          {/* Desktop Navigation */}
          <nav className="hidden md:flex items-center gap-0.5 lg:gap-1 bg-slate-900/80 p-1 rounded-xl border border-slate-800 shrink-0">
            {NAV_ITEMS.map(({ id, icon: Icon, highlight }) => {
              const active = activeTab === id;
              return (
                <button
                  key={id}
                  onClick={() => setActiveTab(id)}
                  className={`flex items-center gap-1.5 px-2 lg:px-2.5 xl:px-3 py-1.5 rounded-lg text-xs font-semibold whitespace-nowrap transition-all cursor-pointer ${
                    active
                      ? highlight
                        ? 'bg-gradient-to-r from-fuchsia-600 to-sky-600 text-white shadow-sm'
                        : 'bg-slate-800 text-white'
                      : 'text-slate-400 hover:text-slate-100 hover:bg-slate-800/50'
                  }`}
                >
                  <Icon className="w-3.5 h-3.5 shrink-0" />
                  <span>{tText(UI_STRINGS.nav[id], lang)}</span>
                </button>
              );
            })}
          </nav>

          {/* Right actions */}
          <div className="flex items-center gap-1.5 shrink-0">
            {/* Live Patch Auto-Sync Button */}
            <button
              onClick={runPatchCheck}
              disabled={isSyncing}
              title={
                syncStatus.hasNewerPatch
                  ? lang === 'vi'
                    ? `Phát hiện bản vá Riot mới (${syncStatus.latestDdragonVersion})! Chạy npm run sync:all để đồng bộ.`
                    : `New Riot patch detected (${syncStatus.latestDdragonVersion})! Run npm run sync:all to sync.`
                  : lang === 'vi'
                    ? `Đã đồng bộ Riot Patch ${syncStatus.latestDdragonVersion} (tự kiểm tra mỗi 6 giờ). Bấm để kiểm tra ngay.`
                    : `Synced with Riot Patch ${syncStatus.latestDdragonVersion} (auto-checks every 6h). Click to recheck.`
              }
              className={`hidden lg:inline-flex items-center gap-1.5 text-[11px] font-bold px-2.5 py-1.5 rounded-lg border whitespace-nowrap transition cursor-pointer ${
                syncStatus.hasNewerPatch
                  ? 'bg-amber-500/20 border-amber-400/60 text-amber-200 hover:bg-amber-500/30'
                  : 'bg-slate-900 border-slate-800 text-emerald-300 hover:border-slate-600'
              }`}
            >
              <RefreshCw className={`w-3 h-3 shrink-0 ${isSyncing ? 'animate-spin' : ''}`} />
              <span>
                {syncStatus.hasNewerPatch
                  ? `Patch ${syncStatus.latestDdragonVersion}!`
                  : `Sync ${syncStatus.latestDdragonVersion}`}
              </span>
            </button>

            {isOffline && (
              <span className="inline-flex items-center gap-1 text-[11px] px-2 py-1 rounded-lg bg-amber-500/15 text-amber-300 border border-amber-500/30 whitespace-nowrap">
                <WifiOff className="w-3 h-3 shrink-0" />
                <span className="hidden sm:inline">Offline</span>
              </span>
            )}

            <button
              onClick={() => setLang(lang === 'vi' ? 'en' : 'vi')}
              className="inline-flex items-center gap-1.5 text-xs font-bold px-2.5 py-1.5 rounded-lg bg-slate-900 hover:bg-slate-800 border border-slate-700 text-slate-200 whitespace-nowrap transition cursor-pointer"
              title="Switch Language / Đổi ngôn ngữ"
            >
              <Languages className="w-3.5 h-3.5 text-sky-400 shrink-0" />
              <span>{lang.toUpperCase()}</span>
            </button>

            {!isInstalled && (
              <button
                onClick={handleInstall}
                className="inline-flex items-center justify-center p-2 rounded-lg bg-gradient-to-r from-fuchsia-600 to-sky-600 hover:from-fuchsia-500 hover:to-sky-500 text-white shadow-sm shadow-fuchsia-500/20 transition cursor-pointer shrink-0"
                title={
                  lang === 'vi'
                    ? 'Tải ứng dụng PWA về điện thoại / máy tính'
                    : 'Install Mobile PWA App'
                }
                aria-label={lang === 'vi' ? 'Tải ứng dụng PWA' : 'Install Mobile PWA App'}
              >
                <Download className="w-3.5 h-3.5" />
              </button>
            )}
          </div>
        </div>
      </header>

      {/* Main Content */}
      <main className="flex-1 max-w-7xl w-full mx-auto px-3 sm:px-6 py-4 sm:py-6 pb-24 md:pb-8">
        {children}
      </main>

      {/* Mobile Bottom Navigation */}
      <nav className="md:hidden fixed bottom-0 inset-x-0 z-40 border-t border-slate-800 bg-[#0b0e17]/95 backdrop-blur-md pb-[env(safe-area-inset-bottom)]">
        <div className="grid grid-cols-6 h-16">
          {NAV_ITEMS.map(({ id, icon: Icon, highlight }) => {
            const active = activeTab === id;
            return (
              <button
                key={id}
                onClick={() => setActiveTab(id)}
                className={`flex flex-col items-center justify-center gap-1 text-[10px] font-semibold transition cursor-pointer ${
                  active
                    ? highlight
                      ? 'text-fuchsia-400'
                      : 'text-sky-400'
                    : 'text-slate-400'
                }`}
              >
                <Icon className={`w-5 h-5 ${active ? 'scale-110' : ''} transition-transform`} />
                <span className="truncate max-w-[64px]">{tText(UI_STRINGS.nav[id], lang)}</span>
              </button>
            );
          })}
        </div>
      </nav>

      {/* PWA Mobile Install Guide Modal */}
      {showInstallModal && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/70 backdrop-blur-sm p-4"
          onClick={() => setShowInstallModal(false)}
        >
          <div
            className="w-full max-w-md rounded-2xl border border-slate-700 bg-slate-900 p-5 space-y-4 shadow-2xl"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-start justify-between gap-3">
              <div className="flex items-center gap-2.5">
                <div className="w-9 h-9 rounded-xl bg-gradient-to-br from-fuchsia-600 to-sky-600 flex items-center justify-center text-white shrink-0">
                  <Smartphone className="w-5 h-5" />
                </div>
                <div>
                  <h3 className="text-sm sm:text-base font-extrabold text-white">
                    {lang === 'vi' ? 'Cài đặt ứng dụng PWA trên điện thoại' : 'Install PWA App on Mobile'}
                  </h3>
                  <p className="text-[11px] text-slate-400">
                    {lang === 'vi'
                      ? 'Mở toàn màn hình, chạy offline như app gốc.'
                      : 'Full-screen offline experience like a native app.'}
                  </p>
                </div>
              </div>
              <button
                onClick={() => setShowInstallModal(false)}
                className="p-1 rounded-lg text-slate-400 hover:text-white hover:bg-slate-800 cursor-pointer"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <div className="space-y-2.5 text-xs text-slate-200">
              <div className="rounded-xl border border-slate-800 bg-slate-950/80 p-3 space-y-1">
                <div className="font-bold text-sky-300 flex items-center gap-1.5">
                  <Share className="w-3.5 h-3.5" />
                  <span>iPhone / iPad (Safari)</span>
                </div>
                <p className="text-slate-300 leading-relaxed">
                  {lang === 'vi'
                    ? '1. Bấm biểu tượng Chia sẻ (Share) ở thanh dưới cùng → 2. Chọn "Thêm vào Màn hình chính" → 3. Bấm "Thêm".'
                    : '1. Tap the Share button at the bottom → 2. Select "Add to Home Screen" → 3. Tap "Add".'}
                </p>
              </div>

              <div className="rounded-xl border border-slate-800 bg-slate-950/80 p-3 space-y-1">
                <div className="font-bold text-emerald-300 flex items-center gap-1.5">
                  <Download className="w-3.5 h-3.5" />
                  <span>Android (Chrome / Edge)</span>
                </div>
                <p className="text-slate-300 leading-relaxed">
                  {lang === 'vi'
                    ? '1. Bấm dấu ⋮ (Menu) góc trên bên phải → 2. Chọn "Cài đặt ứng dụng" hoặc "Thêm vào màn hình chính".'
                    : '1. Tap the ⋮ menu icon at top-right → 2. Tap "Install app" or "Add to Home screen".'}
                </p>
              </div>

              <div className="rounded-xl border border-slate-800 bg-slate-950/80 p-3 space-y-1">
                <div className="font-bold text-fuchsia-300">PC / Laptop (Chrome / Edge)</div>
                <p className="text-slate-300 leading-relaxed">
                  {lang === 'vi'
                    ? 'Bấm biểu tượng Cài đặt (màn hình có mũi tên) ở cuối thanh địa chỉ URL để cài trực tiếp.'
                    : 'Click the Install icon at the right end of the browser address bar.'}
                </p>
              </div>
            </div>

            <div className="flex justify-end">
              <button
                onClick={() => setShowInstallModal(false)}
                className="px-4 py-2 rounded-xl bg-sky-600 hover:bg-sky-500 text-white text-xs font-bold cursor-pointer"
              >
                {lang === 'vi' ? 'Đã hiểu' : 'Got it'}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
