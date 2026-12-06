import React, { useEffect, useMemo, useRef, useState } from 'react';
import {
  Bell,
  CalendarDays,
  CalendarX,
  Check,
  ChevronDown,
  Heart,
  ListFilter,
  PartyPopper,
  Search,
  SlidersHorizontal,
} from 'lucide-react';
import { AppShell } from '../components/AppShell';
import { ProfileAvatarMenu } from '../components/ProfileAvatarMenu';
import { SafeImage } from '../components/SafeImage';
import { useEvverse } from '../context/EvverseContext';
import {
  getEventDateIso,
  isBeyondThisWeek,
  isThisWeek,
} from '../utils/eventDates';

const TIME_FILTER_OPTIONS = [
  { id: 'all', label: 'All' },
  { id: 'this-week', label: 'This week' },
  { id: 'beyond-week', label: 'Beyond this week' },
];

const DEFAULT_EVENT_TYPES = ['Nightlife', 'Music', 'Beach', 'Culture'];

const RADII = [5, 15, 30];

export const DiscoverScreen: React.FC = () => {
  const {
    signedIn,
    events,
    savedIds,
    user,
    unreadUpdatesCount,
    navigate,
    toggleSaveEvent,
    updates,
  } = useEvverse();

  const [searchOpen, setSearchOpen] = useState(false);
  const [searchQuery, setSearchQuery] = useState('');
  const [timeFilter, setTimeFilter] = useState<'all' | 'this-week' | 'beyond-week'>('all');
  const [selectedType, setSelectedType] = useState<string>('all');
  const [typeMenuOpen, setTypeMenuOpen] = useState(false);
  const [radiusIdx, setRadiusIdx] = useState(1);
  const typeMenuRef = useRef<HTMLDivElement>(null);

  const maxKm = RADII[radiusIdx];

  useEffect(() => {
    if (!typeMenuOpen) return;
    const handlePointerDown = (e: MouseEvent) => {
      if (typeMenuRef.current && !typeMenuRef.current.contains(e.target as Node)) {
        setTypeMenuOpen(false);
      }
    };
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        setTypeMenuOpen(false);
      }
    };
    document.addEventListener('mousedown', handlePointerDown);
    document.addEventListener('keydown', handleKeyDown);
    return () => {
      document.removeEventListener('mousedown', handlePointerDown);
      document.removeEventListener('keydown', handleKeyDown);
    };
  }, [typeMenuOpen]);

  const eventTypeOptions = useMemo(() => {
    const types = new Set<string>(DEFAULT_EVENT_TYPES);
    events.forEach((ev) => {
      if (ev.category) types.add(ev.category);
    });
    return Array.from(types);
  }, [events]);

  const typeCounts = useMemo(() => {
    const counts: Record<string, number> = {};
    for (const typeName of eventTypeOptions) {
      const key = typeName.toLowerCase();
      counts[typeName] = events.filter(
        (ev) => ev.category.toLowerCase() === key || ev.tags.includes(key)
      ).length;
    }
    return counts;
  }, [events, eventTypeOptions]);

  const followStripItems = useMemo(() => {
    return events
      .filter((ev) => ev.latestUpdate)
      .slice(0, 3)
      .map((ev) => ({
        eventId: ev.id,
        label: ev.latestUpdate?.headline || 'Update',
        title: ev.title,
        sub:
          ev.id === 'rodney-bay-paint-powder'
            ? 'Updated 20 mins ago'
            : ev.latestUpdate?.detail || 'Updated recently',
        isSecondary: ev.id === 'rodney-bay-paint-powder',
      }));
  }, [events]);

  const filteredEvents = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    const typeKey = selectedType.toLowerCase();
    const list = events.filter((ev) => {
      const evIso = getEventDateIso(ev);
      let matchesTime = true;
      if (timeFilter === 'this-week') {
        matchesTime = isThisWeek(evIso);
      } else if (timeFilter === 'beyond-week') {
        matchesTime = isBeyondThisWeek(evIso);
      }

      const matchesType =
        selectedType === 'all' ||
        ev.category.toLowerCase() === typeKey ||
        ev.tags.includes(typeKey);

      const haystack =
        `${ev.title} ${ev.venue} ${ev.venueFull} ${ev.category} ${ev.description} ${ev.dateLabel}`.toLowerCase();
      const matchesQuery = !q || haystack.includes(q);
      const matchesDist = ev.distanceKm <= maxKm;
      return matchesTime && matchesType && matchesQuery && matchesDist;
    });

    return list.sort((a, b) => {
      if (timeFilter === 'beyond-week' || timeFilter === 'this-week') {
        return getEventDateIso(a).localeCompare(getEventDateIso(b));
      }
      return a.distanceKm - b.distanceKm;
    });
  }, [events, timeFilter, selectedType, searchQuery, maxKm]);

  const resetFilters = () => {
    setSearchQuery('');
    setTimeFilter('all');
    setSelectedType('all');
    setTypeMenuOpen(false);
    setRadiusIdx(1);
  };

  const cycleRadius = () => {
    setRadiusIdx((prev) => (prev + 1) % RADII.length);
  };

  const sectionHeading =
    selectedType !== 'all'
      ? `${selectedType} events`
      : timeFilter === 'beyond-week'
      ? 'Beyond this week'
      : timeFilter === 'this-week'
      ? 'Happening this week'
      : 'Near you';

  const featuredEvent = filteredEvents[0];
  const restEvents = filteredEvents.slice(1);

  return (
    <AppShell showBottomNav activeTab="discover">
      <header className="px-page-margin pt-6 pb-3 flex items-center justify-between gap-3">
        <div className="flex items-center gap-2 lg:hidden">
          <span className="w-8 h-8 rounded-full bg-light-primary flex items-center justify-center text-light-on-primary">
            <PartyPopper className="w-4 h-4" aria-hidden="true" />
          </span>
          <h1 className="font-headline text-[22px] leading-[28px] tracking-[-0.2px] font-bold text-light-on-surface">
            Evverse
          </h1>
        </div>
        <div className="hidden lg:flex lg:flex-col">
          <span className="font-label text-[12px] font-semibold text-light-primary">
            {user.location}
          </span>
          <h1 className="font-headline text-[26px] leading-[32px] font-bold text-light-on-surface">
            Discover events
          </h1>
        </div>

        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={() => setSearchOpen((prev) => !prev)}
            aria-expanded={searchOpen}
            aria-label="Search events"
            className="inline-flex items-center justify-center w-10 h-10 bg-light-surface-container-lowest text-light-on-surface border border-light-outline-variant rounded-full hover:bg-light-surface-container-low cursor-pointer"
          >
            <Search className="w-5 h-5" aria-hidden="true" />
          </button>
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

      <main className="flex-1 px-page-margin pb-28 lg:pb-12 flex flex-col gap-6">
        {searchOpen && (
          <div className="flex items-center gap-2">
            <div className="relative flex-1">
              <Search
                className="w-4 h-4 text-light-on-surface-variant absolute left-3.5 top-1/2 -translate-y-1/2"
                aria-hidden="true"
              />
              <input
                type="search"
                autoFocus
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                aria-label="Search events by name or venue"
                placeholder="Search events, venues, or vibes..."
                className="w-full bg-light-surface-container-lowest border border-light-outline-variant rounded-full pl-10 pr-4 py-2.5 font-body text-[14px] text-light-on-surface placeholder:text-light-on-surface-variant focus:border-light-primary focus:outline-none"
              />
            </div>
            <button
              type="button"
              onClick={() => setSearchQuery('')}
              className="font-label text-[12px] font-semibold text-light-primary bg-light-surface-container-lowest border border-light-outline-variant rounded-full px-3.5 py-2.5 shrink-0 cursor-pointer"
            >
              Clear
            </button>
          </div>
        )}

        {/* From events you follow */}
        <section className="flex flex-col gap-2" aria-labelledby="updates-strip-heading">
          <div className="flex items-baseline justify-between">
            <h2
              id="updates-strip-heading"
              className="font-title text-[16px] leading-[22px] font-semibold text-light-on-surface"
            >
              From events you follow
            </h2>
            <span className="font-label text-[12px] font-semibold text-light-primary">
              Within {maxKm} km
            </span>
          </div>

          <div className="flex gap-2 overflow-x-auto pb-1 no-scrollbar lg:grid lg:grid-cols-3">
            {followStripItems.map((item) => (
              <button
                key={item.eventId}
                type="button"
                onClick={() => navigate('event-detail', { eventId: item.eventId })}
                className="w-64 lg:w-auto shrink-0 text-left bg-light-surface-container-lowest border border-light-outline-variant rounded-2xl p-3 flex flex-col gap-1 hover:border-light-primary/50 transition-colors cursor-pointer"
              >
                <span
                  className={`font-label text-[12px] font-semibold ${
                    item.isSecondary ? 'text-light-secondary' : 'text-light-primary'
                  }`}
                >
                  {item.label}
                </span>
                <p className="font-title text-[16px] leading-[22px] font-semibold text-light-on-surface truncate w-full">
                  {item.title}
                </p>
                <span className="font-body text-[12px] leading-[18px] text-light-on-surface-variant truncate w-full">
                  {item.sub}
                </span>
              </button>
            ))}
          </div>
        </section>

        {/* Time Filters & Event Type Filter Button */}
        <div
          className="flex items-center flex-wrap gap-2"
          aria-label="Event filters"
        >
          <div className="flex items-center gap-2" role="tablist" aria-label="Schedule filter">
            {TIME_FILTER_OPTIONS.map((chip) => {
              const isSelected = timeFilter === chip.id;
              return (
                <button
                  key={chip.id}
                  type="button"
                  role="tab"
                  aria-selected={isSelected}
                  onClick={() =>
                    setTimeFilter(chip.id as 'all' | 'this-week' | 'beyond-week')
                  }
                  className={`inline-flex items-center gap-1 min-h-[38px] rounded-full px-4 py-2 font-label text-[12px] leading-[16px] font-semibold shrink-0 transition-colors cursor-pointer whitespace-nowrap ${
                    isSelected
                      ? 'bg-light-primary text-light-on-primary'
                      : 'bg-light-surface-container-lowest text-light-on-surface border border-light-outline-variant hover:bg-light-surface-container-low'
                  }`}
                >
                  <span>{chip.label}</span>
                </button>
              );
            })}
          </div>

          <div className="relative" ref={typeMenuRef}>
            <button
              type="button"
              onClick={() => setTypeMenuOpen((prev) => !prev)}
              aria-haspopup="listbox"
              aria-expanded={typeMenuOpen}
              aria-label="Filter by event type"
              className={`inline-flex items-center gap-1.5 min-h-[38px] rounded-full px-3.5 py-2 font-label text-[12px] leading-[16px] font-semibold shrink-0 transition-colors cursor-pointer whitespace-nowrap ${
                selectedType !== 'all'
                  ? 'bg-light-primary text-light-on-primary border border-light-primary'
                  : 'bg-light-surface-container-lowest text-light-on-surface border border-light-outline-variant hover:bg-light-surface-container-low'
              }`}
            >
              <ListFilter
                className={`w-3.5 h-3.5 ${
                  selectedType !== 'all' ? 'text-light-on-primary' : 'text-light-primary'
                }`}
                aria-hidden="true"
              />
              <span>{selectedType === 'all' ? 'Event type' : selectedType}</span>
              <ChevronDown
                className={`w-3.5 h-3.5 transition-transform ${
                  typeMenuOpen ? 'rotate-180' : ''
                }`}
                aria-hidden="true"
              />
            </button>

            {typeMenuOpen && (
              <div
                role="listbox"
                aria-label="Select event type"
                className="absolute left-0 top-full mt-2 z-30 w-56 bg-light-surface-container-lowest border border-light-outline-variant rounded-2xl p-1.5 shadow-lg flex flex-col gap-0.5"
              >
                <button
                  type="button"
                  role="option"
                  aria-selected={selectedType === 'all'}
                  onClick={() => {
                    setSelectedType('all');
                    setTypeMenuOpen(false);
                  }}
                  className={`w-full min-h-[40px] flex items-center justify-between gap-2 px-3 py-2 rounded-xl font-label text-[13px] font-semibold transition-colors cursor-pointer ${
                    selectedType === 'all'
                      ? 'bg-light-surface-container text-light-primary'
                      : 'text-light-on-surface hover:bg-light-surface-container-low'
                  }`}
                >
                  <span>All event types</span>
                  {selectedType === 'all' ? (
                    <Check className="w-4 h-4 text-light-primary shrink-0" aria-hidden="true" />
                  ) : (
                    <span className="font-mono text-[11px] text-light-on-surface-variant tabular-nums">
                      {events.length}
                    </span>
                  )}
                </button>

                {eventTypeOptions.map((typeName) => {
                  const isActive = selectedType === typeName;
                  return (
                    <button
                      key={typeName}
                      type="button"
                      role="option"
                      aria-selected={isActive}
                      onClick={() => {
                        setSelectedType(typeName);
                        setTypeMenuOpen(false);
                      }}
                      className={`w-full min-h-[40px] flex items-center justify-between gap-2 px-3 py-2 rounded-xl font-label text-[13px] font-semibold transition-colors cursor-pointer ${
                        isActive
                          ? 'bg-light-surface-container text-light-primary'
                          : 'text-light-on-surface hover:bg-light-surface-container-low'
                      }`}
                    >
                      <span>{typeName}</span>
                      {isActive ? (
                        <Check
                          className="w-4 h-4 text-light-primary shrink-0"
                          aria-hidden="true"
                        />
                      ) : (
                        <span className="font-mono text-[11px] text-light-on-surface-variant tabular-nums">
                          {typeCounts[typeName] || 0}
                        </span>
                      )}
                    </button>
                  );
                })}
              </div>
            )}
          </div>

          <button
            type="button"
            onClick={cycleRadius}
            aria-label={`Change search radius, currently ${maxKm} km`}
            className="inline-flex items-center gap-1.5 min-h-[38px] bg-light-surface-container-lowest text-light-on-surface border border-light-outline-variant rounded-full px-3.5 py-2 font-label text-[12px] leading-[16px] font-semibold shrink-0 hover:bg-light-surface-container-low cursor-pointer whitespace-nowrap"
          >
            <SlidersHorizontal className="w-3.5 h-3.5 text-light-primary" aria-hidden="true" />
            <span>{maxKm} km</span>
          </button>
        </div>

        {/* Near you */}
        <section className="flex flex-col gap-3" aria-labelledby="near-you-heading">
          <div className="flex items-center justify-between gap-3">
            <div className="flex items-baseline gap-2 min-w-0">
              <h2
                id="near-you-heading"
                className="font-title text-[18px] leading-[24px] font-bold text-light-on-surface"
              >
                {sectionHeading}
              </h2>
              <span className="font-body text-[12px] text-light-on-surface-variant tabular-nums whitespace-nowrap">
                {filteredEvents.length === events.length &&
                !searchQuery &&
                timeFilter === 'all' &&
                selectedType === 'all'
                  ? 'Sorted by nearest'
                  : `${filteredEvents.length} event${filteredEvents.length === 1 ? '' : 's'}`}
              </span>
            </div>

            <button
              type="button"
              onClick={() => navigate('calendar')}
              className="inline-flex items-center gap-1.5 min-h-[40px] rounded-full bg-light-surface-container-lowest border border-light-outline-variant hover:border-light-primary/60 hover:bg-light-surface-container-low text-light-on-surface px-3.5 py-2 font-label text-[12px] font-semibold transition-colors cursor-pointer shrink-0 whitespace-nowrap"
            >
              <CalendarDays className="w-4 h-4 text-light-primary" aria-hidden="true" />
              <span>Calendar</span>
            </button>
          </div>

          {filteredEvents.length === 0 ? (
            <div className="bg-light-surface-container-lowest border border-light-outline-variant rounded-2xl p-6 text-center flex flex-col items-center gap-2">
              <CalendarX
                className="w-7 h-7 text-light-on-surface-variant"
                aria-hidden="true"
              />
              <p className="font-title text-[16px] font-semibold text-light-on-surface">
                No matching events
              </p>
              <p className="font-body text-[12px] text-light-on-surface-variant">
                Try another keyword, category, or wider distance.
              </p>
              <button
                type="button"
                onClick={resetFilters}
                className="mt-1 font-label text-[12px] font-semibold bg-light-primary text-light-on-primary rounded-full px-4 py-2 cursor-pointer"
              >
                Reset filters
              </button>
            </div>
          ) : (
            <div className="flex flex-col gap-3 lg:grid lg:grid-cols-2 lg:gap-4">
              {featuredEvent && (
                <article className="lg:col-span-2 w-full bg-light-surface-container-lowest border border-light-outline-variant rounded-2xl overflow-hidden p-3 flex flex-col lg:flex-row gap-3 lg:gap-5">
                  <div className="relative w-full lg:w-[46%] h-44 lg:h-60 rounded-xl overflow-hidden bg-light-surface-container shrink-0">
                    <button
                      type="button"
                      onClick={() =>
                        navigate('event-detail', { eventId: featuredEvent.id })
                      }
                      className="block w-full h-full cursor-pointer"
                    >
                      <SafeImage
                        src={featuredEvent.image}
                        alt={featuredEvent.title}
                        className="w-full h-full object-cover"
                      />
                    </button>
                    <button
                      type="button"
                      onClick={() => toggleSaveEvent(featuredEvent.id)}
                      aria-pressed={signedIn && savedIds.includes(featuredEvent.id)}
                      aria-label={`Save ${featuredEvent.title}`}
                      className={`absolute top-3 right-3 w-9 h-9 rounded-full bg-light-surface-container-lowest border border-light-outline-variant flex items-center justify-center cursor-pointer transition-colors ${
                        signedIn && savedIds.includes(featuredEvent.id)
                          ? 'text-light-secondary'
                          : 'text-light-on-surface-variant'
                      }`}
                    >
                      <Heart
                        className="w-4 h-4"
                        fill={
                          signedIn && savedIds.includes(featuredEvent.id)
                            ? 'currentColor'
                            : 'none'
                        }
                        aria-hidden="true"
                      />
                    </button>
                  </div>
                  <button
                    type="button"
                    onClick={() =>
                      navigate('event-detail', { eventId: featuredEvent.id })
                    }
                    className="flex flex-col justify-center text-left gap-1.5 flex-1 cursor-pointer"
                  >
                    <div className="flex items-center justify-between gap-2">
                      <span className="font-mono text-[12px] font-semibold text-light-primary">
                        {featuredEvent.price}
                      </span>
                      <span className="font-body text-[12px] text-light-on-surface-variant">
                        {featuredEvent.category}
                      </span>
                    </div>
                    <h3 className="font-title text-[18px] lg:text-[22px] leading-[24px] lg:leading-[28px] font-bold text-light-on-surface">
                      {featuredEvent.title}
                    </h3>
                    <p className="font-body text-[14px] leading-[20px] text-light-on-surface-variant tabular-nums">
                      {featuredEvent.dateLabel} · {featuredEvent.timeRange.split('–')[0].trim()}
                    </p>
                    <p className="font-body text-[12px] leading-[18px] text-light-on-surface-variant">
                      {featuredEvent.venue} · {featuredEvent.distanceKm} km away
                    </p>
                    <p className="hidden lg:block font-body text-[14px] leading-[20px] text-light-on-surface-variant mt-2 line-clamp-2">
                      {featuredEvent.description}
                    </p>
                  </button>
                </article>
              )}

              {restEvents.map((ev) => {
                const isSaved = signedIn && savedIds.includes(ev.id);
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
                      <h3 className="font-title text-[16px] leading-[22px] font-semibold text-light-on-surface truncate w-full">
                        {ev.title}
                      </h3>
                      <p className="font-body text-[12px] leading-[18px] text-light-on-surface-variant tabular-nums">
                        {ev.dateLabel} · {ev.timeRange.split('–')[0].trim()}
                      </p>
                      <p className="font-body text-[12px] leading-[18px] text-light-on-surface-variant truncate w-full">
                        {ev.venue} · {ev.distanceKm} km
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
