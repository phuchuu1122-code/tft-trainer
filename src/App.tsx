import { useEffect } from 'react';
import { AppShell } from './components/AppShell';
import { HomePage } from './pages/HomePage';
import { MetaCompsPage } from './pages/MetaCompsPage';
import { TeamBuilderPage } from './pages/TeamBuilderPage';
import { ReferencePage } from './pages/ReferencePage';
import { AugmentsPage } from './pages/AugmentsPage';
import { FlexiblePage } from './pages/FlexiblePage';
import { useAppStore } from './store/useAppStore';
import { decodeBoardFromHash } from './utils/shareBoard';

export default function App() {
  const { activeTab, loadBoardToBuilder } = useAppStore();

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
      {activeTab === 'home' && <HomePage />}
      {activeTab === 'meta' && <MetaCompsPage />}
      {activeTab === 'builder' && <TeamBuilderPage />}
      {activeTab === 'reference' && <ReferencePage />}
      {activeTab === 'augments' && <AugmentsPage />}
      {activeTab === 'flexible' && <FlexiblePage />}
    </AppShell>
  );
}
