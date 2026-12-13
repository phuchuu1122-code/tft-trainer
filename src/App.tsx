import { Suspense, lazy, useEffect } from 'react';
import { AppShell } from './components/AppShell';
import { useAppStore } from './store/useAppStore';
import { decodeBoardFromHash } from './utils/shareBoard';

const HomePage = lazy(() => import('./pages/HomePage').then((m) => ({ default: m.HomePage })));
const MetaCompsPage = lazy(() => import('./pages/MetaCompsPage').then((m) => ({ default: m.MetaCompsPage })));
const TeamBuilderPage = lazy(() => import('./pages/TeamBuilderPage').then((m) => ({ default: m.TeamBuilderPage })));
const ReferencePage = lazy(() => import('./pages/ReferencePage').then((m) => ({ default: m.ReferencePage })));
const AugmentsPage = lazy(() => import('./pages/AugmentsPage').then((m) => ({ default: m.AugmentsPage })));
const FlexiblePage = lazy(() => import('./pages/FlexiblePage').then((m) => ({ default: m.FlexiblePage })));

function PageSkeleton() {
  return (
    <div className="space-y-4 animate-pulse">
      <div className="h-8 w-64 rounded-xl bg-slate-800/80" />
      <div className="h-14 w-full rounded-2xl bg-slate-900/70 border border-slate-800/80" />
      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        <div className="h-40 rounded-2xl bg-slate-900/70 border border-slate-800/80" />
        <div className="h-40 rounded-2xl bg-slate-900/70 border border-slate-800/80" />
      </div>
    </div>
  );
}

export default function App() {
  const activeTab = useAppStore((s) => s.activeTab);
  const loadBoardToBuilder = useAppStore((s) => s.loadBoardToBuilder);

  // Support opening shared Team Builder URLs (?board=...)
  useEffect(() => {
    const params = new URLSearchParams(window.location.search);
    const boardParam = params.get('board');
    if (boardParam) {
      const decoded = decodeBoardFromHash(boardParam);
      if (decoded && decoded.units.length > 0) {
        loadBoardToBuilder(decoded.units, decoded.golemEmblems);
      }
    }
  }, [loadBoardToBuilder]);

  return (
    <AppShell>
      <Suspense fallback={<PageSkeleton />}>
        {activeTab === 'home' && <HomePage />}
        {activeTab === 'meta' && <MetaCompsPage />}
        {activeTab === 'builder' && <TeamBuilderPage />}
        {activeTab === 'reference' && <ReferencePage />}
        {activeTab === 'augments' && <AugmentsPage />}
        {activeTab === 'flexible' && <FlexiblePage />}
      </Suspense>
    </AppShell>
  );
}
