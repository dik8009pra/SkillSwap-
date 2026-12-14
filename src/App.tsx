import React from 'react';
import { AppShell } from './components/AppShell';
import { MarketplacePage } from './components/MarketplacePage';
import { MentorDeskPage } from './components/MentorDeskPage';
import { OverviewPage } from './components/OverviewPage';
import { RoadmapPage } from './components/RoadmapPage';
import { SessionsPage } from './components/SessionsPage';
import { ToastContainer } from './components/ToastContainer';
import { WalletPage } from './components/WalletPage';
import { SkillSwapProvider, useSkillSwap } from './context/SkillSwapContext';

function ActiveView() {
  const { activeNav } = useSkillSwap();

  switch (activeNav) {
    case 'overview':
      return <OverviewPage />;
    case 'explore':
      return <MarketplacePage />;
    case 'wallet':
      return <WalletPage />;
    case 'sessions':
      return <SessionsPage />;
    case 'mentor':
      return <MentorDeskPage />;
    case 'roadmap':
      return <RoadmapPage />;
    default:
      return <OverviewPage />;
  }
}

export default function App() {
  return (
    <SkillSwapProvider>
      <AppShell>
        <ActiveView />
      </AppShell>
      <ToastContainer />
    </SkillSwapProvider>
  );
}
