import React, { useMemo, useState } from 'react';
import { ArrowLeft, CalendarX, Heart, X } from 'lucide-react';
import { AppShell } from '../components/AppShell';
import { EventCalendar } from '../components/EventCalendar';
import { SafeImage } from '../components/SafeImage';
import { useEvverse } from '../context/EvverseContext';
import {
  formatFriendlyIsoDate,
  getEventDateIso,
  isBeyondThisWeek,
  isThisWeek,
} from '../utils/eventDates';

type ScheduleScope = 'all' | 'this-week' | 'beyond-week';

export const CalendarScreen: React.FC = () => {
  const { signedIn, events, savedIds, goBack, navigate, toggleSaveEvent } =
    useEvverse();

  const [selectedDateIso, setSelectedDateIso] = useState<string | null>(null);
  const [scope, setScope] = useState<ScheduleScope>('all');

  const beyondWeekCount = useMemo(
    () => events.filter((ev) => isBeyondThisWeek(getEventDateIso(ev))).length,
    [events]
  );

  const visibleEvents = useMemo(() => {
    return events
      .filter((ev) => {
        const evIso = getEventDateIso(ev);
        if (selectedDateIso) {
          return evIso === selectedDateIso;
        }
        if (scope === 'this-week') return isThisWeek(evIso);
        if (scope === 'beyond-week') return isBeyondThisWeek(evIso);
        return true;
      })
      .sort((a, b) => getEventDateIso(a).localeCompare(getEventDateIso(b)));
  }, [events, selectedDateIso, scope]);

  const handleSelectDate = (iso: string | null) => {
    setSelectedDateIso(iso);
  };

  const handleViewBeyondThisWeek = () => {
    setSelectedDateIso(null);
    setScope('beyond-week');
  };

  const listHeading = selectedDateIso
    ? `Events on ${formatFriendlyIsoDate(selectedDateIso)}`
    : scope === 'beyond-week'
    ? 'Beyond this week'
    : scope === 'this-week'
    ? 'Happening this week'
    : 'All upcoming events';

  return (
    <AppShell>
      <header className="px-page-margin pt-6 pb-3 flex items-center justify-between gap-3">
        <div className="flex items-center gap-3 min-w-0">
          <button
            type="button"
            onClick={() => goBack('discover')}
            aria-label="Back to discover"
            className="inline-flex items-center justify-center w-10 h-10 rounded-full bg-light-surface-container-lowest border border-light-outline-variant text-light-on-surface hover:bg-light-surface-container-low cursor-pointer shrink-0"
          >
            <ArrowLeft className="w-5 h-5" aria-hidden="true" />
          </button>
          <div className="min-w-0">
            <h1 className="font-headline text-[22px] leading-[28px] font-bold text-light-on-surface truncate">
              Event calendar
            </h1>
            <p className="font-body text-[12px] leading-[16px] text-light-on-surface-variant truncate">
              Plan ahead beyond this week
            </p>
          </div>
        </div>
      </header>

      <main className="flex-1 px-page-margin pb-12 flex flex-col gap-6 lg:grid lg:grid-cols-12 lg:gap-6 lg:items-start">
        <div className="lg:col-span-5 lg:sticky lg:top-6 flex flex-col gap-3">
          <EventCalendar
            events={events}
            selectedDateIso={selectedDateIso}
            onSelectDate={handleSelectDate}
            onViewBeyondThisWeek={handleViewBeyondThisWeek}
            beyondWeekCount={beyondWeekCount}
          />
        </div>

        <section
          className="lg:col-span-7 flex flex-col gap-3"
          aria-labelledby="calendar-events-heading"
        >
          <div
            className="flex items-center gap-2 overflow-x-auto pb-1 no-scrollbar"
            role="tablist"
            aria-label="Calendar schedule range"
          >
            {(
              [
                { id: 'all', label: `All upcoming (${events.length})` },
                { id: 'this-week', label: 'This week' },
                { id: 'beyond-week', label: `Beyond this week (${beyondWeekCount})` },
              ] as const
            ).map((tab) => {
              const isSelected = !selectedDateIso && scope === tab.id;
              return (
                <button
                  key={tab.id}
                  type="button"
                  role="tab"
                  aria-selected={isSelected}
                  onClick={() => {
                    setSelectedDateIso(null);
                    setScope(tab.id);
                  }}
                  className={`inline-flex items-center rounded-full px-4 py-2 font-label text-[12px] leading-[16px] font-semibold shrink-0 transition-colors cursor-pointer whitespace-nowrap ${
                    isSelected
                      ? 'bg-light-primary text-light-on-primary'
                      : 'bg-light-surface-container-lowest text-light-on-surface border border-light-outline-variant hover:bg-light-surface-container-low'
                  }`}
                >
                  {tab.label}
                </button>
              );
            })}
          </div>

          <div className="flex items-center justify-between gap-2 flex-wrap">
            <h2
              id="calendar-events-heading"
              className="font-title text-[18px] leading-[24px] font-bold text-light-on-surface"
            >
              {listHeading}
            </h2>
            <div className="flex items-center gap-2">
              {selectedDateIso && (
                <button
                  type="button"
                  onClick={() => setSelectedDateIso(null)}
                  className="inline-flex items-center gap-1 font-label text-[12px] font-semibold text-light-primary bg-light-surface-container-lowest border border-light-outline-variant rounded-full px-3 py-1 hover:bg-light-surface-container-low cursor-pointer"
                >
                  <X className="w-3.5 h-3.5" aria-hidden="true" />
                  <span>Clear date</span>
                </button>
              )}
              <span className="font-body text-[12px] text-light-on-surface-variant tabular-nums">
                {visibleEvents.length} event{visibleEvents.length === 1 ? '' : 's'}
              </span>
            </div>
          </div>

          {visibleEvents.length === 0 ? (
            <div className="bg-light-surface-container-lowest border border-light-outline-variant rounded-2xl p-6 text-center flex flex-col items-center gap-2">
              <CalendarX
                className="w-7 h-7 text-light-on-surface-variant"
                aria-hidden="true"
              />
              <p className="font-title text-[16px] font-semibold text-light-on-surface">
                {selectedDateIso
                  ? `No events on ${formatFriendlyIsoDate(selectedDateIso)}`
                  : 'No events in this range'}
              </p>
              <p className="font-body text-[12px] text-light-on-surface-variant">
                Tap a highlighted day on the calendar or view all upcoming events.
              </p>
              <button
                type="button"
                onClick={() => {
                  setSelectedDateIso(null);
                  setScope('all');
                }}
                className="mt-1 min-h-[40px] font-label text-[12px] font-semibold bg-light-primary text-light-on-primary rounded-full px-4 py-2 cursor-pointer"
              >
                Show all upcoming
              </button>
            </div>
          ) : (
            <div className="flex flex-col gap-3">
              {visibleEvents.map((ev) => {
                const isSaved = signedIn && savedIds.includes(ev.id);
                const future = isBeyondThisWeek(getEventDateIso(ev));
                return (
                  <article
                    key={ev.id}
                    className="w-full bg-light-surface-container-lowest border border-light-outline-variant rounded-2xl p-3 flex items-center gap-3 hover:border-light-primary/40 transition-colors"
                  >
                    <button
                      type="button"
                      onClick={() => navigate('event-detail', { eventId: ev.id })}
                      className="shrink-0 cursor-pointer"
                    >
                      <SafeImage
                        src={ev.image}
                        alt={ev.title}
                        className="w-20 h-20 rounded-xl object-cover border border-light-outline-variant"
                      />
                    </button>
                    <button
                      type="button"
                      onClick={() => navigate('event-detail', { eventId: ev.id })}
                      className="flex flex-col text-left gap-1 flex-1 min-w-0 cursor-pointer"
                    >
                      <div className="flex items-center gap-2">
                        <span
                          className={`font-label text-[11px] font-semibold tabular-nums ${
                            future ? 'text-light-secondary' : 'text-light-primary'
                          }`}
                        >
                          {ev.dateLabel} · {ev.timeRange.split('–')[0].trim()}
                        </span>
                        <span className="font-mono text-[11px] text-light-on-surface-variant">
                          {ev.price}
                        </span>
                      </div>
                      <h3 className="font-title text-[16px] leading-[22px] font-semibold text-light-on-surface truncate w-full">
                        {ev.title}
                      </h3>
                      <p className="font-body text-[12px] leading-[18px] text-light-on-surface-variant truncate w-full">
                        {ev.venue} · {ev.distanceKm} km away
                      </p>
                    </button>
                    <button
                      type="button"
                      onClick={() => toggleSaveEvent(ev.id)}
                      aria-pressed={isSaved}
                      aria-label={`Save ${ev.title}`}
                      className={`w-9 h-9 rounded-full bg-light-surface-container-low flex items-center justify-center shrink-0 cursor-pointer transition-colors ${
                        isSaved ? 'text-light-secondary' : 'text-light-on-surface-variant'
                      }`}
                    >
                      <Heart
                        className="w-4 h-4"
                        fill={isSaved ? 'currentColor' : 'none'}
                        aria-hidden="true"
                      />
                    </button>
                  </article>
                );
              })}
            </div>
          )}
        </section>
      </main>
    </AppShell>
  );
};
