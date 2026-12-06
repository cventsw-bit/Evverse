import React, { useState } from 'react';
import {
  ArrowLeft,
  CheckCircle2,
  Flag,
  ShieldAlert,
  Trash2,
  UserX,
} from 'lucide-react';
import { AppShell } from '../components/AppShell';
import { SafeImage } from '../components/SafeImage';
import { useEvverse } from '../context/EvverseContext';

export const AdminModerationScreen: React.FC = () => {
  const {
    isAdminUser,
    signedIn,
    moderationReports,
    albums,
    goBack,
    navigate,
    adminRemoveMedia,
    adminRemoveAlbum,
    adminDismissReport,
  } = useEvverse();

  const [tab, setTab] = useState<'pending' | 'resolved'>('pending');

  const pendingReports = moderationReports.filter((r) => r.status === 'pending');
  const resolvedReports = moderationReports.filter((r) => r.status !== 'pending');
  const visibleReports = tab === 'pending' ? pendingReports : resolvedReports;

  return (
    <AppShell>
      <header className="px-page-margin pt-6 pb-3 flex items-center gap-3">
        <button
          type="button"
          onClick={() => goBack('menu')}
          aria-label="Back to menu"
          className="inline-flex items-center justify-center w-10 h-10 rounded-full bg-light-surface-container-lowest border border-light-outline-variant text-light-on-surface cursor-pointer"
        >
          <ArrowLeft className="w-5 h-5" aria-hidden="true" />
        </button>
        <div>
          <h1 className="font-headline text-[22px] leading-[28px] font-bold text-light-on-surface">
            Admin review queue
          </h1>
          <p className="font-body text-[12px] text-light-on-surface-variant">
            Removal requests, photo reports &amp; album moderation
          </p>
        </div>
      </header>

      <main className="flex-1 px-page-margin pb-12 flex flex-col gap-6 lg:grid lg:grid-cols-12 lg:items-start">
        {!isAdminUser && (
          <div className="lg:col-span-12 bg-light-surface-container-lowest border border-light-outline-variant rounded-2xl p-3.5 flex items-center justify-between gap-3">
            <p className="font-body text-[12px] text-light-on-surface-variant">
              {signedIn
                ? 'Viewing reports you submitted. Moderation removal actions require an admin Google account.'
                : 'Sign in with an admin Google account to review and moderate reported album items.'}
            </p>
            {!signedIn && (
              <button
                type="button"
                onClick={() => navigate('auth')}
                className="rounded-full bg-light-primary text-light-on-primary px-3.5 py-1.5 font-label text-[12px] font-semibold shrink-0 cursor-pointer"
              >
                Sign in
              </button>
            )}
          </div>
        )}
        <section className="lg:col-span-7 flex flex-col gap-3" aria-label="Review queue">
          <div
            className="grid grid-cols-2 bg-light-surface-container-low border border-light-outline-variant rounded-full p-1"
            role="tablist"
            aria-label="Moderation status"
          >
            <button
              type="button"
              role="tab"
              aria-selected={tab === 'pending'}
              onClick={() => setTab('pending')}
              className={`rounded-full py-2 font-label text-[13px] font-semibold cursor-pointer transition-colors ${
                tab === 'pending'
                  ? 'bg-light-primary text-light-on-primary'
                  : 'text-light-on-surface-variant'
              }`}
            >
              Pending ({pendingReports.length})
            </button>
            <button
              type="button"
              role="tab"
              aria-selected={tab === 'resolved'}
              onClick={() => setTab('resolved')}
              className={`rounded-full py-2 font-label text-[13px] font-semibold cursor-pointer transition-colors ${
                tab === 'resolved'
                  ? 'bg-light-primary text-light-on-primary'
                  : 'text-light-on-surface-variant'
              }`}
            >
              Resolved ({resolvedReports.length})
            </button>
          </div>

          {visibleReports.length === 0 ? (
            <div className="bg-light-surface-container-lowest border border-light-outline-variant rounded-2xl p-6 text-center flex flex-col items-center gap-2">
              <CheckCircle2 className="w-7 h-7 text-light-primary" aria-hidden="true" />
              <p className="font-title text-[16px] font-semibold text-light-on-surface">
                {tab === 'pending' ? 'Queue is clear' : 'No resolved items yet'}
              </p>
              <p className="font-body text-[12px] text-light-on-surface-variant">
                Removal requests and flagged album items appear here for review.
              </p>
            </div>
          ) : (
            visibleReports.map((rep) => (
              <article
                key={rep.id}
                className="bg-light-surface-container-lowest border border-light-outline-variant rounded-2xl p-3.5 flex flex-col gap-3"
              >
                <div className="flex items-start gap-3">
                  <button
                    type="button"
                    onClick={() => navigate('album', { albumId: rep.albumId })}
                    className="shrink-0 cursor-pointer"
                  >
                    <SafeImage
                      src={rep.mediaSrc}
                      alt={rep.mediaAlt}
                      className="w-20 h-20 rounded-xl object-cover border border-light-outline-variant"
                    />
                  </button>
                  <div className="flex-1 min-w-0 flex flex-col gap-1">
                    <div className="flex items-center justify-between gap-2 flex-wrap">
                      <span
                        className={`inline-flex items-center gap-1 rounded-full px-2.5 py-0.5 font-label text-[11px] font-semibold ${
                          rep.type === 'removal_request'
                            ? 'bg-light-secondary-container text-light-on-secondary-container'
                            : 'bg-light-error-container text-light-error'
                        }`}
                      >
                        {rep.type === 'removal_request' ? (
                          <UserX className="w-3 h-3" aria-hidden="true" />
                        ) : (
                          <Flag className="w-3 h-3" aria-hidden="true" />
                        )}
                        <span>
                          {rep.type === 'removal_request'
                            ? 'Removal request'
                            : 'Report'}
                        </span>
                      </span>
                      <span className="font-body text-[11px] text-light-on-surface-variant">
                        {rep.submittedAt}
                      </span>
                    </div>

                    <p className="font-title text-[15px] font-bold text-light-on-surface truncate">
                      {rep.albumTitle}
                    </p>
                    <p className="font-body text-[13px] text-light-on-surface-variant">
                      {rep.reason}
                    </p>
                    <p className="font-mono text-[11px] text-light-on-surface-variant">
                      By {rep.submittedBy}
                    </p>
                  </div>
                </div>

                {rep.status === 'pending' ? (
                  <div className="flex items-center gap-2 pt-2 border-t border-light-outline-variant/60 flex-wrap">
                    <button
                      type="button"
                      onClick={() =>
                        adminRemoveMedia(rep.albumId, rep.mediaId, rep.id)
                      }
                      className="flex-1 min-h-[38px] rounded-full bg-light-error text-white px-3 py-1.5 font-label text-[12px] font-semibold cursor-pointer"
                    >
                      Remove photo
                    </button>
                    <button
                      type="button"
                      onClick={() => adminRemoveAlbum(rep.albumId, rep.id)}
                      className="min-h-[38px] rounded-full border border-light-error text-light-error bg-light-surface-container-lowest px-3 py-1.5 font-label text-[12px] font-semibold cursor-pointer"
                    >
                      Remove album
                    </button>
                    <button
                      type="button"
                      onClick={() => adminDismissReport(rep.id)}
                      className="min-h-[38px] rounded-full border border-light-outline-variant bg-light-surface-container-low text-light-on-surface px-3 py-1.5 font-label text-[12px] font-semibold cursor-pointer"
                    >
                      Dismiss
                    </button>
                  </div>
                ) : (
                  <div className="pt-2 border-t border-light-outline-variant/60 flex items-center justify-between">
                    <span className="font-label text-[12px] font-semibold text-light-on-surface-variant capitalize">
                      Status: {rep.status}
                    </span>
                  </div>
                )}
              </article>
            ))
          )}
        </section>

        <section
          className="lg:col-span-5 bg-light-surface-container-lowest border border-light-outline-variant rounded-2xl p-4 flex flex-col gap-3"
          aria-label="Manage official albums"
        >
          <div className="flex items-center gap-2">
            <ShieldAlert className="w-4 h-4 text-light-primary" aria-hidden="true" />
            <h2 className="font-title text-[16px] font-bold text-light-on-surface">
              Official albums ({albums.length})
            </h2>
          </div>

          <div className="flex flex-col gap-2">
            {albums.map((album) => (
              <div
                key={album.id}
                className="flex items-center justify-between gap-3 p-2.5 rounded-xl bg-light-surface-container-low border border-light-outline-variant"
              >
                <button
                  type="button"
                  onClick={() => navigate('album', { albumId: album.id })}
                  className="flex items-center gap-2.5 min-w-0 flex-1 text-left cursor-pointer"
                >
                  <SafeImage
                    src={album.coverImage}
                    alt={album.eventTitle}
                    className="w-11 h-11 rounded-lg object-cover shrink-0"
                  />
                  <div className="min-w-0">
                    <p className="font-label text-[13px] font-semibold text-light-on-surface truncate">
                      {album.eventTitle}
                    </p>
                    <p className="font-body text-[11px] text-light-on-surface-variant tabular-nums truncate">
                      {album.items.length} items · {album.photographerName}
                    </p>
                  </div>
                </button>
                <button
                  type="button"
                  onClick={() => adminRemoveAlbum(album.id)}
                  aria-label={`Remove album ${album.eventTitle}`}
                  className="w-9 h-9 rounded-full bg-light-error-container text-light-error flex items-center justify-center shrink-0 cursor-pointer"
                >
                  <Trash2 className="w-4 h-4" aria-hidden="true" />
                </button>
              </div>
            ))}
          </div>
        </section>
      </main>
    </AppShell>
  );
};
