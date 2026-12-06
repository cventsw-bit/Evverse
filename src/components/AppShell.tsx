import React from 'react';
import {
  Bell,
  CalendarCheck,
  Compass,
  HelpCircle,
  Images,
  MessageCircle,
  PartyPopper,
  PlusCircle,
  QrCode,
  Settings,
  ShieldAlert,
  User,
} from 'lucide-react';
import { useEvverse } from '../context/EvverseContext';
import { STITCH_IMAGES } from '../data/seedData';
import { ScreenId } from '../types';
import { SafeImage } from './SafeImage';

interface AppShellProps {
  children: React.ReactNode;
  showBottomNav?: boolean;
  activeTab?: 'discover' | 'plans' | 'gallery' | 'chat';
}

export const AppShell: React.FC<AppShellProps> = ({
  children,
  showBottomNav = false,
  activeTab,
}) => {
  const {
    signedIn,
    currentNav,
    navigate,
    totalUnreadChats,
    pendingModerationCount,
    user,
  } = useEvverse();

  const navItems: Array<{
    id: 'discover' | 'plans' | 'gallery' | 'chat';
    label: string;
    icon: React.FC<{ className?: string }>;
    badge?: number;
  }> = [
    { id: 'discover', label: 'Discover', icon: Compass },
    { id: 'plans', label: 'Plans', icon: CalendarCheck },
    { id: 'gallery', label: 'Gallery', icon: Images },
    {
      id: 'chat',
      label: 'Chat',
      icon: MessageCircle,
      badge: totalUnreadChats > 0 ? totalUnreadChats : undefined,
    },
  ];

  const desktopSecondaryItems: Array<{
    id: ScreenId;
    label: string;
    icon: React.FC<{ className?: string }>;
    badge?: number;
  }> = [
    { id: 'profile', label: 'Profile & Saved', icon: User },
    { id: 'my-qr', label: 'My QR code', icon: QrCode },
    { id: 'event-creator', label: 'Event creator', icon: PlusCircle },
    {
      id: 'admin-moderation',
      label: 'Admin review queue',
      icon: ShieldAlert,
      badge: pendingModerationCount > 0 ? pendingModerationCount : undefined,
    },
    { id: 'notifications', label: 'Notifications', icon: Bell },
    { id: 'account-settings', label: 'Account settings', icon: Settings },
    { id: 'help', label: 'Help', icon: HelpCircle },
  ];

  return (
    <div className="min-h-screen w-full bg-light-surface text-light-on-surface font-body relative">
      {/* Full-viewport powder splash backdrop matching Stitch design */}
      <div
        className="pointer-events-none fixed inset-0 z-0 overflow-hidden"
        aria-hidden="true"
      >
        <SafeImage
          src={STITCH_IMAGES.powderSplashPurple}
          alt=""
          className="w-full h-full object-cover object-center opacity-25"
        />
        <div className="absolute inset-0 bg-gradient-to-b from-light-surface/15 via-light-surface/40 to-light-surface/25" />
      </div>

      <div className="relative z-10 min-h-screen w-full lg:max-w-7xl lg:mx-auto lg:grid lg:grid-cols-[264px_minmax(0,1fr)]">
        {/* Desktop Persistent Navigation Rail */}
        <aside
          aria-label="Desktop navigation"
          className="hidden lg:flex lg:flex-col lg:justify-between lg:sticky lg:top-0 lg:h-screen lg:border-r lg:border-light-outline-variant lg:bg-light-surface-container-lowest/85 lg:backdrop-blur-md lg:px-5 lg:py-6"
        >
          <div className="flex flex-col gap-6">
            <button
              type="button"
              onClick={() => navigate('discover')}
              className="flex items-center gap-2.5 text-left focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-light-primary rounded-lg p-1"
            >
              <span className="w-9 h-9 rounded-full bg-light-primary flex items-center justify-center text-light-on-primary shrink-0">
                <PartyPopper className="w-5 h-5" aria-hidden="true" />
              </span>
              <span className="font-headline text-[22px] font-bold tracking-tight text-light-on-surface">
                Evverse
              </span>
            </button>

            <nav className="flex flex-col gap-1" aria-label="Main sections">
              {navItems.map((item) => {
                const Icon = item.icon;
                const isActive =
                  currentNav.screen === item.id ||
                  (item.id === 'chat' &&
                    (currentNav.screen === 'conversation' ||
                      currentNav.screen === 'scan-code')) ||
                  (item.id === 'gallery' && currentNav.screen === 'album') ||
                  (item.id === 'discover' &&
                    (currentNav.screen === 'event-detail' ||
                      currentNav.screen === 'calendar'));
                return (
                  <button
                    key={item.id}
                    type="button"
                    onClick={() => navigate(item.id)}
                    className={`w-full flex items-center justify-between px-3.5 py-2.5 rounded-xl text-sm font-semibold transition-colors cursor-pointer ${
                      isActive
                        ? 'bg-light-primary text-light-on-primary'
                        : 'text-light-on-surface-variant hover:bg-light-surface-container-low hover:text-light-on-surface'
                    }`}
                  >
                    <span className="flex items-center gap-3">
                      <Icon className="w-5 h-5" aria-hidden="true" />
                      <span>{item.label}</span>
                    </span>
                    {item.badge ? (
                      <span
                        className={`font-mono text-[11px] rounded-full px-2 py-0.5 tabular-nums ${
                          isActive
                            ? 'bg-white/20 text-white'
                            : 'bg-light-secondary text-light-on-secondary'
                        }`}
                      >
                        {item.badge}
                      </span>
                    ) : null}
                  </button>
                );
              })}
            </nav>

            <div className="border-t border-light-outline-variant pt-4 flex flex-col gap-1">
              <p className="px-3.5 pb-1 text-xs font-semibold text-light-on-surface-variant">
                Account & Tools
              </p>
              {desktopSecondaryItems.map((item) => {
                const Icon = item.icon;
                const isActive = currentNav.screen === item.id;
                return (
                  <button
                    key={item.id}
                    type="button"
                    onClick={() => navigate(item.id)}
                    className={`w-full flex items-center justify-between gap-2 px-3.5 py-2 rounded-xl text-sm font-medium transition-colors cursor-pointer ${
                      isActive
                        ? 'bg-light-surface-container text-light-primary font-semibold'
                        : 'text-light-on-surface-variant hover:bg-light-surface-container-low hover:text-light-on-surface'
                    }`}
                  >
                    <span className="flex items-center gap-3 min-w-0">
                      <Icon className="w-4 h-4 shrink-0" aria-hidden="true" />
                      <span className="truncate">{item.label}</span>
                    </span>
                    {item.badge ? (
                      <span className="font-mono text-[11px] rounded-full px-2 py-0.5 bg-light-secondary text-light-on-secondary tabular-nums shrink-0">
                        {item.badge}
                      </span>
                    ) : null}
                  </button>
                );
              })}
            </div>
          </div>

          <button
            type="button"
            onClick={() => navigate(signedIn ? 'menu' : 'auth')}
            className="flex items-center gap-3 p-2.5 rounded-xl border border-light-outline-variant bg-light-surface-container-low hover:bg-light-surface-container transition-colors text-left cursor-pointer"
          >
            {signedIn ? (
              <SafeImage
                src={user.avatar}
                alt={user.name}
                className="w-10 h-10 rounded-full object-cover border-2 border-light-primary shrink-0"
              />
            ) : (
              <span className="w-10 h-10 rounded-full bg-light-surface-container-lowest border border-light-outline-variant text-light-on-surface-variant flex items-center justify-center shrink-0">
                <User className="w-5 h-5" aria-hidden="true" />
              </span>
            )}
            <div className="min-w-0 flex-1">
              <p className="font-title text-sm font-semibold text-light-on-surface truncate">
                {signedIn ? user.name : 'Guest visitor'}
              </p>
              <p className="font-mono text-[11px] text-light-primary truncate">
                {signedIn ? user.evverseId : 'Sign in for tickets & saves'}
              </p>
            </div>
          </button>
        </aside>

        {/* Main Content Canvas: max-w-md faithful mobile frame on mobile/tablet, spacious canvas on lg: */}
        <div className="min-h-screen w-full max-w-md mx-auto lg:max-w-none bg-transparent relative overflow-x-hidden flex flex-col">

          <div className="relative z-10 flex-1 flex flex-col w-full lg:max-w-5xl lg:mx-auto">
            {children}
          </div>

          {/* Mobile Fixed Bottom Tab Bar */}
          {showBottomNav && (
            <nav
              aria-label="Primary"
              className="lg:hidden fixed bottom-0 left-1/2 -translate-x-1/2 w-full max-w-md z-30 bg-light-surface-container-lowest/95 backdrop-blur-md border-t border-light-outline-variant px-page-margin py-2 grid grid-cols-4 items-center"
            >
              {navItems.map((item) => {
                const Icon = item.icon;
                const isActive = activeTab === item.id;
                return (
                  <button
                    key={item.id}
                    type="button"
                    onClick={() => navigate(item.id)}
                    aria-current={isActive ? 'page' : undefined}
                    className={`relative flex flex-col items-center justify-center gap-1 py-1 min-h-[44px] transition-colors cursor-pointer ${
                      isActive
                        ? 'text-light-primary'
                        : 'text-light-on-surface-variant hover:text-light-on-surface'
                    }`}
                  >
                    <Icon
                      className={`w-5 h-5 ${isActive ? 'stroke-[2.5]' : 'stroke-[1.75]'}`}
                      aria-hidden="true"
                    />
                    <span className="font-label text-[12px] leading-[16px] font-semibold">
                      {item.label}
                    </span>
                    {item.badge ? (
                      <span className="absolute top-0.5 right-3.5 bg-light-secondary text-light-on-secondary rounded-full px-1.5 py-0.5 font-mono text-[10px] leading-none font-semibold tabular-nums">
                        {item.badge}
                      </span>
                    ) : null}
                  </button>
                );
              })}
            </nav>
          )}
        </div>
      </div>
    </div>
  );
};
