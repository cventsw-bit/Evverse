import React, { useEffect, useState } from 'react';
import { ArrowLeft, Heart, Ticket, User, X } from 'lucide-react';
import { AppShell } from '../components/AppShell';
import { SafeImage } from '../components/SafeImage';
import { useEvverse } from '../context/EvverseContext';

export const ProfileScreen: React.FC = () => {
  const {
    signedIn,
    user,
    events,
    savedIds,
    goingIds,
    purchasedTicketIds,
    currentNav,
    goBack,
    navigate,
    updateUser,
    showToast,
  } = useEvverse();

  const [tab, setTab] = useState<'saved' | 'going'>(
    currentNav.profileTab || 'saved'
  );
  const [editOpen, setEditOpen] = useState(false);
  const [editName, setEditName] = useState(user.name);
  const [editLocation, setEditLocation] = useState(user.location);
  const [editBio, setEditBio] = useState(user.bio);

  useEffect(() => {
    if (currentNav.profileTab) {
      setTab(currentNav.profileTab);
    }
  }, [currentNav.profileTab]);

  const savedEvents = signedIn ? events.filter((e) => savedIds.includes(e.id)) : [];
  const goingEvents = signedIn ? events.filter((e) => goingIds.includes(e.id)) : [];

  const handleSaveProfile = (e: React.FormEvent) => {
    e.preventDefault();
    updateUser({
      name: editName.trim() || user.name,
      location: editLocation.trim() || user.location,
      bio: editBio.trim() || user.bio,
    });
    setEditOpen(false);
    showToast('Profile updated');
  };

  return (
    <AppShell>
      <header className="px-page-margin pt-6 pb-3 flex items-center justify-between gap-3">
        <div className="flex items-center gap-3">
          <button
            type="button"
            onClick={() => goBack('menu')}
            aria-label="Back to menu"
            className="inline-flex items-center justify-center w-10 h-10 rounded-full bg-light-surface-container-lowest border border-light-outline-variant text-light-on-surface cursor-pointer"
          >
            <ArrowLeft className="w-5 h-5" aria-hidden="true" />
          </button>
          <h1 className="font-headline text-[22px] leading-[28px] font-bold text-light-on-surface">
            Profile
          </h1>
        </div>
        {signedIn && (
          <button
            type="button"
            onClick={() => {
              setEditName(user.name);
              setEditLocation(user.location);
              setEditBio(user.bio);
              setEditOpen(true);
            }}
            className="font-label text-[12px] font-semibold text-light-primary bg-light-surface-container-lowest border border-light-outline-variant rounded-full px-3.5 py-2 cursor-pointer hover:bg-light-surface-container-low"
          >
            Edit
          </button>
        )}
      </header>

      <main className="flex-1 px-page-margin pb-10 flex flex-col gap-4">
        {signedIn ? (
          <section className="bg-light-surface-container-lowest border border-light-outline-variant rounded-2xl p-3 flex items-center gap-3">
            <SafeImage
              src={user.avatar}
              alt={user.name}
              className="w-16 h-16 rounded-full object-cover border-2 border-light-primary shrink-0"
            />
            <div className="flex-1 min-w-0 flex flex-col gap-0.5">
              <h2 className="font-title text-[18px] leading-[24px] font-bold text-light-on-surface truncate">
                {user.name}
              </h2>
              <p className="font-body text-[12px] text-light-on-surface-variant truncate">
                {user.location} · {user.bio}
              </p>
              <p className="font-mono text-[11px] font-semibold text-light-primary truncate">
                ID: {user.evverseId}{user.email ? ` · ${user.email}` : ''}
              </p>
            </div>
          </section>
        ) : (
          <section className="bg-light-surface-container-lowest border border-light-outline-variant rounded-2xl p-4 flex items-center justify-between gap-3">
            <div className="flex items-center gap-3 min-w-0">
              <span className="w-14 h-14 rounded-full bg-light-surface-container-low border border-light-outline-variant text-light-on-surface-variant flex items-center justify-center shrink-0">
                <User className="w-6 h-6" aria-hidden="true" />
              </span>
              <div className="min-w-0 flex flex-col gap-0.5">
                <h2 className="font-title text-[18px] leading-[24px] font-bold text-light-on-surface">
                  Guest visitor
                </h2>
                <p className="font-body text-[12px] text-light-on-surface-variant">
                  Sign in to buy tickets and save events
                </p>
              </div>
            </div>
            <button
              type="button"
              onClick={() => navigate('auth')}
              className="rounded-full bg-light-primary hover:bg-light-primary-container text-light-on-primary px-4 py-2 font-label text-[12px] font-semibold shrink-0 cursor-pointer"
            >
              Sign in
            </button>
          </section>
        )}

        <div
          className="grid grid-cols-2 bg-light-surface-container-low border border-light-outline-variant rounded-full p-1"
          role="tablist"
          aria-label="Saved and Going events"
        >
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
        </div>

        {!signedIn ? (
          <div className="bg-light-surface-container-lowest border border-light-outline-variant rounded-2xl p-6 text-center flex flex-col items-center gap-3">
            <Ticket className="w-7 h-7 text-light-primary" aria-hidden="true" />
            <div className="flex flex-col gap-1">
              <p className="font-title text-[16px] font-semibold text-light-on-surface">
                Tickets &amp; saved events require sign in
              </p>
              <p className="font-body text-[13px] text-light-on-surface-variant max-w-xs">
                Sign in to save your favourite Saint Lucia events and keep your purchased passes in one place.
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
        ) : tab === 'saved' ? (
          <section
            className="flex flex-col gap-3 lg:grid lg:grid-cols-2"
            aria-label="Saved events"
          >
            {savedEvents.length === 0 ? (
              <div className="lg:col-span-2 bg-light-surface-container-lowest border border-light-outline-variant rounded-2xl p-6 text-center">
                <p className="font-body text-[14px] text-light-on-surface-variant">
                  No saved events yet. Tap the heart icon on any event in Discover.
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
                    <h3 className="font-title text-[16px] font-semibold text-light-on-surface truncate">
                      {ev.title}
                    </h3>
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
        ) : (
          <section
            className="flex flex-col gap-3 lg:grid lg:grid-cols-2"
            aria-label="Going events"
          >
            {goingEvents.length === 0 ? (
              <div className="lg:col-span-2 bg-light-surface-container-lowest border border-light-outline-variant rounded-2xl p-6 text-center">
                <p className="font-body text-[14px] text-light-on-surface-variant">
                  No RSVPs or tickets yet. Open an event to buy a ticket or tap RSVP Going.
                </p>
              </div>
            ) : (
              goingEvents.map((ev) => {
                const hasTicket = purchasedTicketIds.includes(ev.id);
                return (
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
                      <h3 className="font-title text-[16px] font-semibold text-light-on-surface truncate">
                        {ev.title}
                      </h3>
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
                );
              })
            )}
          </section>
        )}
      </main>

      {editOpen && (
        <div
          className="fixed inset-0 z-50 bg-black/45 flex items-center justify-center p-4"
          role="dialog"
          aria-modal="true"
          aria-label="Edit profile"
        >
          <div className="w-full max-w-sm bg-light-surface-container-lowest border border-light-outline-variant rounded-2xl p-5 flex flex-col gap-4">
            <div className="flex items-center justify-between">
              <h2 className="font-title text-[18px] font-bold text-light-on-surface">
                Edit profile
              </h2>
              <button
                type="button"
                onClick={() => setEditOpen(false)}
                aria-label="Close"
                className="w-9 h-9 rounded-full bg-light-surface-container-low flex items-center justify-center cursor-pointer"
              >
                <X className="w-4 h-4" />
              </button>
            </div>
            <form onSubmit={handleSaveProfile} className="flex flex-col gap-3">
              <input
                type="text"
                value={editName}
                onChange={(e) => setEditName(e.target.value)}
                placeholder="Full name"
                className="w-full rounded-xl border border-light-outline-variant bg-light-surface-container-low px-3.5 py-2.5 text-[14px] text-light-on-surface focus:border-light-primary focus:outline-none"
              />
              <input
                type="text"
                value={editLocation}
                onChange={(e) => setEditLocation(e.target.value)}
                placeholder="Location"
                className="w-full rounded-xl border border-light-outline-variant bg-light-surface-container-low px-3.5 py-2.5 text-[14px] text-light-on-surface focus:border-light-primary focus:outline-none"
              />
              <input
                type="text"
                value={editBio}
                onChange={(e) => setEditBio(e.target.value)}
                placeholder="Interests"
                className="w-full rounded-xl border border-light-outline-variant bg-light-surface-container-low px-3.5 py-2.5 text-[14px] text-light-on-surface focus:border-light-primary focus:outline-none"
              />
              <button
                type="submit"
                className="w-full rounded-full bg-light-primary text-light-on-primary py-3 font-label text-[14px] font-semibold cursor-pointer"
              >
                Save changes
              </button>
            </form>
          </div>
        </div>
      )}
    </AppShell>
  );
};
