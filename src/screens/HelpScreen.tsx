import React, { useState } from 'react';
import { ArrowLeft } from 'lucide-react';
import { AppShell } from '../components/AppShell';
import { useEvverse } from '../context/EvverseContext';

export const HelpScreen: React.FC = () => {
  const { goBack, showToast } = useEvverse();
  const [subject, setSubject] = useState('');
  const [message, setMessage] = useState('');

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!subject.trim() && !message.trim()) return;
    setSubject('');
    setMessage('');
    showToast('Support message sent — we reply within 24 hours');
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
          Help
        </h1>
      </header>

      <main className="flex-1 px-page-margin pb-10 flex flex-col gap-6 lg:grid lg:grid-cols-2 lg:items-start">
        <section className="flex flex-col gap-2" aria-labelledby="faq-heading">
          <h2
            id="faq-heading"
            className="font-title text-[16px] font-semibold text-light-on-surface"
          >
            Frequently asked questions
          </h2>

          <div className="bg-light-surface-container-lowest border border-light-outline-variant rounded-2xl divide-y divide-light-outline-variant">
            <details className="p-3" open>
              <summary className="font-title text-[16px] font-semibold text-light-on-surface cursor-pointer">
                How do I start a chat with someone?
              </summary>
              <p className="font-body text-[14px] leading-[20px] text-light-on-surface-variant pt-2">
                Chats are private by QR code. Open Chat and tap the scan icon, or enter their Evverse ID.
              </p>
            </details>

            <details className="p-3">
              <summary className="font-title text-[16px] font-semibold text-light-on-surface cursor-pointer">
                Is Evverse free for visitors?
              </summary>
              <p className="font-body text-[14px] leading-[20px] text-light-on-surface-variant pt-2">
                Yes. Discovering events, saving favourites, and chatting with friends are completely free.
              </p>
            </details>

            <details className="p-3">
              <summary className="font-title text-[16px] font-semibold text-light-on-surface cursor-pointer">
                How do event organisers publish?
              </summary>
              <p className="font-body text-[14px] leading-[20px] text-light-on-surface-variant pt-2">
                Open Event creator from the Menu to start a 14-day free trial, then subscribe to keep publishing.
              </p>
            </details>
          </div>
        </section>

        <section
          className="bg-light-surface-container-lowest border border-light-outline-variant rounded-2xl p-4 flex flex-col gap-3"
          aria-labelledby="contact-heading"
        >
          <div>
            <h2
              id="contact-heading"
              className="font-title text-[16px] font-semibold text-light-on-surface"
            >
              Contact support
            </h2>
            <p className="font-body text-[12px] text-light-on-surface-variant">
              Or email support@evverse.lc
            </p>
          </div>

          <form onSubmit={handleSubmit} className="flex flex-col gap-3">
            <input
              type="text"
              required
              value={subject}
              onChange={(e) => setSubject(e.target.value)}
              aria-label="Subject"
              placeholder="Subject"
              className="w-full bg-light-surface-container-low border border-light-outline-variant rounded-xl px-3.5 py-2.5 font-body text-[14px] text-light-on-surface placeholder:text-light-on-surface-variant focus:border-light-primary focus:outline-none"
            />
            <textarea
              rows={3}
              required
              value={message}
              onChange={(e) => setMessage(e.target.value)}
              aria-label="How can we help?"
              placeholder="How can we help?"
              className="w-full bg-light-surface-container-low border border-light-outline-variant rounded-xl px-3.5 py-2.5 font-body text-[14px] text-light-on-surface placeholder:text-light-on-surface-variant focus:border-light-primary focus:outline-none"
            />
            <button
              type="submit"
              className="w-full bg-light-primary hover:bg-light-primary-container text-light-on-primary rounded-full py-3 font-label text-[14px] font-semibold transition-colors cursor-pointer"
            >
              Send message
            </button>
          </form>
        </section>
      </main>
    </AppShell>
  );
};
