import React from 'react';
import { ArrowLeft, ScanLine, Share2 } from 'lucide-react';
import { AppShell } from '../components/AppShell';
import { QrMatrixSvg } from '../components/QrMatrixSvg';
import { useEvverse } from '../context/EvverseContext';

export const MyQrCodeScreen: React.FC = () => {
  const {
    user,
    blockedUsers,
    goBack,
    navigate,
    unblockUser,
    resetEvverseId,
    showToast,
  } = useEvverse();

  const handleShareCode = async () => {
    try {
      await navigator.clipboard?.writeText(user.evverseId);
    } catch {
      // ignore clipboard errors
    }
    showToast(`Copied ${user.evverseId} to clipboard`);
  };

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
          My QR code
        </h1>
      </header>

      <main className="flex-1 px-page-margin pb-10 flex flex-col gap-4 lg:grid lg:grid-cols-2 lg:items-start">
        <section className="bg-light-surface-container-lowest border border-light-outline-variant rounded-2xl p-6 flex flex-col items-center text-center gap-3">
          <div className="w-52 h-52 p-3 rounded-2xl bg-light-surface-container-lowest border border-light-outline-variant flex items-center justify-center">
            <QrMatrixSvg
              seedId={user.evverseId}
              label={`Evverse QR code for ${user.name}`}
            />
          </div>

          <div className="flex flex-col items-center gap-1">
            <h2 className="font-title text-[18px] font-bold text-light-on-surface">
              {user.name}
            </h2>
            <p className="font-mono text-[13px] font-semibold text-light-primary bg-light-surface-container-low border border-light-outline-variant rounded-full px-3 py-1">
              {user.evverseId}
            </p>
          </div>

          <div className="w-full grid grid-cols-2 gap-2 pt-1">
            <button
              type="button"
              onClick={() => navigate('scan-code')}
              className="inline-flex items-center justify-center gap-1.5 bg-light-primary hover:bg-light-primary-container text-light-on-primary rounded-full py-3 px-3 font-label text-[12px] font-semibold whitespace-nowrap cursor-pointer"
            >
              <ScanLine className="w-4 h-4" aria-hidden="true" />
              <span>Scan a code</span>
            </button>
            <button
              type="button"
              onClick={handleShareCode}
              className="inline-flex items-center justify-center gap-1.5 bg-light-surface-container-low border border-light-outline-variant text-light-on-surface rounded-full py-3 px-3 font-label text-[12px] font-semibold whitespace-nowrap hover:bg-light-surface-container cursor-pointer"
            >
              <Share2 className="w-4 h-4" aria-hidden="true" />
              <span>Share my code</span>
            </button>
          </div>
        </section>

        <div className="flex flex-col gap-4">
          <section className="bg-light-surface-container-lowest border border-light-outline-variant rounded-2xl p-3 flex flex-col gap-3">
            <div className="flex items-center justify-between">
              <h3 className="font-title text-[16px] font-semibold text-light-on-surface">
                Blocked users
              </h3>
              <span className="font-label text-[12px] font-semibold text-light-on-surface-variant tabular-nums">
                {blockedUsers.length} blocked
              </span>
            </div>

            {blockedUsers.length === 0 ? (
              <p className="font-body text-[13px] text-light-on-surface-variant border-t border-light-outline-variant pt-3">
                No blocked users.
              </p>
            ) : (
              blockedUsers.map((bu) => (
                <div
                  key={bu.id}
                  className="flex items-center justify-between gap-2 py-1 border-t border-light-outline-variant pt-3"
                >
                  <div className="flex items-center gap-3 min-w-0">
                    <span className="w-10 h-10 rounded-full bg-light-surface-container-high text-light-on-surface font-title text-[14px] font-semibold flex items-center justify-center shrink-0">
                      {bu.initials}
                    </span>
                    <div className="min-w-0">
                      <p className="font-body text-[14px] text-light-on-surface truncate">
                        {bu.name}
                      </p>
                      <p className="font-body text-[12px] text-light-on-surface-variant">
                        {bu.blockedDate}
                      </p>
                    </div>
                  </div>
                  <button
                    type="button"
                    onClick={() => unblockUser(bu.id)}
                    className="font-label text-[12px] font-semibold text-light-primary bg-light-surface-container-low border border-light-outline-variant rounded-full px-3.5 py-1.5 shrink-0 cursor-pointer hover:bg-light-surface-container"
                  >
                    Unblock
                  </button>
                </div>
              ))
            )}
          </section>

          <section className="bg-light-surface-container-lowest border border-light-outline-variant rounded-2xl p-3 flex items-center justify-between gap-3">
            <div className="flex flex-col gap-0.5">
              <h3 className="font-title text-[16px] font-semibold text-light-error">
                Reset my ID
              </h3>
              <p className="font-body text-[12px] text-light-on-surface-variant">
                Old codes stop working
              </p>
            </div>
            <button
              type="button"
              onClick={resetEvverseId}
              className="font-label text-[12px] font-semibold text-light-error bg-light-error-container rounded-full px-4 py-2 shrink-0 cursor-pointer"
            >
              Reset
            </button>
          </section>
        </div>
      </main>
    </AppShell>
  );
};
