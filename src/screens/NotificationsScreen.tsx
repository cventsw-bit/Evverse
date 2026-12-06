import React from 'react';
import { ArrowLeft, Clock, MapPin, Navigation } from 'lucide-react';
import { AppShell } from '../components/AppShell';
import { useEvverse } from '../context/EvverseContext';

export const NotificationsScreen: React.FC = () => {
  const { updates, user, updateUser, goBack, navigate, markUpdateRead } =
    useEvverse();

  return (
    <AppShell>
      <header className="px-page-margin pt-6 pb-3 flex items-center gap-3">
        <button
          type="button"
          onClick={() => goBack('discover')}
          aria-label="Back to discover"
          className="inline-flex items-center justify-center w-10 h-10 rounded-full bg-light-surface-container-lowest border border-light-outline-variant text-light-on-surface cursor-pointer"
        >
          <ArrowLeft className="w-5 h-5" aria-hidden="true" />
        </button>
        <h1 className="font-headline text-[22px] leading-[28px] font-bold text-light-on-surface">
          Notifications
        </h1>
      </header>

      <main className="flex-1 px-page-margin pb-10 flex flex-col gap-6 lg:grid lg:grid-cols-12 lg:items-start">
        <section
          className="lg:col-span-7 flex flex-col gap-2.5"
          aria-labelledby="event-updates-heading"
        >
          <h2
            id="event-updates-heading"
            className="font-title text-[16px] font-semibold text-light-on-surface"
          >
            Event updates
          </h2>

          {updates.map((upd, idx) => {
            const isPrimary = idx === 0 && upd.unread;
            return (
              <button
                key={upd.id}
                type="button"
                onClick={() => {
                  markUpdateRead(upd.id);
                  navigate('event-detail', { eventId: upd.eventId });
                }}
                className="w-full text-left bg-light-surface-container-lowest border border-light-outline-variant rounded-2xl p-3 flex items-start gap-3 hover:border-light-primary/40 transition-colors cursor-pointer"
              >
                <span
                  className={`w-10 h-10 rounded-full flex items-center justify-center shrink-0 ${
                    isPrimary
                      ? 'bg-light-secondary-container text-light-on-secondary-container'
                      : 'bg-light-surface-container-low text-light-primary'
                  }`}
                >
                  {idx === 0 ? (
                    <Clock className="w-4 h-4" aria-hidden="true" />
                  ) : idx === 1 ? (
                    <MapPin className="w-4 h-4" aria-hidden="true" />
                  ) : (
                    <Navigation className="w-4 h-4" aria-hidden="true" />
                  )}
                </span>
                <div className="flex-1 min-w-0 flex flex-col gap-0.5">
                  <p className="font-title text-[16px] font-semibold text-light-on-surface">
                    {upd.eventTitle}
                  </p>
                  <p className="font-body text-[14px] text-light-on-surface-variant">
                    {upd.body}
                  </p>
                  <span
                    className={`font-body text-[12px] ${
                      isPrimary ? 'text-light-secondary' : 'text-light-on-surface-variant'
                    }`}
                  >
                    {upd.timestamp}
                  </span>
                </div>
              </button>
            );
          })}
        </section>

        <section
          className="lg:col-span-5 bg-light-surface-container-lowest border border-light-outline-variant rounded-2xl p-4 flex flex-col gap-3"
          aria-labelledby="notif-settings-heading"
        >
          <h2
            id="notif-settings-heading"
            className="font-title text-[16px] font-semibold text-light-on-surface"
          >
            Notification settings
          </h2>

          <label className="flex items-center justify-between gap-3 cursor-pointer">
            <div>
              <p className="font-body text-[16px] text-light-on-surface">
                Push notifications
              </p>
              <p className="font-body text-[12px] text-light-on-surface-variant">
                Changes to events you follow
              </p>
            </div>
            <input
              type="checkbox"
              checked={user.pushNotifications}
              onChange={(e) => updateUser({ pushNotifications: e.target.checked })}
              className="w-5 h-5 rounded accent-light-primary border-light-outline-variant focus:ring-0 cursor-pointer"
            />
          </label>

          <label className="flex items-center justify-between gap-3 pt-3 border-t border-light-outline-variant cursor-pointer">
            <div>
              <p className="font-body text-[16px] text-light-on-surface">
                Geofenced alerts (15 km)
              </p>
              <p className="font-body text-[12px] text-light-on-surface-variant">
                New events happening near you
              </p>
            </div>
            <input
              type="checkbox"
              checked={user.geofencedAlerts}
              onChange={(e) => updateUser({ geofencedAlerts: e.target.checked })}
              className="w-5 h-5 rounded accent-light-primary border-light-outline-variant focus:ring-0 cursor-pointer"
            />
          </label>
        </section>
      </main>
    </AppShell>
  );
};
