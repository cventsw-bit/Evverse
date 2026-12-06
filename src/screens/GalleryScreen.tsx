import React, { useMemo, useState } from 'react';
import { CalendarCheck, Camera, Images, Search } from 'lucide-react';
import { AppShell } from '../components/AppShell';
import { ProfileAvatarMenu } from '../components/ProfileAvatarMenu';
import { SafeImage } from '../components/SafeImage';
import { useEvverse } from '../context/EvverseContext';

type GalleryFilter = 'all' | 'went' | 'Nightlife' | 'Festivals' | 'Music';

const GALLERY_FILTERS: Array<{ id: GalleryFilter; label: string }> = [
  { id: 'all', label: 'All' },
  { id: 'went', label: 'Events I went to' },
  { id: 'Nightlife', label: 'Nightlife' },
  { id: 'Festivals', label: 'Festivals' },
  { id: 'Music', label: 'Music' },
];

export const GalleryScreen: React.FC = () => {
  const { signedIn, albums, goingIds, navigate } = useEvverse();

  const [searchOpen, setSearchOpen] = useState(false);
  const [searchQuery, setSearchQuery] = useState('');
  const [activeFilter, setActiveFilter] = useState<GalleryFilter>('all');

  const filteredAlbums = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    return albums.filter((album) => {
      if (activeFilter === 'went') {
        if (!signedIn || !goingIds.includes(album.eventId)) {
          return false;
        }
      } else if (activeFilter !== 'all') {
        if (album.category !== activeFilter) {
          return false;
        }
      }

      if (!q) return true;
      const haystack =
        `${album.eventTitle} ${album.dateLabel} ${album.venue} ${album.photographerName} ${album.category}`.toLowerCase();
      return haystack.includes(q);
    });
  }, [albums, activeFilter, signedIn, goingIds, searchQuery]);

  return (
    <AppShell showBottomNav activeTab="gallery">
      <header className="px-page-margin pt-6 pb-3 flex items-center justify-between gap-3">
        <h1 className="font-headline text-[26px] leading-[32px] tracking-[-0.3px] font-bold text-light-on-surface">
          Gallery
        </h1>

        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={() => setSearchOpen((prev) => !prev)}
            aria-expanded={searchOpen}
            aria-label="Search official albums"
            className="inline-flex items-center justify-center w-10 h-10 bg-light-surface-container-lowest text-light-on-surface border border-light-outline-variant rounded-full hover:bg-light-surface-container-low cursor-pointer"
          >
            <Search className="w-5 h-5" aria-hidden="true" />
          </button>
          <ProfileAvatarMenu />
        </div>
      </header>

      <main className="flex-1 px-page-margin pb-28 lg:pb-12 flex flex-col gap-5">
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
                aria-label="Search official event albums"
                placeholder="Search albums, events, or photographers..."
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

        {/* Filter Chips */}
        <div
          className="flex items-center gap-2 overflow-x-auto pb-1 no-scrollbar"
          role="tablist"
          aria-label="Official album filters"
        >
          {GALLERY_FILTERS.map((chip) => {
            const isSelected = activeFilter === chip.id;
            return (
              <button
                key={chip.id}
                type="button"
                role="tab"
                aria-selected={isSelected}
                onClick={() => setActiveFilter(chip.id)}
                className={`inline-flex items-center min-h-[38px] rounded-full px-4 py-2 font-label text-[12px] leading-[16px] font-semibold shrink-0 transition-colors cursor-pointer whitespace-nowrap ${
                  isSelected
                    ? 'bg-light-primary text-light-on-primary'
                    : 'bg-light-surface-container-lowest text-light-on-surface border border-light-outline-variant hover:bg-light-surface-container-low'
                }`}
              >
                {chip.label}
              </button>
            );
          })}
        </div>

        {/* Empty states */}
        {activeFilter === 'went' && !signedIn ? (
          <div className="bg-light-surface-container-lowest border border-light-outline-variant rounded-2xl p-6 text-center flex flex-col items-center gap-3">
            <CalendarCheck className="w-7 h-7 text-light-primary" aria-hidden="true" />
            <div className="flex flex-col gap-1">
              <p className="font-title text-[16px] font-semibold text-light-on-surface">
                Sign in to see events you went to
              </p>
              <p className="font-body text-[13px] text-light-on-surface-variant max-w-xs">
                Albums for events you marked as Going in Plans appear here automatically.
              </p>
            </div>
            <button
              type="button"
              onClick={() => navigate('auth')}
              className="rounded-full bg-light-primary hover:bg-light-primary-container text-light-on-primary px-6 py-2.5 font-label text-[13px] font-semibold cursor-pointer"
            >
              Sign in
            </button>
          </div>
        ) : filteredAlbums.length === 0 ? (
          <div className="bg-light-surface-container-lowest border border-light-outline-variant rounded-2xl p-6 text-center flex flex-col items-center gap-2">
            <Images className="w-7 h-7 text-light-on-surface-variant" aria-hidden="true" />
            <p className="font-title text-[16px] font-semibold text-light-on-surface">
              No matching albums
            </p>
            <p className="font-body text-[12px] text-light-on-surface-variant max-w-xs">
              {activeFilter === 'went'
                ? 'Mark events as Going in Plans to unlock their official albums here.'
                : 'Try another filter or search term.'}
            </p>
            <button
              type="button"
              onClick={() => {
                setActiveFilter('all');
                setSearchQuery('');
              }}
              className="mt-1 rounded-full bg-light-primary text-light-on-primary px-4 py-2 font-label text-[12px] font-semibold cursor-pointer"
            >
              Show all albums
            </button>
          </div>
        ) : (
          <section
            className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4"
            aria-label="Official event albums"
          >
            {filteredAlbums.map((album) => {
              const approvedCount = album.items.filter(
                (i) => i.status !== 'pending'
              ).length;
              return (
                <button
                  key={album.id}
                  type="button"
                  onClick={() => navigate('album', { albumId: album.id })}
                  className="text-left bg-light-surface-container-lowest border border-light-outline-variant rounded-2xl overflow-hidden flex flex-col hover:border-light-primary/60 transition-colors cursor-pointer group"
                >
                  <div className="relative w-full h-44 bg-light-surface-container overflow-hidden">
                    <SafeImage
                      src={album.coverImage}
                      alt={album.eventTitle}
                      className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-200"
                    />
                    <span className="absolute top-3 left-3 bg-dark-surface-container-lowest/80 backdrop-blur-sm text-white rounded-full px-2.5 py-1 font-label text-[11px] font-semibold">
                      {album.category}
                    </span>
                    <span className="absolute bottom-3 right-3 bg-dark-surface-container-lowest/80 backdrop-blur-sm text-white rounded-full px-2.5 py-1 font-mono text-[11px] font-semibold tabular-nums">
                      {approvedCount} {approvedCount === 1 ? 'photo' : 'photos'}
                    </span>
                  </div>

                  <div className="p-3.5 flex flex-col gap-1">
                    <h2 className="font-title text-[16px] leading-[22px] font-bold text-light-on-surface truncate">
                      {album.eventTitle}
                    </h2>
                    <p className="font-body text-[12px] leading-[18px] text-light-on-surface-variant tabular-nums">
                      {album.dateLabel} · {approvedCount}{' '}
                      {approvedCount === 1 ? 'photo' : 'photos'}
                    </p>
                    <p className="inline-flex items-center gap-1.5 font-label text-[12px] font-semibold text-light-primary pt-0.5 truncate">
                      <Camera className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
                      <span className="truncate">
                        Photos by {album.photographerName}
                      </span>
                    </p>
                  </div>
                </button>
              );
            })}
          </section>
        )}
      </main>
    </AppShell>
  );
};
