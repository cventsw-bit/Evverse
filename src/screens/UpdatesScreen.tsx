import React, { useState } from 'react';
import {
  Bus,
  Clock,
  MapPin,
  MessageSquare,
  Navigation,
  Ticket,
} from 'lucide-react';
import { AppShell } from '../components/AppShell';
import { SafeImage } from '../components/SafeImage';
import { useEvverse } from '../context/EvverseContext';
import { STITCH_IMAGES } from '../data/seedData';
import { EventUpdate } from '../types';

export const UpdatesScreen: React.FC = () => {
  const { updates, markAllUpdatesRead, markUpdateRead, navigate, showToast } =
    useEvverse();
  const [socialPlatform, setSocialPlatform] = useState<'Facebook' | 'Instagram' | null>(
    null
  );

  const renderUpdateIcon = (icon: EventUpdate['icon']) => {
    switch (icon) {
      case 'confirmation_number':
        return <Ticket className="w-4 h-4" aria-hidden="true" />;
      case 'directions_bus':
        return <Bus className="w-4 h-4" aria-hidden="true" />;
      case 'location_on':
        return <MapPin className="w-4 h-4" aria-hidden="true" />;
      case 'near_me':
        return <Navigation className="w-4 h-4" aria-hidden="true" />;
      default:
        return <Clock className="w-4 h-4" aria-hidden="true" />;
    }
  };

  const handleCopySocialCaption = (platform: string) => {
    const caption =
      'Heading out in Saint Lucia with Evverse! Check out Rodney Bay Paint & Powder and Castries Steelpan Sunset.';
    navigator.clipboard?.writeText(caption).catch(() => {});
    setSocialPlatform(null);
    showToast(`Copied caption for ${platform}`);
  };

  return (
    <AppShell showBottomNav>
      <header className="px-page-margin pt-6 pb-3 flex items-center justify-between gap-3">
        <div className="flex flex-col gap-1">
          <span className="font-label text-[12px] font-semibold text-light-primary">
            Live feed
          </span>
          <h1 className="font-headline text-[26px] leading-[32px] tracking-[-0.3px] font-bold text-light-on-surface">
            Updates
          </h1>
        </div>

        <button
          type="button"
          onClick={markAllUpdatesRead}
          className="inline-flex items-center gap-1 bg-light-surface-container-low text-light-on-surface border border-light-outline-variant rounded-full px-3.5 py-2 font-label text-[12px] font-semibold transition-colors hover:bg-light-surface-container cursor-pointer"
        >
          <span>Mark all read</span>
        </button>
      </header>

      <main className="flex-1 px-page-margin pb-28 lg:pb-12 flex flex-col gap-6">
        <section className="flex flex-col gap-3" aria-label="Connect and share">
          <div className="flex items-baseline justify-between">
            <h2 className="font-title text-[18px] leading-[24px] font-bold text-light-on-surface">
              Get social with it
            </h2>
            <span className="font-label text-[12px] font-semibold text-light-secondary">
              Community
            </span>
          </div>

          <div className="grid grid-cols-2 lg:grid-cols-4 gap-2">
            <button
              type="button"
              onClick={() => navigate('gallery')}
              className="col-span-2 relative h-36 rounded-2xl overflow-hidden border border-light-outline-variant flex items-center justify-center p-3 cursor-pointer group"
            >
              <SafeImage
                src={STITCH_IMAGES.powderSplashBg}
                alt="Festival powder splash background"
                className="absolute inset-0 w-full h-full object-cover group-hover:scale-105 transition-transform duration-200"
              />
              <div className="relative z-10 bg-light-surface-container-lowest border border-light-outline-variant rounded-xl px-5 py-3 text-center">
                <span className="font-display text-[18px] leading-[24px] font-bold text-light-on-surface uppercase tracking-wide">
                  Explore official Gallery
                </span>
              </div>
            </button>

            <button
              type="button"
              onClick={() => setSocialPlatform('Facebook')}
              className="relative h-28 lg:h-36 rounded-2xl overflow-hidden border border-light-outline-variant flex items-center justify-center p-2 cursor-pointer group"
            >
              <SafeImage
                src={STITCH_IMAGES.powderSplashBg}
                alt="Festival powder texture"
                className="absolute inset-0 w-full h-full object-cover group-hover:scale-105 transition-transform duration-200"
              />
              <div className="relative z-10 bg-light-surface-container-lowest border border-light-outline-variant rounded-xl px-4 py-2 text-center">
                <span className="font-title text-[14px] font-bold text-light-on-surface uppercase">
                  Facebook
                </span>
              </div>
            </button>

            <button
              type="button"
              onClick={() => setSocialPlatform('Instagram')}
              className="relative h-28 lg:h-36 rounded-2xl overflow-hidden border border-light-outline-variant flex items-center justify-center p-2 cursor-pointer group"
            >
              <SafeImage
                src={STITCH_IMAGES.powderSplashBg}
                alt="Festival powder texture"
                className="absolute inset-0 w-full h-full object-cover group-hover:scale-105 transition-transform duration-200"
              />
              <div className="relative z-10 bg-light-surface-container-lowest border border-light-outline-variant rounded-xl px-4 py-2 text-center">
                <span className="font-title text-[14px] font-bold text-light-on-surface uppercase">
                  Instagram
                </span>
              </div>
            </button>

            <button
              type="button"
              onClick={() => navigate('chat')}
              className="col-span-2 lg:col-span-4 relative h-24 rounded-2xl overflow-hidden border border-light-outline-variant flex items-center justify-center p-2 cursor-pointer group"
            >
              <SafeImage
                src={STITCH_IMAGES.powderSplashBg}
                alt="Festival powder texture"
                className="absolute inset-0 w-full h-full object-cover group-hover:scale-105 transition-transform duration-200"
              />
              <div className="relative z-10 bg-light-surface-container-lowest border border-light-outline-variant rounded-xl px-6 py-2.5 flex items-center gap-2">
                <MessageSquare className="w-4 h-4 text-light-primary" aria-hidden="true" />
                <span className="font-title text-[16px] font-semibold text-light-on-surface uppercase">
                  Event Chat
                </span>
              </div>
            </button>
          </div>
        </section>

        <section className="flex flex-col gap-3" aria-label="Today's updates">
          <h2 className="font-label text-[12px] font-semibold text-light-on-surface-variant">
            Today
          </h2>

          <div className="grid grid-cols-1 lg:grid-cols-2 gap-3">
            {updates.map((upd) => (
              <article
                key={upd.id}
                className="w-full bg-light-surface-container-low border border-light-outline-variant rounded-2xl p-4 flex flex-col justify-between gap-3"
              >
                <div className="flex flex-col gap-3">
                  <header className="flex items-center justify-between gap-2">
                    <div className="flex items-center gap-2.5">
                      <span
                        className={`w-9 h-9 rounded-full flex items-center justify-center shrink-0 ${
                          upd.unread
                            ? 'bg-light-secondary-container text-light-on-secondary-container'
                            : 'bg-light-surface-container text-light-primary border border-light-outline-variant'
                        }`}
                      >
                        {renderUpdateIcon(upd.icon)}
                      </span>
                      <div>
                        <h3 className="font-title text-[16px] leading-[22px] font-semibold text-light-on-surface">
                          {upd.title}
                        </h3>
                        <p className="font-body text-[12px] text-light-on-surface-variant tabular-nums">
                          {upd.timestamp}
                        </p>
                      </div>
                    </div>
                    {upd.unread && (
                      <span
                        className="w-2.5 h-2.5 rounded-full bg-light-secondary shrink-0"
                        aria-label="Unread"
                      />
                    )}
                  </header>
                  <p className="font-body text-[14px] leading-[20px] text-light-on-surface-variant">
                    {upd.body}
                  </p>
                </div>

                <footer className="flex items-center justify-end">
                  <button
                    type="button"
                    onClick={() => {
                      markUpdateRead(upd.id);
                      navigate('event-detail', { eventId: upd.eventId });
                    }}
                    className="font-label text-[12px] font-semibold text-light-primary hover:underline cursor-pointer"
                  >
                    {upd.ctaLabel}
                  </button>
                </footer>
              </article>
            ))}
          </div>
        </section>
      </main>

      {socialPlatform && (
        <div
          className="fixed inset-0 z-50 bg-black/45 flex items-center justify-center p-4"
          role="dialog"
          aria-modal="true"
          aria-label={`Share to ${socialPlatform}`}
        >
          <div className="w-full max-w-sm bg-light-surface-container-lowest border border-light-outline-variant rounded-2xl p-5 flex flex-col gap-4">
            <h2 className="font-title text-[18px] font-bold text-light-on-surface">
              Share on {socialPlatform}
            </h2>
            <p className="font-body text-[14px] text-light-on-surface-variant">
              Ready to post your Saint Lucia weekend lineup? Copy the Evverse event tag and share directly in {socialPlatform}.
            </p>
            <div className="bg-light-surface-container-low border border-light-outline-variant rounded-xl p-3 font-body text-[13px] text-light-on-surface">
              Heading out in Saint Lucia with Evverse! Check out Rodney Bay Paint &amp; Powder and Castries Steelpan Sunset.
            </div>
            <div className="flex gap-2">
              <button
                type="button"
                onClick={() => setSocialPlatform(null)}
                className="flex-1 rounded-full border border-light-outline-variant bg-light-surface-container-low py-2.5 font-label text-[13px] font-semibold cursor-pointer"
              >
                Close
              </button>
              <button
                type="button"
                onClick={() => handleCopySocialCaption(socialPlatform)}
                className="flex-1 rounded-full bg-light-primary text-light-on-primary py-2.5 font-label text-[13px] font-semibold cursor-pointer"
              >
                Copy &amp; share
              </button>
            </div>
          </div>
        </div>
      )}
    </AppShell>
  );
};
