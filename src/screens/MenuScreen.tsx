import React from 'react';
import {
  Bell,
  CalendarCheck,
  ChevronRight,
  Heart,
  HelpCircle,
  PlusCircle,
  QrCode,
  Settings,
  ShieldAlert,
  User,
  X,
} from 'lucide-react';
import { AppShell } from '../components/AppShell';
import { SafeImage } from '../components/SafeImage';
import { useEvverse } from '../context/EvverseContext';

export const MenuScreen: React.FC = () => {
  const { signedIn, user, pendingModerationCount, navigate, goBack, logOut } = useEvverse();

  return (
    <AppShell>
      <header className="px-page-margin pt-6 pb-3 flex items-center justify-between gap-3">
        <h1 className="font-headline text-[22px] leading-[28px] font-bold text-light-on-surface">
          Menu
        </h1>
        <button
          type="button"
          onClick={() => goBack('discover')}
          aria-label="Close menu"
          className="inline-flex items-center justify-center w-10 h-10 rounded-full bg-light-surface-container-lowest border border-light-outline-variant text-light-on-surface cursor-pointer hover:bg-light-surface-container-low"
        >
          <X className="w-5 h-5" aria-hidden="true" />
        </button>
      </header>

      <main className="flex-1 px-page-margin pb-10 flex flex-col gap-4">
        <button
          type="button"
          onClick={() =>
            signedIn ? navigate('profile', { profileTab: 'saved' }) : navigate('auth')
          }
          className="w-full text-left bg-light-surface-container-lowest border border-light-outline-variant rounded-2xl p-3 flex items-center justify-between gap-3 hover:border-light-primary/40 transition-colors cursor-pointer"
        >
          <div className="flex items-center gap-3 min-w-0">
            {signedIn ? (
              <SafeImage
                src={user.avatar}
                alt={user.name}
                className="w-14 h-14 rounded-full object-cover border-2 border-light-primary shrink-0"
              />
            ) : (
              <span className="w-14 h-14 rounded-full bg-light-surface-container-low border border-light-outline-variant text-light-on-surface-variant flex items-center justify-center shrink-0">
                <User className="w-6 h-6" aria-hidden="true" />
              </span>
            )}
            <div className="min-w-0">
              <h2 className="font-title text-[18px] leading-[24px] font-bold text-light-on-surface truncate">
                {signedIn ? user.name : 'Guest visitor'}
              </h2>
              <p className="font-body text-[12px] text-light-primary">
                {signedIn ? 'View profile' : 'Sign in to buy tickets & save events'}
              </p>
            </div>
          </div>
          <ChevronRight
            className="w-5 h-5 text-light-on-surface-variant shrink-0"
            aria-hidden="true"
          />
        </button>

        <section className="grid grid-cols-2 lg:grid-cols-4 gap-3" aria-label="Shortcuts">
          <button
            type="button"
            onClick={() => navigate('profile', { profileTab: 'saved' })}
            className="text-left bg-light-surface-container-lowest border border-light-outline-variant rounded-2xl p-3 flex flex-col gap-2 hover:border-light-primary/40 transition-colors cursor-pointer"
          >
            <span className="w-10 h-10 rounded-full bg-light-secondary-container text-light-on-secondary-container flex items-center justify-center">
              <Heart className="w-4 h-4" aria-hidden="true" />
            </span>
            <span className="font-title text-[16px] font-semibold text-light-on-surface">
              Saved
            </span>
          </button>

          <button
            type="button"
            onClick={() => navigate('profile', { profileTab: 'going' })}
            className="text-left bg-light-surface-container-lowest border border-light-outline-variant rounded-2xl p-3 flex flex-col gap-2 hover:border-light-primary/40 transition-colors cursor-pointer"
          >
            <span className="w-10 h-10 rounded-full bg-light-surface-container-low text-light-primary flex items-center justify-center">
              <CalendarCheck className="w-4 h-4" aria-hidden="true" />
            </span>
            <span className="font-title text-[16px] font-semibold text-light-on-surface">
              Going
            </span>
          </button>

          <button
            type="button"
            onClick={() => navigate('my-qr')}
            className="text-left bg-light-surface-container-lowest border border-light-outline-variant rounded-2xl p-3 flex flex-col gap-2 hover:border-light-primary/40 transition-colors cursor-pointer"
          >
            <span className="w-10 h-10 rounded-full bg-light-surface-container-low text-light-primary flex items-center justify-center">
              <QrCode className="w-4 h-4" aria-hidden="true" />
            </span>
            <span className="font-title text-[16px] font-semibold text-light-on-surface">
              My QR code
            </span>
          </button>

          <button
            type="button"
            onClick={() => navigate('notifications')}
            className="text-left bg-light-surface-container-lowest border border-light-outline-variant rounded-2xl p-3 flex flex-col gap-2 hover:border-light-primary/40 transition-colors cursor-pointer"
          >
            <span className="w-10 h-10 rounded-full bg-light-surface-container-low text-light-primary flex items-center justify-center">
              <Bell className="w-4 h-4" aria-hidden="true" />
            </span>
            <span className="font-title text-[16px] font-semibold text-light-on-surface">
              Notifications
            </span>
          </button>
        </section>

        <section className="bg-light-surface-container-lowest border border-light-outline-variant rounded-2xl divide-y divide-light-outline-variant overflow-hidden">
          <button
            type="button"
            onClick={() => navigate('event-creator')}
            className="w-full p-3 flex items-center justify-between gap-3 text-left hover:bg-light-surface-container-low transition-colors cursor-pointer"
          >
            <div className="flex items-center gap-3 min-w-0">
              <PlusCircle className="w-5 h-5 text-light-primary shrink-0" aria-hidden="true" />
              <div className="min-w-0">
                <p className="font-title text-[16px] font-semibold text-light-on-surface">
                  Event creator
                </p>
                <p className="font-body text-[12px] text-light-on-surface-variant">
                  {user.organiserSubscribed
                    ? 'Organiser Pro active'
                    : `Apply to publish events · ${user.trialDaysLeft}-day free trial`}
                </p>
              </div>
            </div>
            <ChevronRight
              className="w-5 h-5 text-light-on-surface-variant shrink-0"
              aria-hidden="true"
            />
          </button>

          <button
            type="button"
            onClick={() => navigate('admin-moderation')}
            className="w-full p-3 flex items-center justify-between gap-3 text-left hover:bg-light-surface-container-low transition-colors cursor-pointer"
          >
            <div className="flex items-center gap-3 min-w-0">
              <ShieldAlert className="w-5 h-5 text-light-secondary shrink-0" aria-hidden="true" />
              <div className="min-w-0">
                <p className="font-title text-[16px] font-semibold text-light-on-surface">
                  Admin review queue
                </p>
                <p className="font-body text-[12px] text-light-on-surface-variant">
                  Removal requests &amp; reported album media
                </p>
              </div>
            </div>
            <div className="flex items-center gap-2 shrink-0">
              {pendingModerationCount > 0 && (
                <span className="font-mono text-[11px] font-semibold bg-light-secondary text-light-on-secondary rounded-full px-2 py-0.5 tabular-nums">
                  {pendingModerationCount}
                </span>
              )}
              <ChevronRight
                className="w-5 h-5 text-light-on-surface-variant"
                aria-hidden="true"
              />
            </div>
          </button>

          <button
            type="button"
            onClick={() => navigate('account-settings')}
            className="w-full p-3 flex items-center justify-between gap-3 text-left hover:bg-light-surface-container-low transition-colors cursor-pointer"
          >
            <div className="flex items-center gap-3">
              <Settings
                className="w-5 h-5 text-light-on-surface-variant"
                aria-hidden="true"
              />
              <span className="font-title text-[16px] font-semibold text-light-on-surface">
                Account settings
              </span>
            </div>
            <ChevronRight
              className="w-5 h-5 text-light-on-surface-variant"
              aria-hidden="true"
            />
          </button>

          <button
            type="button"
            onClick={() => navigate('help')}
            className="w-full p-3 flex items-center justify-between gap-3 text-left hover:bg-light-surface-container-low transition-colors cursor-pointer"
          >
            <div className="flex items-center gap-3">
              <HelpCircle
                className="w-5 h-5 text-light-on-surface-variant"
                aria-hidden="true"
              />
              <span className="font-title text-[16px] font-semibold text-light-on-surface">
                Help
              </span>
            </div>
            <ChevronRight
              className="w-5 h-5 text-light-on-surface-variant"
              aria-hidden="true"
            />
          </button>
        </section>

        {signedIn ? (
          <button
            type="button"
            onClick={logOut}
            className="mt-auto w-full inline-flex items-center justify-center bg-light-surface-container-lowest border border-light-outline-variant text-light-error rounded-full py-3.5 font-label text-[14px] font-semibold hover:bg-light-error-container/30 transition-colors cursor-pointer"
          >
            Log out
          </button>
        ) : (
          <button
            type="button"
            onClick={() => navigate('auth')}
            className="mt-auto w-full inline-flex items-center justify-center bg-light-primary hover:bg-light-primary-container text-light-on-primary rounded-full py-3.5 font-label text-[14px] font-semibold transition-colors cursor-pointer"
          >
            Sign in to Evverse
          </button>
        )}
      </main>
    </AppShell>
  );
};
