import React, { useState } from 'react';
import { ArrowLeft, QrCode } from 'lucide-react';
import { AppShell } from '../components/AppShell';
import { useEvverse } from '../context/EvverseContext';

export const ScanCodeScreen: React.FC = () => {
  const { goBack, navigate, startChatByCode } = useEvverse();
  const [evverseId, setEvverseId] = useState('');

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    startChatByCode(evverseId || 'EV-8M2P9');
  };

  return (
    <AppShell>
      <header className="px-page-margin pt-6 pb-3 flex items-center justify-between gap-3">
        <div className="flex items-center gap-3">
          <button
            type="button"
            onClick={() => goBack('chat')}
            aria-label="Back to chat"
            className="inline-flex items-center justify-center w-10 h-10 rounded-full bg-light-surface-container-lowest border border-light-outline-variant text-light-on-surface cursor-pointer"
          >
            <ArrowLeft className="w-5 h-5" aria-hidden="true" />
          </button>
          <h1 className="font-headline text-[22px] leading-[28px] font-bold text-light-on-surface">
            Scan a code
          </h1>
        </div>
        <button
          type="button"
          onClick={() => navigate('my-qr')}
          className="font-label text-[12px] font-semibold text-light-primary bg-light-surface-container-lowest border border-light-outline-variant rounded-full px-3.5 py-2 cursor-pointer hover:bg-light-surface-container-low"
        >
          My code
        </button>
      </header>

      <main className="flex-1 px-page-margin pb-10 flex flex-col gap-6 lg:grid lg:grid-cols-2 lg:items-start">
        <section className="bg-dark-surface-container-lowest rounded-2xl p-6 flex flex-col items-center justify-center gap-4 min-h-[300px] relative overflow-hidden">
          <div className="relative w-52 h-52 flex items-center justify-center">
            <span className="absolute top-0 left-0 w-7 h-7 border-t-4 border-l-4 border-dark-primary rounded-tl-md" />
            <span className="absolute top-0 right-0 w-7 h-7 border-t-4 border-r-4 border-dark-primary rounded-tr-md" />
            <span className="absolute bottom-0 left-0 w-7 h-7 border-b-4 border-l-4 border-dark-primary rounded-bl-md" />
            <span className="absolute bottom-0 right-0 w-7 h-7 border-b-4 border-r-4 border-dark-primary rounded-br-md" />
            <QrCode className="w-16 h-16 text-dark-primary/70" aria-hidden="true" />
          </div>
          <p className="font-body text-[14px] text-dark-on-surface text-center">
            Point camera at an Evverse QR code
          </p>
          <button
            type="button"
            onClick={() => startChatByCode('EV-7R3K1', 'Andre Pierre')}
            className="rounded-full bg-dark-primary/20 border border-dark-primary/40 text-dark-primary px-4 py-1.5 font-label text-[12px] font-semibold hover:bg-dark-primary/30 cursor-pointer"
          >
            Simulate scanning friend&apos;s QR
          </button>
        </section>

        <section className="bg-light-surface-container-lowest border border-light-outline-variant rounded-2xl p-4 flex flex-col gap-3">
          <div className="flex flex-col gap-1">
            <h2 className="font-title text-[16px] font-semibold text-light-on-surface">
              Also enter ID manually
            </h2>
            <p className="font-body text-[12px] text-light-on-surface-variant">
              Ask your friend for their 8-character Evverse ID
            </p>
          </div>

          <form onSubmit={handleSubmit} className="flex flex-col gap-3">
            <input
              type="text"
              value={evverseId}
              onChange={(e) => setEvverseId(e.target.value)}
              aria-label="Evverse ID"
              placeholder="EV-8M2P9"
              className="w-full bg-light-surface-container-low border border-light-outline-variant rounded-xl px-4 py-3 font-mono text-[13px] font-semibold text-light-on-surface placeholder:text-light-on-surface-variant uppercase focus:border-light-primary focus:outline-none"
            />
            <button
              type="submit"
              className="w-full bg-light-primary hover:bg-light-primary-container text-light-on-primary rounded-full py-3 font-label text-[14px] font-semibold cursor-pointer transition-colors"
            >
              Start chat
            </button>
          </form>
        </section>
      </main>
    </AppShell>
  );
};
