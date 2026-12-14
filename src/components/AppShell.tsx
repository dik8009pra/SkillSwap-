import React, { useEffect, useRef, useState } from 'react';
import {
  Bell,
  BookOpen,
  CalendarCheck,
  Check,
  ChevronDown,
  Compass,
  GraduationCap,
  LayoutDashboard,
  Menu,
  Moon,
  RotateCcw,
  Sun,
  Users,
  Wallet,
  X,
} from 'lucide-react';
import { useSkillSwap } from '../context/SkillSwapContext';
import { DEVELOPER_NAME, ROLL_NUMBER } from '../data/seedData';
import { NavTab } from '../types/skillswap';
import { formatRelativeTime } from '../utils/formatters';
import { Avatar } from './Avatar';
import { ConfirmResetModal } from './ConfirmResetModal';

const NAV_ITEMS: { id: NavTab; label: string; icon: React.ComponentType<{ className?: string }> }[] = [
  { id: 'overview', label: 'Overview', icon: LayoutDashboard },
  { id: 'explore', label: 'Explore Skills', icon: Compass },
  { id: 'wallet', label: 'My Wallet', icon: Wallet },
  { id: 'sessions', label: 'My Sessions', icon: CalendarCheck },
  { id: 'mentor', label: 'Mentor Desk', icon: GraduationCap },
  { id: 'roadmap', label: 'My Learning Roadmap', icon: BookOpen },
];

export function AppShell({ children }: { children: React.ReactNode }) {
  const {
    state,
    activeMember,
    activeWallet,
    activeNotifications,
    unreadNotificationCount,
    activeNav,
    setActiveNav,
    toggleWallet,
    switchMember,
    toggleTheme,
    markAllNotificationsRead,
    resetDemoData,
  } = useSkillSwap();

  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [profileMenuOpen, setProfileMenuOpen] = useState(false);
  const [notifOpen, setNotifOpen] = useState(false);
  const [resetConfirmOpen, setResetConfirmOpen] = useState(false);

  const profileRef = useRef<HTMLDivElement>(null);
  const notifRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    function handleOutside(e: MouseEvent) {
      if (profileRef.current && !profileRef.current.contains(e.target as Node)) {
        setProfileMenuOpen(false);
      }
      if (notifRef.current && !notifRef.current.contains(e.target as Node)) {
        setNotifOpen(false);
      }
    }
    document.addEventListener('mousedown', handleOutside);
    return () => document.removeEventListener('mousedown', handleOutside);
  }, []);

  const currentNavMeta = NAV_ITEMS.find((item) => item.id === activeNav) ?? NAV_ITEMS[0];

  const handleNavClick = (id: NavTab) => {
    setActiveNav(id);
    setMobileMenuOpen(false);
  };

  return (
    <div className="min-h-screen flex bg-[#FAF9FE] dark:bg-[#0E0D14] text-zinc-900 dark:text-zinc-100">
      {/* Desktop Sidebar */}
      <aside className="hidden lg:flex lg:flex-col lg:w-64 lg:shrink-0 border-r border-[#E8E5F3] dark:border-[#272538] bg-white dark:bg-[#13121C] sticky top-0 h-screen">
        {/* Brand Zone */}
        <div className="px-5 pt-6 pb-5 border-b border-[#E8E5F3] dark:border-[#272538]">
          <button
            type="button"
            onClick={() => handleNavClick('overview')}
            className="flex items-center gap-3 text-left w-full group focus:outline-none"
          >
            <div className="w-9 h-9 rounded-xl bg-violet-700 dark:bg-violet-600 text-white flex items-center justify-center shrink-0 shadow-sm">
              <svg viewBox="0 0 24 24" className="w-5 h-5" fill="none" stroke="currentColor" strokeWidth="2.2">
                <path d="M7 16V4m0 0L3 8m4-4l4 4" strokeLinecap="round" strokeLinejoin="round" />
                <path d="M17 8v12m0 0l4-4m-4 4l-4-4" strokeLinecap="round" strokeLinejoin="round" />
              </svg>
            </div>
            <div className="min-w-0">
              <span className="font-display text-lg font-bold tracking-tight text-zinc-900 dark:text-zinc-50 block leading-none">
                SkillSwap
              </span>
              <span className="text-[11px] font-medium text-zinc-500 dark:text-zinc-400 block mt-1 truncate">
                Learn. Teach. Grow. Prove.
              </span>
            </div>
          </button>
        </div>

        {/* Navigation Links */}
        <nav aria-label="Primary navigation" className="flex-1 px-3 py-5 space-y-1 overflow-y-auto">
          {NAV_ITEMS.map((item) => {
            const Icon = item.icon;
            const isActive = activeNav === item.id;
            return (
              <button
                key={item.id}
                type="button"
                onClick={() => handleNavClick(item.id)}
                className={`w-full flex items-center gap-3 px-3.5 py-2.5 rounded-xl text-sm font-medium transition-colors whitespace-nowrap ${
                  isActive
                    ? 'bg-violet-700 text-white dark:bg-violet-600 shadow-xs'
                    : 'text-zinc-600 dark:text-zinc-400 hover:bg-violet-50/70 dark:hover:bg-zinc-800/70 hover:text-zinc-900 dark:hover:text-zinc-100'
                }`}
              >
                <Icon className="w-4 h-4 shrink-0" />
                <span className="truncate">{item.label}</span>
              </button>
            );
          })}
        </nav>

        {/* Sidebar Member Switcher & Roll Number */}
        <div className="p-4 border-t border-[#E8E5F3] dark:border-[#272538] space-y-3">
          <div>
            <label
              htmlFor="sidebar-member-select"
              className="text-[11px] font-medium text-zinc-500 dark:text-zinc-400 flex items-center gap-1.5 mb-1.5"
            >
              <Users className="w-3.5 h-3.5" />
              <span>Demo Member</span>
            </label>
            <select
              id="sidebar-member-select"
              value={activeMember.id}
              onChange={(e) => switchMember(e.target.value)}
              className="w-full px-3 py-2 text-sm font-medium rounded-lg border border-[#E8E5F3] dark:border-[#272538] bg-[#FAF9FE] dark:bg-[#191825] text-zinc-900 dark:text-zinc-100 focus:outline-none focus:ring-2 focus:ring-violet-600"
            >
              {state.members.map((m) => (
                <option key={m.id} value={m.id}>
                  {m.name} — {m.role}
                </option>
              ))}
            </select>
          </div>

          <div className="pt-2 border-t border-[#E8E5F3] dark:border-[#272538] space-y-1 text-xs">
            <div className="flex items-center justify-between text-zinc-500 dark:text-zinc-400">
              <span>Developer</span>
              <span className="font-semibold text-zinc-800 dark:text-zinc-200">
                {DEVELOPER_NAME}
              </span>
            </div>
            <div className="flex items-center justify-between text-zinc-500 dark:text-zinc-400">
              <span>Roll No</span>
              <span className="font-mono-tabular font-semibold text-zinc-800 dark:text-zinc-200">
                {ROLL_NUMBER}
              </span>
            </div>
          </div>
        </div>
      </aside>

      {/* Main Column */}
      <div className="flex-1 flex flex-col min-w-0">
        {/* Top Bar (Clean 3-Zone Header) */}
        <header className="sticky top-0 z-30 h-16 px-4 sm:px-6 lg:px-8 border-b border-[#E8E5F3] dark:border-[#272538] bg-white/90 dark:bg-[#13121C]/90 backdrop-blur-md flex items-center justify-between gap-4">
          {/* Left Zone: Mobile drawer trigger + Breadcrumb */}
          <div className="flex items-center gap-3 min-w-0">
            <button
              type="button"
              onClick={() => setMobileMenuOpen(true)}
              aria-label="Open navigation menu"
              className="lg:hidden p-2 rounded-lg border border-[#E8E5F3] dark:border-[#272538] text-zinc-700 dark:text-zinc-200 hover:bg-zinc-100 dark:hover:bg-zinc-800 shrink-0"
            >
              <Menu className="w-5 h-5" />
            </button>
            <div className="flex items-center gap-2 text-sm min-w-0">
              <span className="hidden sm:inline lg:hidden font-display font-bold text-zinc-900 dark:text-zinc-50 whitespace-nowrap">
                SkillSwap
              </span>
              <span className="hidden lg:inline text-zinc-400 dark:text-zinc-500 whitespace-nowrap">
                SkillSwap
              </span>
              <span className="hidden sm:inline text-zinc-300 dark:text-zinc-700" aria-hidden="true">
                /
              </span>
              <span className="font-display font-semibold text-zinc-900 dark:text-zinc-100 truncate">
                {currentNavMeta.label}
              </span>
            </div>
          </div>

          {/* Right Zone: Credit readout, Notifications, Theme toggle, Profile Switcher */}
          <div className="flex items-center gap-1.5 sm:gap-3 shrink-0">
            {/* Credit Readout (Wallet Toggle) */}
            <button
              type="button"
              onClick={() => {
                toggleWallet();
                setMobileMenuOpen(false);
              }}
              aria-pressed={activeNav === 'wallet'}
              className={`flex items-center gap-1.5 sm:gap-2 px-2.5 sm:px-3 py-1.5 rounded-lg border text-xs font-semibold transition-colors whitespace-nowrap shrink-0 ${
                activeNav === 'wallet'
                  ? 'bg-lime-200 dark:bg-lime-900/60 border-lime-500 dark:border-lime-500 text-lime-950 dark:text-lime-200 ring-2 ring-lime-400/50 dark:ring-lime-500/40'
                  : 'bg-lime-100 dark:bg-lime-950/50 border-lime-300 dark:border-lime-800/70 text-lime-950 dark:text-lime-300 hover:bg-lime-200/80 dark:hover:bg-lime-900/50'
              }`}
              title={activeNav === 'wallet' ? 'Close Credit Wallet' : 'Open Credit Wallet'}
            >
              <Wallet className="w-3.5 h-3.5 shrink-0" />
              <span className="font-mono-tabular sm:hidden">{activeWallet.balance} Cr</span>
              <span className="font-mono-tabular hidden sm:inline">{activeWallet.balance} Credits</span>
            </button>

            {/* Notifications */}
            <div className="relative" ref={notifRef}>
              <button
                type="button"
                onClick={() => setNotifOpen((o) => !o)}
                aria-label="Notifications"
                className="relative p-2 rounded-lg border border-[#E8E5F3] dark:border-[#272538] text-zinc-700 dark:text-zinc-300 hover:bg-zinc-100 dark:hover:bg-zinc-800 transition-colors shrink-0"
              >
                <Bell className="w-4 h-4" />
                {unreadNotificationCount > 0 && (
                  <span className="absolute -top-1 -right-1 min-w-[18px] h-[18px] px-1 rounded-full bg-violet-700 text-white text-[10px] font-mono-tabular font-bold flex items-center justify-center">
                    {unreadNotificationCount}
                  </span>
                )}
              </button>

              {notifOpen && (
                <div className="absolute right-0 mt-2 w-80 sm:w-96 rounded-2xl bg-white dark:bg-[#161521] border border-[#E8E5F3] dark:border-[#272538] shadow-xl overflow-hidden z-40">
                  <div className="px-4 py-3 border-b border-[#E8E5F3] dark:border-[#272538] flex items-center justify-between">
                    <span className="font-display text-sm font-semibold text-zinc-900 dark:text-zinc-100">
                      Activity Notifications
                    </span>
                    {unreadNotificationCount > 0 && (
                      <button
                        type="button"
                        onClick={markAllNotificationsRead}
                        className="text-xs font-medium text-violet-700 dark:text-violet-400 hover:underline whitespace-nowrap"
                      >
                        Mark all read
                      </button>
                    )}
                  </div>
                  <div className="max-h-80 overflow-y-auto divide-y divide-[#E8E5F3] dark:divide-[#272538]">
                    {activeNotifications.length === 0 ? (
                      <div className="px-4 py-8 text-center text-xs text-zinc-500 dark:text-zinc-400">
                        No notifications for {activeMember.name} yet.
                      </div>
                    ) : (
                      activeNotifications.slice(0, 8).map((n) => (
                        <div
                          key={n.id}
                          className={`px-4 py-3 text-left ${
                            !n.read ? 'bg-violet-50/50 dark:bg-violet-950/20' : ''
                          }`}
                        >
                          <div className="flex items-center justify-between gap-2">
                            <span className="text-xs font-semibold text-zinc-900 dark:text-zinc-100">
                              {n.title}
                            </span>
                            <span className="text-[11px] font-mono-tabular text-zinc-400 whitespace-nowrap">
                              {formatRelativeTime(n.timestamp)}
                            </span>
                          </div>
                          <p className="text-xs text-zinc-600 dark:text-zinc-400 mt-1 leading-relaxed">
                            {n.message}
                          </p>
                        </div>
                      ))
                    )}
                  </div>
                </div>
              )}
            </div>

            {/* Light / Dark Mode Toggle */}
            <button
              type="button"
              onClick={toggleTheme}
              aria-label={state.theme === 'dark' ? 'Switch to light mode' : 'Switch to dark mode'}
              title={state.theme === 'dark' ? 'Switch to light mode' : 'Switch to dark mode'}
              className="p-2 rounded-lg border border-[#E8E5F3] dark:border-[#272538] text-zinc-700 dark:text-zinc-300 hover:bg-zinc-100 dark:hover:bg-zinc-800 transition-colors shrink-0"
            >
              {state.theme === 'dark' ? (
                <Sun className="w-4 h-4 text-lime-400" />
              ) : (
                <Moon className="w-4 h-4" />
              )}
            </button>

            {/* Profile & Member Switcher Dropdown */}
            <div className="relative" ref={profileRef}>
              <button
                type="button"
                onClick={() => setProfileMenuOpen((o) => !o)}
                aria-expanded={profileMenuOpen}
                aria-label={`Account menu for ${activeMember.name}`}
                className="flex items-center gap-1.5 sm:gap-2 pl-1.5 pr-2 sm:pr-2.5 py-1 rounded-xl border border-[#E8E5F3] dark:border-[#272538] hover:bg-zinc-50 dark:hover:bg-zinc-800/70 transition-colors shrink-0"
              >
                <Avatar src={activeMember.avatar} name={activeMember.name} size="xs" />
                <span className="hidden sm:inline text-sm font-medium text-zinc-900 dark:text-zinc-100 whitespace-nowrap">
                  {activeMember.name}
                </span>
                <ChevronDown className="w-3.5 h-3.5 text-zinc-500" />
              </button>

              {profileMenuOpen && (
                <div className="absolute right-0 mt-2 w-72 rounded-2xl bg-white dark:bg-[#161521] border border-[#E8E5F3] dark:border-[#272538] shadow-xl overflow-hidden z-40">
                  <div className="px-4 py-3 border-b border-[#E8E5F3] dark:border-[#272538]">
                    <p className="text-sm font-semibold text-zinc-900 dark:text-zinc-100">
                      {activeMember.name}
                    </p>
                    <p className="text-xs text-zinc-500 dark:text-zinc-400 mt-0.5">
                      {activeMember.department} · {activeMember.year}
                    </p>
                  </div>

                  <div className="p-2 border-b border-[#E8E5F3] dark:border-[#272538]">
                    <p className="px-2 py-1 text-[11px] font-medium text-zinc-500 dark:text-zinc-400">
                      Switch Demo Member
                    </p>
                    {state.members.map((m) => {
                      const selected = m.id === activeMember.id;
                      return (
                        <button
                          key={m.id}
                          type="button"
                          onClick={() => {
                            switchMember(m.id);
                            setProfileMenuOpen(false);
                          }}
                          className={`w-full flex items-center justify-between gap-2.5 px-2.5 py-2 rounded-lg text-left transition-colors ${
                            selected
                              ? 'bg-violet-50 dark:bg-violet-950/40 text-violet-800 dark:text-violet-200'
                              : 'hover:bg-zinc-50 dark:hover:bg-zinc-800/60 text-zinc-700 dark:text-zinc-300'
                          }`}
                        >
                          <div className="flex items-center gap-2.5 min-w-0">
                            <Avatar src={m.avatar} name={m.name} size="xs" />
                            <div className="min-w-0">
                              <p className="text-xs font-semibold truncate">{m.name}</p>
                              <p className="text-[11px] text-zinc-500 dark:text-zinc-400 truncate">
                                {m.role}
                              </p>
                            </div>
                          </div>
                          {selected && <Check className="w-3.5 h-3.5 text-violet-600 dark:text-violet-400 shrink-0" />}
                        </button>
                      );
                    })}
                  </div>

                  <div className="p-2">
                    <button
                      type="button"
                      onClick={() => {
                        setProfileMenuOpen(false);
                        setResetConfirmOpen(true);
                      }}
                      className="w-full flex items-center gap-2.5 px-2.5 py-2 rounded-lg text-xs font-medium text-red-600 dark:text-red-400 hover:bg-red-50 dark:hover:bg-red-950/30 transition-colors"
                    >
                      <RotateCcw className="w-3.5 h-3.5" />
                      <span>Reset Demo Data</span>
                    </button>
                  </div>
                </div>
              )}
            </div>
          </div>
        </header>

        {/* Mobile Drawer */}
        {mobileMenuOpen && (
          <div className="fixed inset-0 z-50 lg:hidden flex">
            <div
              className="fixed inset-0 bg-zinc-950/50 backdrop-blur-[2px]"
              onClick={() => setMobileMenuOpen(false)}
            />
            <div className="relative w-72 max-w-[85vw] bg-white dark:bg-[#13121C] border-r border-[#E8E5F3] dark:border-[#272538] flex flex-col h-full z-10">
              <div className="px-5 py-4 border-b border-[#E8E5F3] dark:border-[#272538] flex items-center justify-between">
                <div>
                  <span className="font-display text-lg font-bold text-zinc-900 dark:text-zinc-50 block">
                    SkillSwap
                  </span>
                  <span className="text-[11px] text-zinc-500 dark:text-zinc-400">
                    Learn. Teach. Grow. Prove.
                  </span>
                </div>
                <button
                  type="button"
                  onClick={() => setMobileMenuOpen(false)}
                  aria-label="Close navigation menu"
                  className="p-2 rounded-lg text-zinc-500 hover:bg-zinc-100 dark:hover:bg-zinc-800"
                >
                  <X className="w-5 h-5" />
                </button>
              </div>

              <nav className="flex-1 px-3 py-4 space-y-1 overflow-y-auto">
                {NAV_ITEMS.map((item) => {
                  const Icon = item.icon;
                  const isActive = activeNav === item.id;
                  return (
                    <button
                      key={item.id}
                      type="button"
                      onClick={() => handleNavClick(item.id)}
                      className={`w-full flex items-center gap-3 px-3.5 py-2.5 rounded-xl text-sm font-medium transition-colors ${
                        isActive
                          ? 'bg-violet-700 text-white dark:bg-violet-600'
                          : 'text-zinc-600 dark:text-zinc-400 hover:bg-violet-50 dark:hover:bg-zinc-800'
                      }`}
                    >
                      <Icon className="w-4 h-4 shrink-0" />
                      <span>{item.label}</span>
                    </button>
                  );
                })}
              </nav>

              <div className="p-4 border-t border-[#E8E5F3] dark:border-[#272538] space-y-3">
                <div className="flex items-center justify-between text-xs">
                  <span className="text-zinc-500 dark:text-zinc-400">Balance</span>
                  <span className="font-mono-tabular font-semibold text-lime-700 dark:text-lime-400">
                    {activeWallet.balance} Credits
                  </span>
                </div>
                <div className="flex items-center justify-between text-xs">
                  <span className="text-zinc-500 dark:text-zinc-400">Developer</span>
                  <span className="font-semibold text-zinc-800 dark:text-zinc-200">
                    {DEVELOPER_NAME}
                  </span>
                </div>
                <div className="flex items-center justify-between text-xs">
                  <span className="text-zinc-500 dark:text-zinc-400">Roll No</span>
                  <span className="font-mono-tabular font-semibold text-zinc-800 dark:text-zinc-200">
                    {ROLL_NUMBER}
                  </span>
                </div>
                <button
                  type="button"
                  onClick={() => {
                    setMobileMenuOpen(false);
                    setResetConfirmOpen(true);
                  }}
                  className="w-full flex items-center justify-center gap-2 px-3 py-2 rounded-lg border border-red-200 dark:border-red-900/60 text-xs font-medium text-red-600 dark:text-red-400 hover:bg-red-50 dark:hover:bg-red-950/30"
                >
                  <RotateCcw className="w-3.5 h-3.5" />
                  <span>Reset Demo Data</span>
                </button>
              </div>
            </div>
          </div>
        )}

        {/* Main Viewport */}
        <main className="flex-1 w-full max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-6 sm:py-8">
          {children}
        </main>

        {/* Footer */}
        <footer className="w-full border-t border-[#E8E5F3] dark:border-[#272538] bg-white/70 dark:bg-[#13121C]/70">
          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-4 flex flex-col sm:flex-row items-center justify-between gap-2 text-xs text-zinc-500 dark:text-zinc-400">
            <span>
              SkillSwap · Roll No:{' '}
              <strong className="font-mono-tabular text-zinc-800 dark:text-zinc-200">
                {ROLL_NUMBER}
              </strong>
            </span>
            <span>
              Developed by{' '}
              <strong className="font-semibold text-zinc-800 dark:text-zinc-200">
                {DEVELOPER_NAME}
              </strong>
            </span>
          </div>
        </footer>
      </div>

      <ConfirmResetModal
        open={resetConfirmOpen}
        onClose={() => setResetConfirmOpen(false)}
        onConfirm={resetDemoData}
      />
    </div>
  );
}
