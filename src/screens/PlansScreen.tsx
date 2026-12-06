import React, { useState } from 'react';
import { Bell, CalendarCheck, Heart, Images, Ticket } from 'lucide-react';
import { AppShell } from '../components/AppShell';
import { ProfileAvatarMenu } from '../components/ProfileAvatarMenu';
import { SafeImage } from '../components/SafeImage';
import { useEvverse } from '../context/EvverseContext';

export const PlansScreen: React.FC = () => {
  const {
    signedIn,
    events,
    albums,
    savedIds,
    goingIds,
    purchasedTicketIds,
    unreadUpdatesCount,
    updates,
    navigate,
  } = useEvverse();

  const [tab, setTab] = useState<'going' | 'saved'>('going');

  const goingEvents = signedIn ? events.filter((e) => goingIds.includes(e.id)) : [];
  const savedEvents = signedIn ? events.filter((e) => savedIds.includes(e.id)) : [];

  return (
    <AppShell showBottomNav activeTab="plans">
      <header className="px-page-margin pt-6 pb-3 flex items-center justify-between gap-3">
        <div className="flex flex-col gap-0.5">
          <span className="font-label text-[12px] font-semibold text-light-primary">
            Your schedule
          </span>
          <h1 className="font-headline text-[26px] leading-[32px] tracking-[-0.3px] font-bold text-light-on-surface">
            Plans
          </h1>
        </div>

        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={() => navigate('notifications')}
            aria-label="Event notifications"
            className="relative inline-flex items-center justify-center w-10 h-10 bg-light-surface-container-lowest text-light-on-surface border border-light-outline-variant rounded-full hover:bg-light-surface-container-low cursor-pointer"
          >
            <Bell className="w-5 h-5" aria-hidden="true" />
            {(unreadUpdatesCount > 0 || updates.some((u) => u.unread)) && (
              <span className="absolute top-2 right-2.5 w-2 h-2 rounded-full bg-light-secondary" />
            )}
          </button>
          <ProfileAvatarMenu />
        </div>
      </header>

      <main className="flex-1 px-page-margin pb-28 lg:pb-12 flex flex-col gap-5">
        <div
          className="grid grid-cols-2 bg-light-surface-container-low border border-light-outline-variant rounded-full p-1"
          role="tablist"
          aria-label="Plans categories"
        >
          <button
            type="button"
            role="tab"
            aria-selected={tab === 'going'}
            onClick={() => setTab('going')}
            className={`rounded-full py-2 font-label text-[14px] font-semibold cursor-pointer transition-colors ${
              tab === 'going'
                ? 'bg-light-primary text-light-on-primary'
                : 'text-light-on-surface-variant'
            }`}
          >
            Going ({goingEvents.length})
          </button>
          <button
            type="button"
            role="tab"
            aria-selected={tab === 'saved'}
            onClick={() => setTab('saved')}
            className={`rounded-full py-2 font-label text-[14px] font-semibold cursor-pointer transition-colors ${
              tab === 'saved'
                ? 'bg-light-primary text-light-on-primary'
                : 'text-light-on-surface-variant'
            }`}
          >
            Saved ({savedEvents.length})
          </button>
        </div>

        {!signedIn ? (
          <div className="bg-light-surface-container-lowest border border-light-outline-variant rounded-2xl p-6 text-center flex flex-col items-center gap-3">
            <Ticket className="w-7 h-7 text-light-primary" aria-hidden="true" />
            <div className="flex flex-col gap-1">
              <p className="font-title text-[16px] font-semibold text-light-on-surface">
                Sign in to view your Plans
              </p>
              <p className="font-body text-[13px] text-light-on-surface-variant max-w-xs">
                Mark events as Going, keep your tickets ready, and unlock matching albums in Gallery.
              </p>
            </div>
            <button
              type="button"
              onClick={() => navigate('auth')}
              className="rounded-full bg-light-primary hover:bg-light-primary-container text-light-on-primary px-6 py-2.5 font-label text-[13px] font-semibold cursor-pointer"
            >
              Sign in to Evverse
            </button>
          </div>
        ) : tab === 'going' ? (
          <section
            className="flex flex-col gap-3 lg:grid lg:grid-cols-2"
            aria-label="Events marked as Going"
          >
            {goingEvents.length === 0 ? (
              <div className="lg:col-span-2 bg-light-surface-container-lowest border border-light-outline-variant rounded-2xl p-6 text-center flex flex-col items-center gap-2">
                <CalendarCheck className="w-7 h-7 text-light-on-surface-variant" aria-hidden="true" />
                <p className="font-title text-[16px] font-semibold text-light-on-surface">
                  No Going plans yet
                </p>
                <p className="font-body text-[13px] text-light-on-surface-variant max-w-xs">
                  Tap RSVP Going or buy a ticket on any event to add it here.
                </p>
                <button
                  type="button"
                  onClick={() => navigate('discover')}
                  className="mt-1 rounded-full bg-light-primary text-light-on-primary px-5 py-2 font-label text-[12px] font-semibold cursor-pointer"
                >
                  Explore events
                </button>
              </div>
            ) : (
              goingEvents.map((ev) => {
                const hasTicket = purchasedTicketIds.includes(ev.id);
                const officialAlbum = albums.find(
                  (a) => a.eventId === ev.id && !a.isEarlierEdition
                );
                return (
                  <article
                    key={ev.id}
                    className="w-full bg-light-surface-container-lowest border border-light-outline-variant rounded-2xl p-3 flex flex-col gap-3"
                  >
                    <button
                      type="button"
                      onClick={() => navigate('event-detail', { eventId: ev.id })}
                      className="w-full text-left flex items-center gap-3 cursor-pointer"
                    >
                      <SafeImage
                        src={ev.image}
                        alt={ev.title}
                        className="w-20 h-20 rounded-xl object-cover border border-light-outline-variant shrink-0"
                      />
                      <div className="flex-1 min-w-0 flex flex-col gap-0.5">
                        <h2 className="font-title text-[16px] font-semibold text-light-on-surface truncate">
                          {ev.title}
                        </h2>
                        <p className="font-body text-[12px] text-light-on-surface-variant tabular-nums">
                          {ev.dateLabel} · {ev.timeRange.split('–')[0].trim()}
                        </p>
                        <p className="font-body text-[12px] text-light-on-surface-variant truncate">
                          {ev.venue}
                        </p>
                      </div>
                      <span
                        className={`font-label text-[11px] font-semibold rounded-full px-2.5 py-1 shrink-0 ${
                          hasTicket
                            ? 'bg-light-secondary text-light-on-secondary'
                            : 'bg-light-primary text-light-on-primary'
                        }`}
                      >
                        {hasTicket ? 'Ticket' : 'Going'}
                      </span>
                    </button>

                    {officialAlbum && (
                      <div className="pt-2 border-t border-light-outline-variant/60 flex items-center justify-between gap-2">
                        <span className="font-body text-[12px] text-light-on-surface-variant">
                          Official album available
                        </span>
                        <button
                          type="button"
                          onClick={() =>
                            navigate('album', { albumId: officialAlbum.id })
                          }
                          className="inline-flex items-center gap-1 font-label text-[12px] font-semibold text-light-primary hover:underline cursor-pointer"
                        >
                          <Images className="w-3.5 h-3.5" aria-hidden="true" />
                          <span>Open album</span>
                        </button>
                      </div>
                    )}
                  </article>
                );
              })
            )}
          </section>
        ) : (
          <section
            className="flex flex-col gap-3 lg:grid lg:grid-cols-2"
            aria-label="Saved events"
          >
            {savedEvents.length === 0 ? (
              <div className="lg:col-span-2 bg-light-surface-container-lowest border border-light-outline-variant rounded-2xl p-6 text-center flex flex-col items-center gap-2">
                <Heart className="w-7 h-7 text-light-on-surface-variant" aria-hidden="true" />
                <p className="font-title text-[16px] font-semibold text-light-on-surface">
                  No saved events yet
                </p>
                <p className="font-body text-[13px] text-light-on-surface-variant">
                  Tap the heart icon on any event in Discover to bookmark it here.
                </p>
              </div>
            ) : (
              savedEvents.map((ev) => (
                <button
                  key={ev.id}
                  type="button"
                  onClick={() => navigate('event-detail', { eventId: ev.id })}
                  className="w-full text-left bg-light-surface-container-lowest border border-light-outline-variant rounded-2xl p-3 flex items-center gap-3 hover:border-light-primary/40 transition-colors cursor-pointer"
                >
                  <SafeImage
                    src={ev.image}
                    alt={ev.title}
                    className="w-20 h-20 rounded-xl object-cover border border-light-outline-variant shrink-0"
                  />
                  <div className="flex-1 min-w-0 flex flex-col gap-0.5">
                    <h2 className="font-title text-[16px] font-semibold text-light-on-surface truncate">
                      {ev.title}
                    </h2>
                    <p className="font-body text-[12px] text-light-on-surface-variant tabular-nums">
                      {ev.dateLabel} · {ev.timeRange.split('–')[0].trim()}
                    </p>
                    <p className="font-body text-[12px] text-light-on-surface-variant truncate">
                      {ev.venue}
                    </p>
                  </div>
                  <Heart
                    className="w-4 h-4 text-light-secondary shrink-0"
                    fill="currentColor"
                    aria-hidden="true"
                  />
                </button>
              ))
            )}
          </section>
        )}
      </main>
    </AppShell>
  );
};
