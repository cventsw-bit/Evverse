import React, { useEffect, useMemo, useRef, useState } from 'react';
import {
  ArrowLeft,
  Camera,
  ChevronLeft,
  ChevronRight,
  Download,
  ExternalLink,
  Flag,
  MoreVertical,
  Play,
  Share2,
  UserX,
  X,
} from 'lucide-react';
import { AppShell } from '../components/AppShell';
import { SafeImage } from '../components/SafeImage';
import { useEvverse } from '../context/EvverseContext';

function formatDuration(sec?: number): string {
  const s = sec || 24;
  const mins = Math.floor(s / 60);
  const rem = s % 60;
  return `${mins}:${String(rem).padStart(2, '0')}`;
}

export const AlbumScreen: React.FC = () => {
  const {
    currentNav,
    albums,
    goBack,
    navigate,
    submitMediaReport,
    showToast,
  } = useEvverse();

  const album = albums.find((a) => a.id === currentNav.albumId) || albums[0];

  const approvedItems = useMemo(() => {
    if (!album) return [];
    return album.items.filter((item) => item.status !== 'pending');
  }, [album]);

  const [viewerIndex, setViewerIndex] = useState<number | null>(null);
  const [moreMenuOpen, setMoreMenuOpen] = useState(false);
  const [shareOpen, setShareOpen] = useState(false);
  const [reportType, setReportType] = useState<'removal_request' | 'report' | null>(
    null
  );
  const [reportReason, setReportReason] = useState('');

  const touchStartX = useRef<number | null>(null);

  useEffect(() => {
    if (viewerIndex === null) return;
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        if (reportType) {
          setReportType(null);
        } else if (shareOpen) {
          setShareOpen(false);
        } else if (moreMenuOpen) {
          setMoreMenuOpen(false);
        } else {
          setViewerIndex(null);
        }
      } else if (e.key === 'ArrowRight' && approvedItems.length > 0) {
        setMoreMenuOpen(false);
        setViewerIndex((prev) =>
          prev === null ? null : (prev + 1) % approvedItems.length
        );
      } else if (e.key === 'ArrowLeft' && approvedItems.length > 0) {
        setMoreMenuOpen(false);
        setViewerIndex((prev) =>
          prev === null
            ? null
            : (prev - 1 + approvedItems.length) % approvedItems.length
        );
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [viewerIndex, approvedItems.length, reportType, shareOpen, moreMenuOpen]);

  if (!album) {
    return (
      <AppShell>
        <header className="px-page-margin pt-6 pb-3 flex items-center gap-3">
          <button
            type="button"
            onClick={() => goBack('gallery')}
            aria-label="Back to Gallery"
            className="inline-flex items-center justify-center w-10 h-10 rounded-full bg-light-surface-container-lowest border border-light-outline-variant text-light-on-surface cursor-pointer"
          >
            <ArrowLeft className="w-5 h-5" aria-hidden="true" />
          </button>
          <h1 className="font-headline text-[22px] font-bold text-light-on-surface">
            Album not found
          </h1>
        </header>
      </AppShell>
    );
  }

  const activeItem =
    viewerIndex !== null && approvedItems[viewerIndex]
      ? approvedItems[viewerIndex]
      : null;

  const albumInstagramHandle = (album.photographerInstagram || 'evverse')
    .replace(/^@/, '');
  const itemPhotographerName =
    activeItem?.photographerName || album.photographerName;
  const itemInstagramHandle = (
    activeItem?.photographerInstagram ||
    album.photographerInstagram ||
    'evverse'
  ).replace(/^@/, '');

  const shareText = `${album.eventTitle} ${album.hashtag} — Photos by ${itemPhotographerName} (@${itemInstagramHandle})`;

  const handleTouchStart = (e: React.TouchEvent) => {
    touchStartX.current = e.changedTouches[0]?.clientX ?? null;
  };

  const handleTouchEnd = (e: React.TouchEvent) => {
    if (touchStartX.current === null || approvedItems.length <= 1) return;
    const endX = e.changedTouches[0]?.clientX ?? touchStartX.current;
    const diff = endX - touchStartX.current;
    touchStartX.current = null;
    if (Math.abs(diff) < 45) return;
    setMoreMenuOpen(false);
    if (diff < 0) {
      setViewerIndex((prev) =>
        prev === null ? 0 : (prev + 1) % approvedItems.length
      );
    } else {
      setViewerIndex((prev) =>
        prev === null
          ? 0
          : (prev - 1 + approvedItems.length) % approvedItems.length
      );
    }
  };

  const handleSaveToDevice = async () => {
    if (!activeItem) return;
    try {
      const response = await fetch(activeItem.src);
      const blob = await response.blob();
      const blobUrl = URL.createObjectURL(blob);
      const link = document.createElement('a');
      link.href = blobUrl;
      link.download = `${album.eventTitle
        .toLowerCase()
        .replace(/[^a-z0-9]+/g, '-')}-${activeItem.id}.jpg`;
      document.body.appendChild(link);
      link.click();
      document.body.removeChild(link);
      URL.revokeObjectURL(blobUrl);
    } catch {
      // Fallback notification when browser restricts blob download
    }
    showToast('Saved photo to device');
  };

  const handleSocialShareCopy = (platform: 'Instagram' | 'Facebook') => {
    navigator.clipboard?.writeText(shareText).catch(() => {});
    setShareOpen(false);
    showToast(`Copied caption with ${album.hashtag} for ${platform}`);
  };

  const handleReportSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!activeItem || !reportType) return;
    submitMediaReport({
      albumId: album.id,
      mediaId: activeItem.id,
      type: reportType,
      reason: reportReason,
    });
    setReportReason('');
    setReportType(null);
    setMoreMenuOpen(false);
  };

  return (
    <AppShell>
      <header className="px-page-margin pt-6 pb-3 flex items-center justify-between gap-3">
        <button
          type="button"
          onClick={() => goBack('gallery')}
          aria-label="Back to Gallery"
          className="inline-flex items-center justify-center w-10 h-10 rounded-full bg-light-surface-container-lowest border border-light-outline-variant text-light-on-surface hover:bg-light-surface-container-low cursor-pointer shrink-0"
        >
          <ArrowLeft className="w-5 h-5" aria-hidden="true" />
        </button>

        <button
          type="button"
          onClick={() => navigate('event-detail', { eventId: album.eventId })}
          className="inline-flex items-center gap-1.5 min-h-[40px] rounded-full bg-light-surface-container-lowest border border-light-outline-variant hover:border-light-primary/50 text-light-primary px-3.5 py-2 font-label text-[12px] font-semibold cursor-pointer shrink-0"
        >
          <span>Event details</span>
          <ExternalLink className="w-3.5 h-3.5" aria-hidden="true" />
        </button>
      </header>

      <main className="flex-1 px-page-margin pb-12 flex flex-col gap-5">
        <section className="bg-light-surface-container-lowest border border-light-outline-variant rounded-2xl p-4 flex flex-col gap-2">
          <div className="flex items-start justify-between gap-2">
            <h1 className="font-headline text-[22px] leading-[28px] font-bold text-light-on-surface">
              {album.eventTitle}
            </h1>
            <span className="font-label text-[11px] font-semibold bg-light-surface-container-low border border-light-outline-variant text-light-on-surface rounded-full px-2.5 py-1 shrink-0">
              {album.category}
            </span>
          </div>

          <p className="font-body text-[13px] text-light-on-surface-variant tabular-nums">
            {album.dateLabel} · {album.venue}
          </p>

          <div className="pt-1 flex items-center justify-between gap-3 flex-wrap">
            <a
              href={`https://instagram.com/${albumInstagramHandle}`}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-1.5 font-label text-[13px] font-semibold text-light-primary hover:underline"
            >
              <Camera className="w-4 h-4 shrink-0" aria-hidden="true" />
              <span>Photos by {album.photographerName}</span>
              <ExternalLink className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
            </a>

            <span className="font-mono text-[12px] text-light-on-surface-variant tabular-nums">
              {approvedItems.length}{' '}
              {approvedItems.length === 1 ? 'item' : 'items'}
            </span>
          </div>
        </section>

        {approvedItems.length === 0 ? (
          <div className="bg-light-surface-container-lowest border border-light-outline-variant rounded-2xl p-6 text-center">
            <p className="font-title text-[16px] font-semibold text-light-on-surface">
              No approved photos yet
            </p>
            <p className="font-body text-[13px] text-light-on-surface-variant mt-1">
              Official photos appear here once published or approved by the organiser.
            </p>
          </div>
        ) : (
          <section
            className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 gap-2"
            aria-label="Event album media"
          >
            {approvedItems.map((item, idx) => (
              <button
                key={item.id}
                type="button"
                onClick={() => {
                  setMoreMenuOpen(false);
                  setViewerIndex(idx);
                }}
                className="relative aspect-square rounded-2xl overflow-hidden border border-light-outline-variant bg-light-surface-container cursor-pointer group"
              >
                <SafeImage
                  src={item.src}
                  alt={item.alt}
                  className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-200"
                />
                {item.isVideo && (
                  <span className="absolute bottom-2 right-2 inline-flex items-center gap-1 rounded-full bg-dark-surface-container-lowest/85 text-white px-2 py-1 font-mono text-[11px] font-semibold tabular-nums">
                    <Play className="w-3 h-3 fill-current" aria-hidden="true" />
                    <span>{formatDuration(item.durationSec)}</span>
                  </span>
                )}
              </button>
            ))}
          </section>
        )}
      </main>

      {/* Full-Screen Media Viewer */}
      {activeItem && viewerIndex !== null && (
        <div
          className="fixed inset-0 z-50 bg-black/95 text-white flex flex-col justify-between"
          role="dialog"
          aria-modal="true"
          aria-label={activeItem.alt}
        >
          {/* Top Viewer Bar */}
          <div className="px-4 py-3 flex items-center justify-between gap-3 bg-gradient-to-b from-black/70 to-transparent">
            <div className="min-w-0">
              <p className="font-title text-[14px] font-semibold truncate">
                {album.eventTitle}
              </p>
              <p className="font-mono text-[12px] text-white/75 tabular-nums">
                {viewerIndex + 1} of {approvedItems.length}
              </p>
            </div>

            <div className="flex items-center gap-2 relative">
              <button
                type="button"
                onClick={() => setMoreMenuOpen((prev) => !prev)}
                aria-label="Photo options"
                aria-expanded={moreMenuOpen}
                className="w-10 h-10 rounded-full bg-white/10 hover:bg-white/20 flex items-center justify-center cursor-pointer"
              >
                <MoreVertical className="w-5 h-5" aria-hidden="true" />
              </button>
              <button
                type="button"
                onClick={() => {
                  setMoreMenuOpen(false);
                  setViewerIndex(null);
                }}
                aria-label="Close full-screen viewer"
                className="w-10 h-10 rounded-full bg-white/10 hover:bg-white/20 flex items-center justify-center cursor-pointer"
              >
                <X className="w-5 h-5" aria-hidden="true" />
              </button>

              {moreMenuOpen && (
                <div
                  role="menu"
                  aria-label="Photo moderation options"
                  className="absolute right-12 top-12 z-20 w-56 bg-light-surface-container-lowest text-light-on-surface border border-light-outline-variant rounded-2xl p-1.5 shadow-2xl flex flex-col gap-0.5"
                >
                  <button
                    type="button"
                    role="menuitem"
                    onClick={() => {
                      setMoreMenuOpen(false);
                      setReportReason('');
                      setReportType('removal_request');
                    }}
                    className="w-full min-h-[42px] flex items-center gap-2.5 px-3 py-2 rounded-xl font-label text-[13px] font-semibold text-light-on-surface hover:bg-light-surface-container-low cursor-pointer text-left"
                  >
                    <UserX className="w-4 h-4 text-light-secondary shrink-0" aria-hidden="true" />
                    <span>Request removal</span>
                  </button>
                  <button
                    type="button"
                    role="menuitem"
                    onClick={() => {
                      setMoreMenuOpen(false);
                      setReportReason('');
                      setReportType('report');
                    }}
                    className="w-full min-h-[42px] flex items-center gap-2.5 px-3 py-2 rounded-xl font-label text-[13px] font-semibold text-light-error hover:bg-light-error-container/30 cursor-pointer text-left"
                  >
                    <Flag className="w-4 h-4 shrink-0" aria-hidden="true" />
                    <span>Report</span>
                  </button>
                </div>
              )}
            </div>
          </div>

          {/* Center Swipeable Media */}
          <div
            className="relative flex-1 flex items-center justify-center px-3 overflow-hidden select-none"
            onTouchStart={handleTouchStart}
            onTouchEnd={handleTouchEnd}
          >
            {approvedItems.length > 1 && (
              <button
                type="button"
                onClick={() => {
                  setMoreMenuOpen(false);
                  setViewerIndex(
                    (viewerIndex - 1 + approvedItems.length) %
                      approvedItems.length
                  );
                }}
                aria-label="Previous photo"
                className="hidden sm:flex w-11 h-11 rounded-full bg-white/15 hover:bg-white/25 items-center justify-center absolute left-4 z-10 cursor-pointer"
              >
                <ChevronLeft className="w-6 h-6" aria-hidden="true" />
              </button>
            )}

            <div className="relative max-w-3xl w-full max-h-[68vh] flex items-center justify-center">
              <SafeImage
                src={activeItem.src}
                alt={activeItem.alt}
                className="max-h-[68vh] w-auto max-w-full object-contain rounded-xl"
              />
              {activeItem.isVideo && (
                <div className="absolute inset-0 flex items-center justify-center pointer-events-none">
                  <span className="px-4 py-2 rounded-full bg-black/75 border border-white/20 text-white text-[13px] font-semibold inline-flex items-center gap-2 tabular-nums">
                    <Play className="w-4 h-4 fill-current" aria-hidden="true" />
                    <span>Short video clip · {formatDuration(activeItem.durationSec)}</span>
                  </span>
                </div>
              )}
            </div>

            {approvedItems.length > 1 && (
              <button
                type="button"
                onClick={() => {
                  setMoreMenuOpen(false);
                  setViewerIndex((viewerIndex + 1) % approvedItems.length);
                }}
                aria-label="Next photo"
                className="hidden sm:flex w-11 h-11 rounded-full bg-white/15 hover:bg-white/25 items-center justify-center absolute right-4 z-10 cursor-pointer"
              >
                <ChevronRight className="w-6 h-6" aria-hidden="true" />
              </button>
            )}
          </div>

          {/* Bottom Credit & Actions */}
          <div className="px-4 py-4 bg-gradient-to-t from-black/85 via-black/60 to-transparent flex flex-col gap-3">
            <div className="max-w-3xl w-full mx-auto flex flex-col gap-1">
              <p className="font-body text-[14px] text-white">
                {activeItem.caption}
              </p>
              <a
                href={`https://instagram.com/${itemInstagramHandle}`}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-1.5 font-label text-[12px] font-semibold text-white/85 hover:text-white self-start"
              >
                <Camera className="w-3.5 h-3.5" aria-hidden="true" />
                <span>
                  Photos by {itemPhotographerName} (@{itemInstagramHandle})
                </span>
              </a>
            </div>

            <div className="max-w-3xl w-full mx-auto flex items-center gap-2.5">
              <button
                type="button"
                onClick={() => setShareOpen(true)}
                className="flex-1 min-h-[44px] rounded-full bg-white text-black hover:bg-white/90 px-4 py-2.5 font-label text-[13px] font-semibold inline-flex items-center justify-center gap-2 cursor-pointer"
              >
                <Share2 className="w-4 h-4" aria-hidden="true" />
                <span>Share</span>
              </button>
              <button
                type="button"
                onClick={handleSaveToDevice}
                className="flex-1 min-h-[44px] rounded-full bg-white/15 hover:bg-white/25 border border-white/20 text-white px-4 py-2.5 font-label text-[13px] font-semibold inline-flex items-center justify-center gap-2 cursor-pointer"
              >
                <Download className="w-4 h-4" aria-hidden="true" />
                <span>Save to device</span>
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Share Sheet (Instagram / Facebook with hashtag & credit pre-filled) */}
      {shareOpen && activeItem && (
        <div
          className="fixed inset-0 z-[60] bg-black/60 flex items-center justify-center p-4"
          role="dialog"
          aria-modal="true"
          aria-label="Share photo"
        >
          <div className="w-full max-w-sm bg-light-surface-container-lowest border border-light-outline-variant rounded-2xl p-5 flex flex-col gap-4">
            <div className="flex items-center justify-between">
              <h2 className="font-title text-[18px] font-bold text-light-on-surface">
                Share moment
              </h2>
              <button
                type="button"
                onClick={() => setShareOpen(false)}
                aria-label="Close share dialog"
                className="w-9 h-9 rounded-full bg-light-surface-container-low flex items-center justify-center cursor-pointer"
              >
                <X className="w-4 h-4" aria-hidden="true" />
              </button>
            </div>

            <div className="bg-light-surface-container-low border border-light-outline-variant rounded-xl p-3 font-body text-[13px] text-light-on-surface">
              {shareText}
            </div>

            <div className="flex flex-col gap-2">
              <a
                href={`https://www.instagram.com/`}
                target="_blank"
                rel="noopener noreferrer"
                onClick={() => handleSocialShareCopy('Instagram')}
                className="w-full min-h-[44px] rounded-full bg-light-secondary text-light-on-secondary py-2.5 px-4 font-label text-[13px] font-semibold inline-flex items-center justify-center gap-2 cursor-pointer"
              >
                <span>Open Instagram (credit pre-filled)</span>
                <ExternalLink className="w-4 h-4" aria-hidden="true" />
              </a>
              <a
                href={`https://www.facebook.com/sharer/sharer.php?quote=${encodeURIComponent(
                  shareText
                )}`}
                target="_blank"
                rel="noopener noreferrer"
                onClick={() => handleSocialShareCopy('Facebook')}
                className="w-full min-h-[44px] rounded-full bg-light-primary text-light-on-primary py-2.5 px-4 font-label text-[13px] font-semibold inline-flex items-center justify-center gap-2 cursor-pointer"
              >
                <span>Open Facebook (hashtag &amp; credit)</span>
                <ExternalLink className="w-4 h-4" aria-hidden="true" />
              </a>
            </div>
          </div>
        </div>
      )}

      {/* Request Removal / Report Sheet */}
      {reportType && activeItem && (
        <div
          className="fixed inset-0 z-[60] bg-black/60 flex items-center justify-center p-4"
          role="dialog"
          aria-modal="true"
          aria-label={
            reportType === 'removal_request' ? 'Request removal' : 'Report media'
          }
        >
          <div className="w-full max-w-sm bg-light-surface-container-lowest border border-light-outline-variant rounded-2xl p-5 flex flex-col gap-4">
            <div className="flex items-center justify-between">
              <h2 className="font-title text-[18px] font-bold text-light-on-surface">
                {reportType === 'removal_request'
                  ? 'Request photo removal'
                  : 'Report photo'}
              </h2>
              <button
                type="button"
                onClick={() => setReportType(null)}
                aria-label="Close"
                className="w-9 h-9 rounded-full bg-light-surface-container-low flex items-center justify-center cursor-pointer"
              >
                <X className="w-4 h-4" aria-hidden="true" />
              </button>
            </div>

            <p className="font-body text-[13px] text-light-on-surface-variant">
              {reportType === 'removal_request'
                ? 'If you appear in this photo or clip, let our admin team know and it will be reviewed for removal.'
                : 'Tell our admin team why this photo or video should be reviewed.'}
            </p>

            <form onSubmit={handleReportSubmit} className="flex flex-col gap-3">
              <textarea
                rows={3}
                value={reportReason}
                onChange={(e) => setReportReason(e.target.value)}
                placeholder={
                  reportType === 'removal_request'
                    ? 'Optional note (e.g. I am in the front row on the left)...'
                    : 'Reason for reporting...'
                }
                aria-label="Details for admin review"
                className="w-full rounded-xl border border-light-outline-variant bg-light-surface-container-low px-3.5 py-2.5 font-body text-[13px] text-light-on-surface focus:border-light-primary focus:outline-none"
              />
              <div className="flex gap-2">
                <button
                  type="button"
                  onClick={() => setReportType(null)}
                  className="flex-1 min-h-[42px] rounded-full border border-light-outline-variant bg-light-surface-container-low font-label text-[13px] font-semibold text-light-on-surface cursor-pointer"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="flex-1 min-h-[42px] rounded-full bg-light-primary text-light-on-primary font-label text-[13px] font-semibold cursor-pointer"
                >
                  Submit to admin
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </AppShell>
  );
};
