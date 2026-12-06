import React, { useMemo, useState } from 'react';
import { CalendarDays, ChevronLeft, ChevronRight, X } from 'lucide-react';
import { EventItem } from '../types';
import {
  TODAY_ISO,
  formatFriendlyIsoDate,
  formatIsoDate,
  getEventDateIso,
  isBeyondThisWeek,
} from '../utils/eventDates';

interface EventCalendarProps {
  events: EventItem[];
  selectedDateIso: string | null;
  onSelectDate: (iso: string | null) => void;
  onViewBeyondThisWeek?: () => void;
  beyondWeekCount: number;
}

const WEEKDAYS = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'];

export const EventCalendar: React.FC<EventCalendarProps> = ({
  events,
  selectedDateIso,
  onSelectDate,
  onViewBeyondThisWeek,
  beyondWeekCount,
}) => {
  // Anchored to December 2026 (month index 11)
  const [viewYear, setViewYear] = useState(2026);
  const [viewMonth, setViewMonth] = useState(11);

  const eventsByDate = useMemo(() => {
    const map: Record<string, EventItem[]> = {};
    for (const ev of events) {
      const iso = getEventDateIso(ev);
      if (!map[iso]) map[iso] = [];
      map[iso].push(ev);
    }
    return map;
  }, [events]);

  const monthTitle = useMemo(() => {
    return new Date(viewYear, viewMonth, 1).toLocaleDateString('en-US', {
      month: 'long',
      year: 'numeric',
    });
  }, [viewYear, viewMonth]);

  const calendarCells = useMemo(() => {
    const firstDayOfWeek = new Date(viewYear, viewMonth, 1).getDay();
    const daysInMonth = new Date(viewYear, viewMonth + 1, 0).getDate();
    const cells: Array<{ day: number; iso: string } | null> = [];
    for (let i = 0; i < firstDayOfWeek; i++) {
      cells.push(null);
    }
    for (let day = 1; day <= daysInMonth; day++) {
      cells.push({
        day,
        iso: formatIsoDate(viewYear, viewMonth, day),
      });
    }
    return cells;
  }, [viewYear, viewMonth]);

  const monthEventCount = useMemo(() => {
    const prefix = `${viewYear}-${String(viewMonth + 1).padStart(2, '0')}-`;
    return events.filter((ev) => getEventDateIso(ev).startsWith(prefix)).length;
  }, [events, viewYear, viewMonth]);

  const goPrevMonth = () => {
    if (viewMonth === 0) {
      setViewYear((y) => y - 1);
      setViewMonth(11);
    } else {
      setViewMonth((m) => m - 1);
    }
  };

  const goNextMonth = () => {
    if (viewMonth === 11) {
      setViewYear((y) => y + 1);
      setViewMonth(0);
    } else {
      setViewMonth((m) => m + 1);
    }
  };

  return (
    <section
      aria-labelledby="discover-calendar-heading"
      className="bg-light-surface-container-lowest border border-light-outline-variant rounded-2xl p-4 flex flex-col gap-3"
    >
      <div className="flex items-center justify-between gap-2">
        <div className="flex items-center gap-2 min-w-0">
          <span className="w-8 h-8 rounded-xl bg-light-surface-container-low text-light-primary flex items-center justify-center shrink-0">
            <CalendarDays className="w-4 h-4" aria-hidden="true" />
          </span>
          <div className="min-w-0">
            <h2
              id="discover-calendar-heading"
              className="font-title text-[16px] leading-[20px] font-bold text-light-on-surface"
            >
              {monthTitle}
            </h2>
            <p className="font-body text-[12px] leading-[16px] text-light-on-surface-variant tabular-nums">
              {monthEventCount} event{monthEventCount === 1 ? '' : 's'} scheduled
            </p>
          </div>
        </div>

        <div className="flex items-center gap-1 shrink-0">
          <button
            type="button"
            onClick={goPrevMonth}
            aria-label="Previous month"
            className="w-10 h-10 rounded-full border border-light-outline-variant bg-light-surface-container-lowest hover:bg-light-surface-container-low text-light-on-surface flex items-center justify-center cursor-pointer transition-colors"
          >
            <ChevronLeft className="w-4 h-4" aria-hidden="true" />
          </button>
          <button
            type="button"
            onClick={goNextMonth}
            aria-label="Next month"
            className="w-10 h-10 rounded-full border border-light-outline-variant bg-light-surface-container-lowest hover:bg-light-surface-container-low text-light-on-surface flex items-center justify-center cursor-pointer transition-colors"
          >
            <ChevronRight className="w-4 h-4" aria-hidden="true" />
          </button>
        </div>
      </div>

      <div className="grid grid-cols-7 gap-1 text-center" role="row">
        {WEEKDAYS.map((dayName) => (
          <div
            key={dayName}
            className="py-1 font-label text-[11px] font-semibold text-light-on-surface-variant"
          >
            {dayName}
          </div>
        ))}
      </div>

      <div className="grid grid-cols-7 gap-1" role="grid" aria-label={monthTitle}>
        {calendarCells.map((cell, idx) => {
          if (!cell) {
            return <div key={`empty-${idx}`} className="h-10" aria-hidden="true" />;
          }

          const dayEvents = eventsByDate[cell.iso] || [];
          const hasEvents = dayEvents.length > 0;
          const isSelected = selectedDateIso === cell.iso;
          const isToday = cell.iso === TODAY_ISO;
          const isFutureHighlight = isBeyondThisWeek(cell.iso);

          return (
            <button
              key={cell.iso}
              type="button"
              onClick={() => onSelectDate(isSelected ? null : cell.iso)}
              aria-pressed={isSelected}
              aria-label={`${formatFriendlyIsoDate(cell.iso)}${
                hasEvents
                  ? `, ${dayEvents.length} event${dayEvents.length === 1 ? '' : 's'}`
                  : ', no events'
              }`}
              className={`relative h-10 rounded-xl flex flex-col items-center justify-center font-body text-[13px] tabular-nums transition-colors cursor-pointer ${
                isSelected
                  ? 'bg-light-primary text-light-on-primary font-bold'
                  : isToday
                  ? 'border border-light-primary text-light-primary font-bold bg-light-surface-container-lowest hover:bg-light-surface-container-low'
                  : hasEvents
                  ? 'bg-light-surface-container-low text-light-on-surface font-semibold hover:border-light-primary/50 border border-transparent'
                  : 'text-light-on-surface-variant hover:bg-light-surface-container-low/70'
              }`}
            >
              <span className="leading-none">{cell.day}</span>
              {hasEvents && (
                <span className="flex items-center gap-0.5 mt-1" aria-hidden="true">
                  {dayEvents.slice(0, 2).map((ev) => (
                    <span
                      key={ev.id}
                      className={`w-1.5 h-1.5 rounded-full ${
                        isSelected
                          ? 'bg-light-on-primary'
                          : isFutureHighlight
                          ? 'bg-light-secondary'
                          : 'bg-light-primary'
                      }`}
                    />
                  ))}
                </span>
              )}
            </button>
          );
        })}
      </div>

      <div className="pt-2 border-t border-light-outline-variant/60 flex items-center justify-between gap-2 flex-wrap">
        {selectedDateIso ? (
          <>
            <span className="font-body text-[12px] text-light-on-surface font-medium tabular-nums">
              {formatFriendlyIsoDate(selectedDateIso)}
            </span>
            <button
              type="button"
              onClick={() => onSelectDate(null)}
              className="inline-flex items-center gap-1 min-h-[36px] rounded-full bg-light-surface-container-low hover:bg-light-surface-container text-light-primary px-3 py-1.5 font-label text-[12px] font-semibold cursor-pointer transition-colors"
            >
              <X className="w-3.5 h-3.5" aria-hidden="true" />
              <span>All dates</span>
            </button>
          </>
        ) : (
          <>
            <div className="flex items-center gap-3 font-body text-[11px] text-light-on-surface-variant">
              <span className="inline-flex items-center gap-1.5">
                <span className="w-2 h-2 rounded-full bg-light-primary" aria-hidden="true" />
                This week
              </span>
              <span className="inline-flex items-center gap-1.5">
                <span className="w-2 h-2 rounded-full bg-light-secondary" aria-hidden="true" />
                Upcoming
              </span>
            </div>
            {onViewBeyondThisWeek && beyondWeekCount > 0 && (
              <button
                type="button"
                onClick={onViewBeyondThisWeek}
                className="font-label text-[12px] font-semibold text-light-secondary hover:underline cursor-pointer py-1"
              >
                {beyondWeekCount} beyond this week →
              </button>
            )}
          </>
        )}
      </div>
    </section>
  );
};
