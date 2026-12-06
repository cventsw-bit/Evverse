import React, { useState } from 'react';
import {
  ArrowLeft,
  Bell,
  ChevronRight,
  LogIn,
  Mail,
  Shield,
  Trash2,
} from 'lucide-react';
import { AppShell } from '../components/AppShell';
import { useEvverse } from '../context/EvverseContext';

export const AccountSettingsScreen: React.FC = () => {
  const {
    signedIn,
    user,
    updateUser,
    goBack,
    navigate,
    logOut,
    resetAccountData,
  } = useEvverse();

  const [deleteModalOpen, setDeleteModalOpen] = useState(false);

  return (
    <AppShell>
      <header className="px-page-margin pt-6 pb-3 flex items-center gap-3">
        <button
          type="button"
          onClick={() => goBack('menu')}
          aria-label="Back to menu"
          className="inline-flex items-center justify-center w-10 h-10 rounded-full bg-light-surface-container-lowest border border-light-outline-variant text-light-on-surface cursor-pointer"
        >
          <ArrowLeft className="w-5 h-5" aria-hidden="true" />
        </button>
        <h1 className="font-headline text-[22px] leading-[28px] font-bold text-light-on-surface">
          Account settings
        </h1>
      </header>

      <main className="flex-1 px-page-margin pb-10 flex flex-col gap-4">
        <section className="bg-light-surface-container-lowest border border-light-outline-variant rounded-2xl divide-y divide-light-outline-variant overflow-hidden">
          {signedIn ? (
            <div className="w-full p-3 flex items-center justify-between gap-3">
              <div className="flex items-center gap-3 min-w-0">
                <Mail
                  className="w-5 h-5 text-light-primary shrink-0"
                  aria-hidden="true"
                />
                <div className="min-w-0">
                  <p className="font-title text-[16px] font-semibold text-light-on-surface">
                    Google account
                  </p>
                  <p className="font-body text-[12px] text-light-on-surface-variant truncate">
                    {user.email}
                  </p>
                </div>
              </div>
              <span className="font-label text-[11px] font-semibold bg-light-primary/10 text-light-primary rounded-full px-2.5 py-1 shrink-0">
                Verified
              </span>
            </div>
          ) : (
            <button
              type="button"
              onClick={() => navigate('auth')}
              className="w-full p-3 flex items-center justify-between gap-3 text-left hover:bg-light-surface-container-low transition-colors cursor-pointer"
            >
              <div className="flex items-center gap-3">
                <LogIn className="w-5 h-5 text-light-primary" aria-hidden="true" />
                <div>
                  <p className="font-title text-[16px] font-semibold text-light-on-surface">
                    Sign in with Google
                  </p>
                  <p className="font-body text-[12px] text-light-on-surface-variant">
                    Sync tickets, saved events &amp; QR chats
                  </p>
                </div>
              </div>
              <ChevronRight
                className="w-5 h-5 text-light-on-surface-variant"
                aria-hidden="true"
              />
            </button>
          )}

          <label className="w-full p-3 flex items-center justify-between gap-3 cursor-pointer hover:bg-light-surface-container-low transition-colors">
            <div className="flex items-center gap-3">
              <Bell className="w-5 h-5 text-light-on-surface-variant" aria-hidden="true" />
              <span className="font-title text-[16px] font-semibold text-light-on-surface">
                Notifications
              </span>
            </div>
            <input
              type="checkbox"
              checked={user.pushNotifications}
              onChange={(e) => updateUser({ pushNotifications: e.target.checked })}
              className="w-5 h-5 rounded accent-light-primary border-light-outline-variant focus:ring-0 cursor-pointer"
            />
          </label>

          <button
            type="button"
            onClick={() => navigate('my-qr')}
            className="w-full p-3 flex items-center justify-between gap-3 text-left hover:bg-light-surface-container-low transition-colors cursor-pointer"
          >
            <div className="flex items-center gap-3">
              <Shield className="w-5 h-5 text-light-on-surface-variant" aria-hidden="true" />
              <div>
                <p className="font-title text-[16px] font-semibold text-light-on-surface">
                  Privacy
                </p>
                <p className="font-body text-[12px] text-light-on-surface-variant">
                  Blocked users &amp; QR code ID
                </p>
              </div>
            </div>
            <ChevronRight
              className="w-5 h-5 text-light-on-surface-variant"
              aria-hidden="true"
            />
          </button>
        </section>

        {signedIn && (
          <section className="bg-light-surface-container-lowest border border-light-outline-variant rounded-2xl overflow-hidden">
            <button
              type="button"
              onClick={() => setDeleteModalOpen(true)}
              className="w-full p-3 flex items-center justify-between gap-3 text-left hover:bg-light-error-container/25 transition-colors cursor-pointer"
            >
              <div className="flex items-center gap-3">
                <Trash2 className="w-5 h-5 text-light-error" aria-hidden="true" />
                <span className="font-title text-[16px] font-semibold text-light-error">
                  Delete account data
                </span>
              </div>
            </button>
          </section>
        )}

        {signedIn ? (
          <button
            type="button"
            onClick={() => void logOut()}
            className="mt-auto w-full inline-flex items-center justify-center bg-light-surface-container-lowest border border-light-outline-variant text-light-on-surface rounded-full py-3.5 font-label text-[14px] font-semibold hover:bg-light-surface-container-low transition-colors cursor-pointer"
          >
            Sign out
          </button>
        ) : (
          <button
            type="button"
            onClick={() => navigate('auth')}
            className="mt-auto w-full inline-flex items-center justify-center bg-light-primary hover:bg-light-primary-container text-light-on-primary rounded-full py-3.5 font-label text-[14px] font-semibold transition-colors cursor-pointer"
          >
            Sign in with Google
          </button>
        )}
      </main>

      {deleteModalOpen && (
        <div
          className="fixed inset-0 z-50 bg-black/45 flex items-center justify-center p-4"
          role="dialog"
          aria-modal="true"
          aria-label="Delete account confirmation"
        >
          <div className="w-full max-w-sm bg-light-surface-container-lowest border border-light-outline-variant rounded-2xl p-5 flex flex-col gap-4">
            <h2 className="font-title text-[18px] font-bold text-light-error">
              Delete account data?
            </h2>
            <p className="font-body text-[14px] text-light-on-surface-variant">
              This removes your saved events, QR profile, and synced account record from the database and signs you out.
            </p>
            <div className="flex gap-2">
              <button
                type="button"
                onClick={() => setDeleteModalOpen(false)}
                className="flex-1 rounded-full border border-light-outline-variant bg-light-surface-container-low py-2.5 font-label text-[13px] font-semibold cursor-pointer"
              >
                Cancel
              </button>
              <button
                type="button"
                onClick={() => {
                  setDeleteModalOpen(false);
                  void resetAccountData();
                }}
                className="flex-1 rounded-full bg-light-error text-light-on-error py-2.5 font-label text-[13px] font-semibold cursor-pointer"
              >
                Delete
              </button>
            </div>
          </div>
        </div>
      )}
    </AppShell>
  );
};
