import React, { useState } from 'react';
import {
  ArrowLeft,
  Calendar,
  Check,
  Heart,
  MapPin,
  Share2,
  Star,
  ThumbsUp,
  Ticket,
  X,
} from 'lucide-react';
import { AppShell } from '../components/AppShell';
import { SafeImage } from '../components/SafeImage';
import { useEvverse } from '../context/EvverseContext';

export const EventDetailScreen: React.FC = () => {
  const {
    signedIn,
    currentNav,
    events,
    albums,
    savedIds,
    goingIds,
    purchasedTicketIds,
    goBack,
    navigate,
    toggleSaveEvent,
    toggleGoingEvent,
    buyTicket,
    toggleLikeEvent,
    addEventComment,
    openOrganiserChat,
    showToast,
  } = useEvverse();

  const event =
    events.find((e) => e.id === currentNav.eventId) || events[0];

  const earlierEditionAlbums = albums.filter(
    (a) => a.eventId === event?.id && a.isEarlierEdition
  );
  const linkedEditionAlbums =
    earlierEditionAlbums.length > 0
      ? earlierEditionAlbums
      : albums.filter((a) => a.eventId === event?.id);

  const [commentText, setCommentText] = useState('');
  const [selectedRating, setSelectedRating] = useState(5);
  const [ticketModalOpen, setTicketModalOpen] = useState(false);
  const [ticketQty, setTicketQty] = useState(1);

  if (!event) return null;

  const isSaved = signedIn && savedIds.includes(event.id);
  const isGoing = signedIn && goingIds.includes(event.id);
  const hasTicket = signedIn && purchasedTicketIds.includes(event.id);
  const isFreeEvent = event.price.trim().toLowerCase() === 'free';

  const numericPriceMatch = event.price.match(/(\d+(?:\.\d+)?)/);
  const unitPrice = numericPriceMatch ? Number(numericPriceMatch[1]) : 0;
  const totalDisplay = isFreeEvent
    ? 'Free'
    : unitPrice > 0
      ? `EC$ ${(unitPrice * ticketQty).toFixed(0)}`
      : event.price;

  const handleOpenTicketFlow = () => {
    if (!signedIn) {
      buyTicket(event.id, 1);
      return;
    }
    if (hasTicket) {
      navigate('profile', { profileTab: 'going' });
      return;
    }
    setTicketQty(1);
    setTicketModalOpen(true);
  };

  const handleConfirmTicket = (e: React.FormEvent) => {
    e.preventDefault();
    buyTicket(event.id, ticketQty);
    setTicketModalOpen(false);
  };

  const handleShare = async () => {
    const shareText = `${event.title} — ${event.dateLabel} at ${event.venueFull}`;
    try {
      await navigator.clipboard?.writeText(shareText);
    } catch {
      // ignore clipboard restrictions
    }
    showToast('Event details copied to share');
  };

  const handleCommentSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!commentText.trim()) return;
    addEventComment(event.id, commentText, selectedRating);
    setCommentText('');
  };

  return (
    <AppShell>
      <header className="px-page-margin pt-6 pb-3 flex items-center justify-between gap-3">
        <button
          type="button"
          onClick={() => goBack('discover')}
          aria-label="Back to Discover"
          className="inline-flex items-center justify-center w-10 h-10 bg-light-surface-container-lowest text-light-on-surface border border-light-outline-variant rounded-full hover:bg-light-surface-container-low cursor-pointer"
        >
          <ArrowLeft className="w-5 h-5" aria-hidden="true" />
        </button>
        <span className="font-title text-[16px] leading-[22px] font-semibold text-light-on-surface">
          Event details
        </span>
        <div className="flex items-center gap-1.5">
          <button
            type="button"
            onClick={() => toggleSaveEvent(event.id)}
            aria-label={isSaved ? 'Remove from saved' : 'Save event'}
            aria-pressed={isSaved}
            className={`inline-flex items-center justify-center w-10 h-10 bg-light-surface-container-lowest border border-light-outline-variant rounded-full cursor-pointer ${
              isSaved ? 'text-light-secondary' : 'text-light-on-surface'
            }`}
          >
            <Heart
              className="w-5 h-5"
              fill={isSaved ? 'currentColor' : 'none'}
              aria-hidden="true"
            />
          </button>
          <button
            type="button"
            onClick={handleShare}
            aria-label="Share event"
            className="inline-flex items-center justify-center w-10 h-10 bg-light-surface-container-lowest text-light-on-surface border border-light-outline-variant rounded-full hover:bg-light-surface-container-low cursor-pointer"
          >
            <Share2 className="w-5 h-5" aria-hidden="true" />
          </button>
        </div>
      </header>

      <main className="flex-1 px-page-margin pb-20 flex flex-col gap-6">
        <div className="lg:grid lg:grid-cols-12 lg:gap-6 flex flex-col gap-6">
          <div className="lg:col-span-7 flex flex-col gap-6">
            <div className="relative w-full h-52 lg:h-72 rounded-2xl border border-light-outline-variant overflow-hidden bg-light-surface-container">
              <SafeImage
                src={event.image}
                alt={event.title}
                className="w-full h-full object-cover"
              />
            </div>

            <section className="flex flex-col gap-3">
              <div className="flex items-start justify-between gap-3">
                <h1 className="font-headline text-[26px] leading-[32px] tracking-[-0.3px] font-bold text-light-on-surface text-balance">
                  {event.title}
                </h1>
                <span className="bg-light-surface-container-lowest text-light-primary border border-light-primary rounded-full px-3 py-1 font-mono text-[13px] font-semibold tabular-nums shrink-0">
                  {event.price}
                </span>
              </div>

              <div className="flex flex-wrap items-center gap-3">
                <button
                  type="button"
                  onClick={() => toggleLikeEvent(event.id)}
                  aria-pressed={event.likedByMe}
                  className={`inline-flex items-center gap-1.5 border rounded-full px-3 py-1.5 font-label text-[12px] font-semibold cursor-pointer transition-colors ${
                    event.likedByMe
                      ? 'bg-light-primary text-light-on-primary border-light-primary'
                      : 'bg-light-surface-container-lowest border-light-outline-variant text-light-on-surface'
                  }`}
                >
                  <ThumbsUp
                    className={`w-3.5 h-3.5 ${
                      event.likedByMe ? 'text-light-on-primary' : 'text-light-primary'
                    }`}
                    aria-hidden="true"
                  />
                  <span className="tabular-nums">{event.likes} likes</span>
                </button>

                <button
                  type="button"
                  onClick={() => {
                    if (!signedIn) {
                      toggleGoingEvent(event.id);
                      return;
                    }
                    toggleGoingEvent(event.id);
                    showToast(isGoing ? 'Removed from Going' : 'Marked as Going');
                  }}
                  aria-pressed={isGoing}
                  className={`inline-flex items-center gap-1.5 border rounded-full px-3 py-1.5 font-label text-[12px] font-semibold cursor-pointer transition-colors ${
                    isGoing
                      ? 'bg-light-secondary text-light-on-secondary border-light-secondary'
                      : 'bg-light-surface-container-lowest border-light-outline-variant text-light-on-surface'
                  }`}
                >
                  <Check className="w-3.5 h-3.5" aria-hidden="true" />
                  <span>{isGoing ? 'Going' : 'RSVP Going'}</span>
                </button>

                <div className="inline-flex items-center gap-1 text-light-on-surface">
                  <Star
                    className="w-4 h-4 text-warning"
                    fill="currentColor"
                    aria-hidden="true"
                  />
                  <span className="font-label text-[12px] font-semibold tabular-nums">
                    {event.rating} ({event.reviewCount} reviews)
                  </span>
                </div>
              </div>

              <p className="font-body text-[14px] leading-[20px] text-light-on-surface-variant text-pretty max-w-prose">
                {event.description}
              </p>

              <div className="pt-1 flex flex-wrap items-center gap-2.5">
                <button
                  type="button"
                  onClick={handleOpenTicketFlow}
                  className={`inline-flex items-center justify-center gap-2 min-h-[44px] rounded-full px-6 py-3 font-label text-[14px] font-semibold transition-colors cursor-pointer ${
                    hasTicket
                      ? 'bg-light-secondary text-light-on-secondary'
                      : 'bg-light-primary hover:bg-light-primary-container text-light-on-primary'
                  }`}
                >
                  {hasTicket ? (
                    <>
                      <Check className="w-4 h-4" aria-hidden="true" />
                      <span>Ticket confirmed · View in profile</span>
                    </>
                  ) : (
                    <>
                      <Ticket className="w-4 h-4" aria-hidden="true" />
                      <span>
                        {isFreeEvent ? 'Get free pass' : `Buy ticket · ${event.price}`}
                      </span>
                    </>
                  )}
                </button>
              </div>
            </section>
          </div>

          <div className="lg:col-span-5 flex flex-col gap-6">
            <section
              className="bg-light-surface-container-lowest border border-light-outline-variant rounded-2xl p-4 flex flex-col gap-3"
              aria-label="Logistics"
            >
              <div className="flex items-center gap-3">
                <Calendar className="w-4 h-4 text-light-primary shrink-0" aria-hidden="true" />
                <p className="font-body text-[14px] leading-[20px] text-light-on-surface tabular-nums">
                  {event.dateLabel} · {event.timeRange}
                </p>
              </div>
              <div className="flex items-center gap-3">
                <MapPin className="w-4 h-4 text-light-primary shrink-0" aria-hidden="true" />
                <p className="font-body text-[14px] leading-[20px] text-light-on-surface">
                  {event.venueFull}
                </p>
              </div>
              <div className="flex items-center justify-between gap-3 pt-2 border-t border-light-outline-variant">
                <div className="flex items-center gap-2 min-w-0">
                  <span className="w-8 h-8 rounded-full bg-light-secondary-container text-light-on-secondary-container flex items-center justify-center font-label text-[12px] font-semibold shrink-0">
                    {event.organiserInitials}
                  </span>
                  <span className="font-title text-[16px] leading-[22px] font-semibold text-light-on-surface truncate">
                    {event.organiserName}
                  </span>
                </div>
                <button
                  type="button"
                  onClick={() => openOrganiserChat(event)}
                  className="font-label text-[12px] font-semibold text-light-primary hover:underline shrink-0 cursor-pointer"
                >
                  Message organiser
                </button>
              </div>
            </section>

            {event.latestUpdate && (
              <section className="flex flex-col gap-2" aria-labelledby="updates-heading">
                <h2
                  id="updates-heading"
                  className="font-title text-[16px] font-semibold text-light-on-surface"
                >
                  Latest organiser updates
                </h2>
                <div className="bg-light-surface-container-lowest border border-light-outline-variant rounded-2xl p-3 flex flex-col gap-1">
                  <span className="font-label text-[12px] font-semibold text-light-secondary">
                    {event.latestUpdate.headline}
                  </span>
                  <p className="font-body text-[12px] leading-[18px] text-light-on-surface-variant">
                    {event.latestUpdate.detail}
                  </p>
                </div>
              </section>
            )}

            {linkedEditionAlbums.length > 0 && (
              <section className="flex flex-col gap-2" aria-labelledby="past-media-heading">
                <div className="flex items-baseline justify-between">
                  <h2
                    id="past-media-heading"
                    className="font-title text-[16px] font-semibold text-light-on-surface"
                  >
                    Earlier editions
                  </h2>
                  <button
                    type="button"
                    onClick={() => navigate('gallery')}
                    className="font-label text-[12px] font-semibold text-light-primary hover:underline cursor-pointer"
                  >
                    All albums
                  </button>
                </div>
                <div className="flex gap-2.5 overflow-x-auto pb-1 no-scrollbar">
                  {linkedEditionAlbums.map((edAlbum) => {
                    const approvedCount = edAlbum.items.filter(
                      (i) => i.status !== 'pending'
                    ).length;
                    return (
                      <button
                        key={edAlbum.id}
                        type="button"
                        onClick={() => navigate('album', { albumId: edAlbum.id })}
                        className="w-40 shrink-0 text-left bg-light-surface-container-lowest border border-light-outline-variant rounded-2xl overflow-hidden hover:border-light-primary/60 transition-colors cursor-pointer group"
                      >
                        <div className="h-24 w-full overflow-hidden bg-light-surface-container">
                          <SafeImage
                            src={edAlbum.coverImage}
                            alt={edAlbum.eventTitle}
                            className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-200"
                          />
                        </div>
                        <div className="p-2.5 flex flex-col gap-0.5">
                          <span className="font-label text-[12px] font-semibold text-light-on-surface truncate">
                            {edAlbum.editionLabel || edAlbum.dateLabel}
                          </span>
                          <span className="font-body text-[11px] text-light-on-surface-variant tabular-nums">
                            {approvedCount} {approvedCount === 1 ? 'photo' : 'photos'}
                          </span>
                        </div>
                      </button>
                    );
                  })}
                </div>
              </section>
            )}
          </div>
        </div>

        <section className="flex flex-col gap-3" aria-labelledby="reviews-heading">
          <h2
            id="reviews-heading"
            className="font-title text-[16px] font-semibold text-light-on-surface"
          >
            Ratings &amp; comments
          </h2>

          <div className="grid grid-cols-1 lg:grid-cols-2 gap-3">
            {event.comments.map((c) => (
              <div
                key={c.id}
                className="bg-light-surface-container-lowest border border-light-outline-variant rounded-2xl p-3 flex flex-col gap-2"
              >
                <div className="flex items-center justify-between">
                  <span className="font-label text-[14px] font-semibold text-light-on-surface">
                    {c.author}
                  </span>
                  <span className="font-label text-[12px] font-semibold text-light-on-surface-variant tabular-nums">
                    {c.rating.toFixed(1)} ★
                  </span>
                </div>
                <p className="font-body text-[12px] leading-[18px] text-light-on-surface-variant">
                  {c.text}
                </p>
              </div>
            ))}
          </div>

          <form onSubmit={handleCommentSubmit} className="flex flex-col gap-2">
            <div className="flex items-center gap-2">
              <span className="font-label text-[12px] text-light-on-surface-variant">
                Your rating:
              </span>
              {[1, 2, 3, 4, 5].map((star) => (
                <button
                  key={star}
                  type="button"
                  onClick={() => setSelectedRating(star)}
                  aria-label={`Rate ${star} stars`}
                  className="p-0.5 cursor-pointer"
                >
                  <Star
                    className={`w-4 h-4 ${
                      star <= selectedRating
                        ? 'text-warning'
                        : 'text-light-outline-variant'
                    }`}
                    fill={star <= selectedRating ? 'currentColor' : 'none'}
                  />
                </button>
              ))}
            </div>
            <div className="flex items-center gap-2">
              <input
                type="text"
                value={commentText}
                onChange={(e) => setCommentText(e.target.value)}
                placeholder="Add a comment..."
                aria-label="Add a comment"
                className="flex-1 rounded-full border border-light-outline-variant bg-light-surface-container-lowest px-4 py-2.5 text-[12px] text-light-on-surface placeholder:text-light-on-surface-variant focus:border-light-primary focus:outline-none"
              />
              <button
                type="submit"
                className="bg-light-primary text-light-on-primary rounded-full px-5 py-2.5 font-label text-[12px] font-semibold cursor-pointer hover:bg-light-primary-container transition-colors"
              >
                Post
              </button>
            </div>
          </form>
        </section>
      </main>

      {ticketModalOpen && (
        <div
          className="fixed inset-0 z-50 bg-black/45 flex items-center justify-center p-4"
          role="dialog"
          aria-modal="true"
          aria-labelledby="ticket-modal-title"
        >
          <div className="w-full max-w-sm bg-light-surface-container-lowest border border-light-outline-variant rounded-2xl p-5 flex flex-col gap-4 shadow-xl">
            <div className="flex items-start justify-between gap-3">
              <div>
                <h2
                  id="ticket-modal-title"
                  className="font-title text-[18px] font-bold text-light-on-surface"
                >
                  {isFreeEvent ? 'Confirm free pass' : 'Buy ticket'}
                </h2>
                <p className="font-body text-[13px] text-light-on-surface-variant mt-0.5">
                  {event.title}
                </p>
              </div>
              <button
                type="button"
                onClick={() => setTicketModalOpen(false)}
                aria-label="Close ticket checkout"
                className="w-10 h-10 rounded-full bg-light-surface-container-low text-light-on-surface flex items-center justify-center hover:bg-light-surface-container cursor-pointer shrink-0"
              >
                <X className="w-4 h-4" aria-hidden="true" />
              </button>
            </div>

            <form onSubmit={handleConfirmTicket} className="flex flex-col gap-4">
              <div className="bg-light-surface-container-low border border-light-outline-variant rounded-2xl p-3 flex flex-col gap-2">
                <div className="flex items-center justify-between text-[13px]">
                  <span className="text-light-on-surface-variant">Date &amp; time</span>
                  <span className="font-medium text-light-on-surface tabular-nums">
                    {event.dateLabel} · {event.timeRange.split('–')[0].trim()}
                  </span>
                </div>
                <div className="flex items-center justify-between text-[13px]">
                  <span className="text-light-on-surface-variant">Venue</span>
                  <span className="font-medium text-light-on-surface truncate max-w-[190px]">
                    {event.venue}
                  </span>
                </div>
                <div className="flex items-center justify-between text-[13px] pt-2 border-t border-light-outline-variant">
                  <span className="text-light-on-surface-variant">Quantity</span>
                  <div className="flex items-center gap-2">
                    {[1, 2, 3, 4].map((qty) => (
                      <button
                        key={qty}
                        type="button"
                        onClick={() => setTicketQty(qty)}
                        className={`w-8 h-8 rounded-full font-mono text-[12px] font-semibold cursor-pointer transition-colors ${
                          ticketQty === qty
                            ? 'bg-light-primary text-light-on-primary'
                            : 'bg-light-surface-container-lowest border border-light-outline-variant text-light-on-surface'
                        }`}
                      >
                        {qty}
                      </button>
                    ))}
                  </div>
                </div>
                <div className="flex items-center justify-between text-[14px] font-semibold pt-2 border-t border-light-outline-variant">
                  <span className="text-light-on-surface">Total</span>
                  <span className="font-mono text-light-primary tabular-nums">
                    {totalDisplay}
                  </span>
                </div>
              </div>

              <div className="flex items-center gap-2">
                <button
                  type="button"
                  onClick={() => setTicketModalOpen(false)}
                  className="flex-1 min-h-[44px] rounded-full border border-light-outline-variant bg-light-surface-container-low py-2.5 font-label text-[14px] font-semibold text-light-on-surface cursor-pointer"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="flex-1 min-h-[44px] rounded-full bg-light-primary hover:bg-light-primary-container py-2.5 font-label text-[14px] font-semibold text-light-on-primary cursor-pointer"
                >
                  {isFreeEvent ? 'Confirm pass' : 'Confirm purchase'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </AppShell>
  );
};
