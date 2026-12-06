import React from 'react';
import { Ticket, X } from 'lucide-react';
import { ErrorBoundary } from './components/ErrorBoundary';
import { EvverseProvider, useEvverse } from './context/EvverseContext';
import { AccountSettingsScreen } from './screens/AccountSettingsScreen';
import { AdminModerationScreen } from './screens/AdminModerationScreen';
import { AlbumScreen } from './screens/AlbumScreen';
import { AuthScreen } from './screens/AuthScreen';
import { CalendarScreen } from './screens/CalendarScreen';
import { ChatScreen } from './screens/ChatScreen';
import { ConversationScreen } from './screens/ConversationScreen';
import { DiscoverScreen } from './screens/DiscoverScreen';
import { EventCreatorScreen } from './screens/EventCreatorScreen';
import { EventDetailScreen } from './screens/EventDetailScreen';
import { GalleryScreen } from './screens/GalleryScreen';
import { HelpScreen } from './screens/HelpScreen';
import { MenuScreen } from './screens/MenuScreen';
import { MyQrCodeScreen } from './screens/MyQrCodeScreen';
import { NotificationsScreen } from './screens/NotificationsScreen';
import { PlansScreen } from './screens/PlansScreen';
import { ProfileScreen } from './screens/ProfileScreen';
import { ScanCodeScreen } from './screens/ScanCodeScreen';
import { UpdatesScreen } from './screens/UpdatesScreen';
import { WelcomeScreen } from './screens/WelcomeScreen';

const EvverseRouter: React.FC = () => {
  const {
    currentNav,
    toastMessage,
    authPromptReason,
    dismissAuthPrompt,
    goToSignInFromPrompt,
  } = useEvverse();

  const renderScreen = () => {
    switch (currentNav.screen) {
      case 'welcome':
        return <WelcomeScreen />;
      case 'auth':
        return <AuthScreen />;
      case 'discover':
        return <DiscoverScreen />;
      case 'plans':
        return <PlansScreen />;
      case 'calendar':
        return <CalendarScreen />;
      case 'event-detail':
        return <EventDetailScreen />;
      case 'updates':
        return <UpdatesScreen />;
      case 'gallery':
        return <GalleryScreen />;
      case 'album':
        return <AlbumScreen />;
      case 'chat':
        return <ChatScreen />;
      case 'conversation':
        return <ConversationScreen />;
      case 'scan-code':
        return <ScanCodeScreen />;
      case 'my-qr':
        return <MyQrCodeScreen />;
      case 'notifications':
        return <NotificationsScreen />;
      case 'menu':
        return <MenuScreen />;
      case 'profile':
        return <ProfileScreen />;
      case 'event-creator':
        return <EventCreatorScreen />;
      case 'admin-moderation':
        return <AdminModerationScreen />;
      case 'account-settings':
        return <AccountSettingsScreen />;
      case 'help':
        return <HelpScreen />;
      default:
        return <DiscoverScreen />;
    }
  };

  return (
    <>
      {renderScreen()}

      {authPromptReason && (
        <div
          className="fixed inset-0 z-50 bg-black/45 flex items-center justify-center p-4"
          role="dialog"
          aria-modal="true"
          aria-labelledby="auth-prompt-title"
        >
          <div className="w-full max-w-sm bg-light-surface-container-lowest border border-light-outline-variant rounded-2xl p-5 flex flex-col gap-4 shadow-xl">
            <div className="flex items-start justify-between gap-3">
              <div className="w-11 h-11 rounded-full bg-light-primary/10 text-light-primary flex items-center justify-center shrink-0">
                <Ticket className="w-5 h-5" aria-hidden="true" />
              </div>
              <button
                type="button"
                onClick={dismissAuthPrompt}
                aria-label="Close sign in prompt"
                className="w-10 h-10 rounded-full bg-light-surface-container-low text-light-on-surface flex items-center justify-center hover:bg-light-surface-container cursor-pointer shrink-0"
              >
                <X className="w-4 h-4" aria-hidden="true" />
              </button>
            </div>
            <div className="flex flex-col gap-1.5">
              <h2
                id="auth-prompt-title"
                className="font-title text-[18px] leading-[24px] font-bold text-light-on-surface"
              >
                Sign in to Evverse
              </h2>
              <p className="font-body text-[14px] leading-[20px] text-light-on-surface-variant">
                {authPromptReason}
              </p>
              <p className="font-body text-[12px] leading-[18px] text-light-on-surface-variant">
                Signing in lets you buy tickets and save events to your profile.
              </p>
            </div>
            <div className="flex flex-col gap-2 pt-1">
              <button
                type="button"
                onClick={goToSignInFromPrompt}
                className="w-full min-h-[44px] rounded-full bg-light-primary hover:bg-light-primary-container text-light-on-primary py-3 font-label text-[14px] font-semibold transition-colors cursor-pointer"
              >
                Sign in
              </button>
              <button
                type="button"
                onClick={dismissAuthPrompt}
                className="w-full min-h-[44px] rounded-full bg-light-surface-container-low border border-light-outline-variant text-light-on-surface py-2.5 font-label text-[14px] font-semibold hover:bg-light-surface-container transition-colors cursor-pointer"
              >
                Continue browsing
              </button>
            </div>
          </div>
        </div>
      )}

      {toastMessage && (
        <div
          role="status"
          aria-live="polite"
          className="fixed top-4 left-1/2 -translate-x-1/2 z-50 bg-dark-surface-container-lowest text-dark-on-surface border border-dark-outline-variant rounded-full px-4 py-2 font-label text-[13px] font-semibold shadow-lg pointer-events-none whitespace-nowrap"
        >
          {toastMessage}
        </div>
      )}
    </>
  );
};

export default function App() {
  return (
    <ErrorBoundary>
      <EvverseProvider>
        <EvverseRouter />
      </EvverseProvider>
    </ErrorBoundary>
  );
}
