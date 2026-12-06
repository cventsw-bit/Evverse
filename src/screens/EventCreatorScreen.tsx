import React, { useMemo, useState } from 'react';
import {
  ArrowLeft,
  Camera,
  Check,
  Copy,
  ImagePlus,
  Link2,
  Pencil,
  Trash2,
  UserPlus,
  Video,
  X,
} from 'lucide-react';
import { AppShell } from '../components/AppShell';
import { SafeImage } from '../components/SafeImage';
import { useEvverse } from '../context/EvverseContext';
import { STITCH_IMAGES } from '../data/seedData';
import { EventCategory } from '../types';

const PRESET_COVERS = [
  { label: 'Paint & Powder', src: STITCH_IMAGES.eventPaintPowder },
  { label: 'Beach Retreat', src: STITCH_IMAGES.eventBeachRetreat },
  { label: 'Street Party', src: STITCH_IMAGES.eventNightMarket },
  { label: 'Steelpan Sunset', src: STITCH_IMAGES.eventSteelpanSunset },
];

export const EventCreatorScreen: React.FC = () => {
  const {
    firebaseUid,
    user,
    events,
    albums,
    photographerInvites,
    goBack,
    navigate,
    updateUser,
    createEvent,
    updateEvent,
    deleteEvent,
    postOrganiserUpdate,
    addOfficialAlbumMedia,
    createPhotographerInvite,
    revokePhotographerInvite,
    approvePhotographerMedia,
    rejectPhotographerMedia,
    showToast,
  } = useEvverse();

  const myEvents = events.filter(
    (e) =>
      e.isMine ||
      e.organiserId === user.evverseId ||
      (Boolean(firebaseUid) && e.organiserUid === firebaseUid && !e.isDemoSeed)
  );

  const [studioMode, setStudioMode] = useState<'organiser' | 'photographer'>(
    'organiser'
  );

  const [editingId, setEditingId] = useState<string | null>(null);
  const [title, setTitle] = useState('');
  const [description, setDescription] = useState('');
  const [dateLabel, setDateLabel] = useState('');
  const [timeRange, setTimeRange] = useState('');
  const [venue, setVenue] = useState('');
  const [price, setPrice] = useState('');
  const [category, setCategory] = useState<EventCategory>('Music');
  const [selectedImage, setSelectedImage] = useState(STITCH_IMAGES.eventPaintPowder);
  const [photoPickerOpen, setPhotoPickerOpen] = useState(false);
  const [subscribeModalOpen, setSubscribeModalOpen] = useState(false);
  const [updateMsg, setUpdateMsg] = useState('');

  // Organiser "Add photos" modal state
  const [uploadEventId, setUploadEventId] = useState<string | null>(null);
  const [mediaSrc, setMediaSrc] = useState(STITCH_IMAGES.eventPaintPowder);
  const [mediaCaption, setMediaCaption] = useState('');
  const [mediaCreditName, setMediaCreditName] = useState(user.name);
  const [mediaInstagram, setMediaInstagram] = useState('');
  const [mediaIsVideo, setMediaIsVideo] = useState(false);
  const [mediaDurationSec, setMediaDurationSec] = useState(25);

  // Organiser "Invite photographer" modal state
  const [inviteEventId, setInviteEventId] = useState<string | null>(null);
  const [invPhotographerName, setInvPhotographerName] = useState('');
  const [invPhotographerId, setInvPhotographerId] = useState('');
  const [invPhotographerIg, setInvPhotographerIg] = useState('');

  // Invited Photographer Portal state
  const [inviteInput, setInviteInput] = useState(
    photographerInvites[0]?.inviteCode || ''
  );
  const [phCreditName, setPhCreditName] = useState(
    photographerInvites[0]?.photographerName || ''
  );
  const [phInstagram, setPhInstagram] = useState(
    photographerInvites[0]?.photographerInstagram || ''
  );
  const [phMediaSrc, setPhMediaSrc] = useState(STITCH_IMAGES.eventSteelpanSunset);
  const [phCaption, setPhCaption] = useState('');
  const [phIsVideo, setPhIsVideo] = useState(false);
  const [phDurationSec, setPhDurationSec] = useState(22);

  const pendingApprovals = useMemo(() => {
    const items: Array<{
      albumId: string;
      eventTitle: string;
      media: (typeof albums)[number]['items'][number];
    }> = [];
    for (const album of albums) {
      for (const media of album.items) {
        if (media.status === 'pending') {
          items.push({ albumId: album.id, eventTitle: album.eventTitle, media });
        }
      }
    }
    return items;
  }, [albums]);

  const matchedInvite = useMemo(() => {
    const cleaned = inviteInput
      .trim()
      .replace(/^https?:\/\/evverse\.app\/photo-invite\//i, '')
      .toUpperCase();
    return photographerInvites.find(
      (inv) => inv.active && inv.inviteCode.toUpperCase() === cleaned
    );
  }, [inviteInput, photographerInvites]);

  const handlePublish = (e: React.FormEvent) => {
    e.preventDefault();
    if (!title.trim()) {
      showToast('Please enter an event title');
      return;
    }
    const payload = {
      title,
      description,
      dateLabel: dateLabel || 'Dec 18',
      timeRange: timeRange || '8:00 PM',
      venue: venue || 'Rodney Bay Marina',
      price: price || 'Free',
      category,
      image: selectedImage,
    };

    if (editingId) {
      updateEvent(editingId, payload);
      setEditingId(null);
    } else {
      createEvent(payload);
    }

    setTitle('');
    setDescription('');
    setDateLabel('');
    setTimeRange('');
    setVenue('');
    setPrice('');
    setCategory('Music');
  };

  const handleStartEdit = (eventId: string) => {
    const ev = events.find((item) => item.id === eventId);
    if (!ev) return;
    setEditingId(ev.id);
    setTitle(ev.title);
    setDescription(ev.description);
    setDateLabel(ev.dateLabel);
    setTimeRange(ev.timeRange);
    setVenue(ev.venue);
    setPrice(ev.price);
    setCategory(ev.category);
    setSelectedImage(ev.image);
    showToast(`Editing "${ev.title}"`);
  };

  const handlePostUpdate = (e: React.FormEvent) => {
    e.preventDefault();
    if (!updateMsg.trim()) return;
    const targetEvent = myEvents[0] || events[0];
    if (!targetEvent) return;
    postOrganiserUpdate(targetEvent.id, updateMsg);
    setUpdateMsg('');
  };

  const handleLocalFilePick = (
    e: React.ChangeEvent<HTMLInputElement>,
    onLoad: (dataUrl: string, isVid: boolean) => void
  ) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const isVid = file.type.startsWith('video/');
    if (isVid) {
      onLoad(STITCH_IMAGES.galleryDj2, true);
      showToast(`Selected clip "${file.name}"`);
      return;
    }
    const reader = new FileReader();
    reader.onload = () => {
      if (typeof reader.result === 'string') {
        onLoad(reader.result, false);
      }
    };
    reader.readAsDataURL(file);
  };

  const handleOrganiserMediaSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!uploadEventId) return;
    const ok = addOfficialAlbumMedia({
      eventId: uploadEventId,
      src: mediaSrc,
      caption: mediaCaption,
      isVideo: mediaIsVideo,
      durationSec: mediaIsVideo ? mediaDurationSec : undefined,
      role: 'organiser',
      photographerName: mediaCreditName || user.name,
      photographerInstagram: mediaInstagram,
    });
    if (ok) {
      setMediaCaption('');
      setUploadEventId(null);
    }
  };

  const handleInviteSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!inviteEventId) return;
    if (!invPhotographerName.trim() && !invPhotographerId.trim()) {
      showToast('Enter a photographer name or Evverse ID');
      return;
    }
    createPhotographerInvite({
      eventId: inviteEventId,
      photographerName: invPhotographerName.trim() || `Photographer (${invPhotographerId.trim()})`,
      photographerInstagram: invPhotographerIg,
      photographerUserId: invPhotographerId,
    });
    setInvPhotographerName('');
    setInvPhotographerId('');
    setInvPhotographerIg('');
  };

  const handlePhotographerUploadSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!matchedInvite) {
      showToast('Enter a valid event invite code or link');
      return;
    }
    const ok = addOfficialAlbumMedia({
      eventId: matchedInvite.eventId,
      src: phMediaSrc,
      caption: phCaption,
      isVideo: phIsVideo,
      durationSec: phIsVideo ? phDurationSec : undefined,
      role: 'photographer',
      photographerName: phCreditName,
      photographerInstagram: phInstagram,
      inviteCode: matchedInvite.inviteCode,
    });
    if (ok) {
      setPhCaption('');
    }
  };

  const uploadEvent = events.find((e) => e.id === uploadEventId);
  const inviteEvent = events.find((e) => e.id === inviteEventId);
  const activeEventInvites = photographerInvites.filter(
    (inv) => inv.eventId === inviteEventId
  );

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
            Event creator
          </h1>
        </div>
      </header>

      <main className="flex-1 px-page-margin pb-10 flex flex-col gap-6">
        <div
          className="grid grid-cols-2 max-w-md bg-light-surface-container-low border border-light-outline-variant rounded-full p-1"
          role="tablist"
          aria-label="Creator mode"
        >
          <button
            type="button"
            role="tab"
            aria-selected={studioMode === 'organiser'}
            onClick={() => setStudioMode('organiser')}
            className={`rounded-full py-2 font-label text-[13px] font-semibold cursor-pointer transition-colors ${
              studioMode === 'organiser'
                ? 'bg-light-primary text-light-on-primary'
                : 'text-light-on-surface-variant'
            }`}
          >
            Organiser
          </button>
          <button
            type="button"
            role="tab"
            aria-selected={studioMode === 'photographer'}
            onClick={() => setStudioMode('photographer')}
            className={`rounded-full py-2 font-label text-[13px] font-semibold cursor-pointer transition-colors ${
              studioMode === 'photographer'
                ? 'bg-light-primary text-light-on-primary'
                : 'text-light-on-surface-variant'
            }`}
          >
            Photographer invite
          </button>
        </div>

        {studioMode === 'photographer' ? (
          <section className="max-w-xl bg-light-surface-container-lowest border border-light-outline-variant rounded-2xl p-5 flex flex-col gap-4">
            <div>
              <h2 className="font-title text-[18px] font-bold text-light-on-surface">
                Invited photographer upload
              </h2>
              <p className="font-body text-[13px] text-light-on-surface-variant mt-0.5">
                Upload only to the single event you were invited to. Uploads stay hidden until the organiser approves them.
              </p>
            </div>

            <div className="flex flex-col gap-1.5">
              <label className="font-label text-[12px] font-semibold text-light-on-surface-variant">
                Invite link or code
              </label>
              <input
                type="text"
                value={inviteInput}
                onChange={(e) => setInviteInput(e.target.value)}
                placeholder="e.g. PH-CS921 or invite link"
                className="w-full bg-light-surface-container-low border border-light-outline-variant rounded-xl px-3.5 py-2.5 font-mono text-[13px] text-light-on-surface focus:border-light-primary focus:outline-none"
              />
              {photographerInvites.length > 0 && (
                <div className="flex items-center gap-1.5 flex-wrap pt-1">
                  <span className="font-body text-[11px] text-light-on-surface-variant">
                    Active invites:
                  </span>
                  {photographerInvites.map((inv) => (
                    <button
                      key={inv.id}
                      type="button"
                      onClick={() => {
                        setInviteInput(inv.inviteCode);
                        setPhCreditName(inv.photographerName);
                        setPhInstagram(inv.photographerInstagram || '');
                      }}
                      className="font-mono text-[11px] font-semibold bg-light-surface-container-low border border-light-outline-variant rounded-full px-2.5 py-1 text-light-primary hover:border-light-primary cursor-pointer"
                    >
                      {inv.inviteCode} · {inv.eventTitle}
                    </button>
                  ))}
                </div>
              )}
            </div>

            {matchedInvite ? (
              <form onSubmit={handlePhotographerUploadSubmit} className="flex flex-col gap-3">
                <div className="bg-light-surface-container-low border border-light-primary/30 rounded-xl p-3 flex items-center justify-between gap-2">
                  <div>
                    <p className="font-label text-[11px] font-semibold text-light-primary">
                      Scoped to single event
                    </p>
                    <p className="font-title text-[15px] font-bold text-light-on-surface">
                      {matchedInvite.eventTitle}
                    </p>
                  </div>
                  <span className="font-mono text-[11px] text-light-on-surface-variant tabular-nums">
                    Max 50 photos · 45s clips
                  </span>
                </div>

                <div>
                  <label className="block font-label text-[12px] font-semibold text-light-on-surface-variant mb-1">
                    Credit name (required)
                  </label>
                  <input
                    type="text"
                    required
                    value={phCreditName}
                    onChange={(e) => setPhCreditName(e.target.value)}
                    placeholder="e.g. Andre Pierre"
                    className="w-full bg-light-surface-container-low border border-light-outline-variant rounded-xl px-3.5 py-2.5 font-body text-[14px] text-light-on-surface focus:border-light-primary focus:outline-none"
                  />
                </div>

                <div>
                  <label className="block font-label text-[12px] font-semibold text-light-on-surface-variant mb-1">
                    Instagram handle (optional)
                  </label>
                  <input
                    type="text"
                    value={phInstagram}
                    onChange={(e) => setPhInstagram(e.target.value)}
                    placeholder="@andrepierrephoto"
                    className="w-full bg-light-surface-container-low border border-light-outline-variant rounded-xl px-3.5 py-2.5 font-body text-[14px] text-light-on-surface focus:border-light-primary focus:outline-none"
                  />
                </div>

                <div>
                  <label className="block font-label text-[12px] font-semibold text-light-on-surface-variant mb-1.5">
                    Select photo or short clip
                  </label>
                  <div className="grid grid-cols-4 gap-2 mb-2">
                    {PRESET_COVERS.map((c) => (
                      <button
                        key={c.label}
                        type="button"
                        onClick={() => {
                          setPhMediaSrc(c.src);
                          setPhIsVideo(false);
                        }}
                        className={`h-16 rounded-xl overflow-hidden border-2 cursor-pointer ${
                          phMediaSrc === c.src && !phIsVideo
                            ? 'border-light-primary'
                            : 'border-light-outline-variant'
                        }`}
                      >
                        <SafeImage
                          src={c.src}
                          alt={c.label}
                          className="w-full h-full object-cover"
                        />
                      </button>
                    ))}
                  </div>
                  <div className="flex items-center gap-2 flex-wrap">
                    <label className="inline-flex items-center gap-1.5 min-h-[38px] rounded-full border border-light-outline-variant bg-light-surface-container-low px-3.5 py-1.5 font-label text-[12px] font-semibold text-light-on-surface cursor-pointer">
                      <ImagePlus className="w-3.5 h-3.5 text-light-primary" aria-hidden="true" />
                      <span>Choose file</span>
                      <input
                        type="file"
                        accept="image/*,video/*"
                        className="sr-only"
                        onChange={(e) =>
                          handleLocalFilePick(e, (url, isVid) => {
                            setPhMediaSrc(url);
                            setPhIsVideo(isVid);
                          })
                        }
                      />
                    </label>
                    <button
                      type="button"
                      onClick={() => setPhIsVideo((v) => !v)}
                      className={`inline-flex items-center gap-1.5 min-h-[38px] rounded-full border px-3.5 py-1.5 font-label text-[12px] font-semibold cursor-pointer ${
                        phIsVideo
                          ? 'bg-light-secondary text-light-on-secondary border-light-secondary'
                          : 'bg-light-surface-container-low border-light-outline-variant text-light-on-surface'
                      }`}
                    >
                      <Video className="w-3.5 h-3.5" aria-hidden="true" />
                      <span>{phIsVideo ? `Clip (${phDurationSec}s)` : 'Mark as video clip'}</span>
                    </button>
                  </div>
                </div>

                <input
                  type="text"
                  value={phCaption}
                  onChange={(e) => setPhCaption(e.target.value)}
                  placeholder="Photo caption..."
                  aria-label="Photo caption"
                  className="w-full bg-light-surface-container-low border border-light-outline-variant rounded-xl px-3.5 py-2.5 font-body text-[14px] text-light-on-surface focus:border-light-primary focus:outline-none"
                />

                <button
                  type="submit"
                  className="w-full min-h-[44px] rounded-full bg-light-primary hover:bg-light-primary-container text-light-on-primary py-3 font-label text-[14px] font-semibold cursor-pointer"
                >
                  Submit for organiser approval
                </button>
              </form>
            ) : (
              <div className="bg-light-surface-container-low border border-light-outline-variant rounded-xl p-4 text-center">
                <p className="font-body text-[13px] text-light-on-surface-variant">
                  Enter an active photographer invite code or generate one from Organiser mode.
                </p>
              </div>
            )}
          </section>
        ) : (
          <div className="flex flex-col gap-6 lg:grid lg:grid-cols-12 lg:items-start">
            <div className="lg:col-span-5 flex flex-col gap-6">
              <section className="bg-light-surface-container-lowest border border-light-outline-variant rounded-2xl p-3 flex items-center justify-between gap-3">
                <div className="flex flex-col gap-0.5">
                  <span className="font-label text-[11px] font-semibold text-light-primary bg-light-surface-container-low border border-light-outline-variant rounded-full px-2.5 py-0.5 self-start">
                    Organiser plan
                  </span>
                  <p className="font-title text-[16px] font-semibold text-light-on-surface mt-1">
                    {user.organiserSubscribed
                      ? 'Organiser Pro · Active'
                      : `Free trial · ${user.trialDaysLeft} days left`}
                  </p>
                  <p className="font-body text-[12px] text-light-on-surface-variant">
                    {user.organiserSubscribed
                      ? 'Unlimited events & instant follower alerts'
                      : 'Subscribe to keep publishing events'}
                  </p>
                </div>
                <button
                  type="button"
                  onClick={() => setSubscribeModalOpen(true)}
                  className="font-label text-[12px] font-semibold bg-light-primary text-light-on-primary rounded-full px-4 py-2 shrink-0 cursor-pointer hover:bg-light-primary-container"
                >
                  {user.organiserSubscribed ? 'Manage' : 'Subscribe'}
                </button>
              </section>

              <section className="flex flex-col gap-2" aria-labelledby="my-events-heading">
                <h2
                  id="my-events-heading"
                  className="font-title text-[16px] font-semibold text-light-on-surface"
                >
                  My events
                </h2>

                {myEvents.length === 0 ? (
                  <div className="bg-light-surface-container-lowest border border-light-outline-variant rounded-2xl p-4 text-center font-body text-[13px] text-light-on-surface-variant">
                    You haven&apos;t published any events yet.
                  </div>
                ) : (
                  myEvents.map((ev) => (
                    <div
                      key={ev.id}
                      className="bg-light-surface-container-lowest border border-light-outline-variant rounded-2xl p-3 flex flex-col gap-3"
                    >
                      <div className="flex items-center justify-between gap-3">
                        <button
                          type="button"
                          onClick={() => navigate('event-detail', { eventId: ev.id })}
                          className="min-w-0 text-left flex-1 cursor-pointer"
                        >
                          <h3 className="font-title text-[16px] font-semibold text-light-on-surface truncate">
                            {ev.title}
                          </h3>
                          <p className="font-body text-[12px] text-light-on-surface-variant tabular-nums truncate">
                            {ev.dateLabel} · {ev.timeRange.split('–')[0].trim()} · {ev.venue}
                          </p>
                        </button>
                        <div className="flex items-center gap-1 shrink-0">
                          <button
                            type="button"
                            onClick={() => handleStartEdit(ev.id)}
                            aria-label={`Edit ${ev.title}`}
                            className="w-9 h-9 rounded-full bg-light-surface-container-low border border-light-outline-variant flex items-center justify-center text-light-on-surface cursor-pointer"
                          >
                            <Pencil className="w-4 h-4" aria-hidden="true" />
                          </button>
                          <button
                            type="button"
                            onClick={() => deleteEvent(ev.id)}
                            aria-label={`Delete ${ev.title}`}
                            className="w-9 h-9 rounded-full bg-light-error-container flex items-center justify-center text-light-error cursor-pointer"
                          >
                            <Trash2 className="w-4 h-4" aria-hidden="true" />
                          </button>
                        </div>
                      </div>

                      <div className="flex items-center gap-2 pt-2 border-t border-light-outline-variant/60">
                        <button
                          type="button"
                          onClick={() => {
                            setUploadEventId(ev.id);
                            setMediaCreditName(user.name);
                            setMediaInstagram('');
                            setMediaCaption('');
                            setMediaIsVideo(false);
                          }}
                          className="flex-1 min-h-[38px] inline-flex items-center justify-center gap-1.5 rounded-full bg-light-primary text-light-on-primary px-3 py-1.5 font-label text-[12px] font-semibold cursor-pointer hover:bg-light-primary-container"
                        >
                          <Camera className="w-3.5 h-3.5" aria-hidden="true" />
                          <span>Add photos</span>
                        </button>
                        <button
                          type="button"
                          onClick={() => setInviteEventId(ev.id)}
                          className="flex-1 min-h-[38px] inline-flex items-center justify-center gap-1.5 rounded-full bg-light-surface-container-low border border-light-outline-variant text-light-on-surface px-3 py-1.5 font-label text-[12px] font-semibold cursor-pointer hover:bg-light-surface-container"
                        >
                          <UserPlus className="w-3.5 h-3.5 text-light-primary" aria-hidden="true" />
                          <span>Invite photographer</span>
                        </button>
                      </div>
                    </div>
                  ))
                )}
              </section>

              {/* Pending Photographer Approvals */}
              {pendingApprovals.length > 0 && (
                <section
                  className="bg-light-surface-container-lowest border border-light-secondary/40 rounded-2xl p-3.5 flex flex-col gap-3"
                  aria-label="Pending photographer uploads"
                >
                  <div className="flex items-center justify-between gap-2">
                    <h2 className="font-title text-[15px] font-bold text-light-on-surface">
                      Pending photographer approvals
                    </h2>
                    <span className="font-mono text-[11px] font-semibold bg-light-secondary text-light-on-secondary rounded-full px-2 py-0.5 tabular-nums">
                      {pendingApprovals.length}
                    </span>
                  </div>

                  {pendingApprovals.map(({ albumId, eventTitle, media }) => (
                    <div
                      key={media.id}
                      className="flex items-center gap-3 p-2 rounded-xl bg-light-surface-container-low border border-light-outline-variant"
                    >
                      <SafeImage
                        src={media.src}
                        alt={media.alt}
                        className="w-14 h-14 rounded-lg object-cover shrink-0"
                      />
                      <div className="flex-1 min-w-0">
                        <p className="font-label text-[12px] font-bold text-light-on-surface truncate">
                          {eventTitle}
                        </p>
                        <p className="font-body text-[11px] text-light-on-surface-variant truncate">
                          By {media.photographerName}
                          {media.photographerInstagram
                            ? ` (@${media.photographerInstagram})`
                            : ''}
                        </p>
                      </div>
                      <div className="flex items-center gap-1 shrink-0">
                        <button
                          type="button"
                          onClick={() => approvePhotographerMedia(albumId, media.id)}
                          aria-label="Approve upload"
                          className="w-9 h-9 rounded-full bg-light-primary text-light-on-primary flex items-center justify-center cursor-pointer"
                        >
                          <Check className="w-4 h-4" aria-hidden="true" />
                        </button>
                        <button
                          type="button"
                          onClick={() => rejectPhotographerMedia(albumId, media.id)}
                          aria-label="Decline upload"
                          className="w-9 h-9 rounded-full bg-light-error-container text-light-error flex items-center justify-center cursor-pointer"
                        >
                          <X className="w-4 h-4" aria-hidden="true" />
                        </button>
                      </div>
                    </div>
                  ))}
                </section>
              )}

              <section
                className="bg-light-surface-container-lowest border border-light-outline-variant rounded-2xl p-3 flex flex-col gap-2"
                aria-labelledby="post-update-heading"
              >
                <h2
                  id="post-update-heading"
                  className="font-title text-[16px] font-semibold text-light-on-surface"
                >
                  Post update
                </h2>
                <p className="font-body text-[12px] text-light-on-surface-variant">
                  Notify followers about time or venue changes
                </p>
                <form onSubmit={handlePostUpdate} className="flex gap-2 pt-1">
                  <input
                    type="text"
                    value={updateMsg}
                    onChange={(e) => setUpdateMsg(e.target.value)}
                    aria-label="Update message"
                    placeholder="e.g. Doors open at 8:30 PM"
                    className="flex-1 bg-light-surface-container-low border border-light-outline-variant rounded-full px-4 py-2 font-body text-[14px] text-light-on-surface placeholder:text-light-on-surface-variant focus:border-light-primary focus:outline-none"
                  />
                  <button
                    type="submit"
                    className="font-label text-[12px] font-semibold bg-light-secondary text-light-on-secondary rounded-full px-4 py-2 shrink-0 cursor-pointer"
                  >
                    Send
                  </button>
                </form>
              </section>
            </div>

            <section
              className="lg:col-span-7 bg-light-surface-container-lowest border border-light-outline-variant rounded-2xl p-4 flex flex-col gap-3"
              aria-labelledby="create-event-heading"
            >
              <div className="flex items-center justify-between">
                <h2
                  id="create-event-heading"
                  className="font-title text-[16px] font-semibold text-light-on-surface"
                >
                  {editingId ? 'Edit event' : 'Create event'}
                </h2>
                {editingId && (
                  <button
                    type="button"
                    onClick={() => {
                      setEditingId(null);
                      setTitle('');
                      setDescription('');
                      setDateLabel('');
                      setTimeRange('');
                      setVenue('');
                      setPrice('');
                    }}
                    className="font-label text-[12px] font-semibold text-light-secondary cursor-pointer"
                  >
                    Cancel edit
                  </button>
                )}
              </div>

              <form onSubmit={handlePublish} className="flex flex-col gap-3">
                <input
                  type="text"
                  value={title}
                  onChange={(e) => setTitle(e.target.value)}
                  aria-label="Event title"
                  placeholder="Event title"
                  className="w-full bg-light-surface-container-low border border-light-outline-variant rounded-xl px-3.5 py-2.5 font-body text-[14px] text-light-on-surface placeholder:text-light-on-surface-variant focus:border-light-primary focus:outline-none"
                />
                <textarea
                  rows={2}
                  value={description}
                  onChange={(e) => setDescription(e.target.value)}
                  aria-label="Description"
                  placeholder="Description"
                  className="w-full bg-light-surface-container-low border border-light-outline-variant rounded-xl px-3.5 py-2.5 font-body text-[14px] text-light-on-surface placeholder:text-light-on-surface-variant focus:border-light-primary focus:outline-none"
                />

                <div className="grid grid-cols-2 gap-2">
                  <input
                    type="text"
                    value={dateLabel}
                    onChange={(e) => setDateLabel(e.target.value)}
                    aria-label="Date"
                    placeholder="Dec 18"
                    className="w-full bg-light-surface-container-low border border-light-outline-variant rounded-xl px-3.5 py-2.5 font-body text-[14px] text-light-on-surface placeholder:text-light-on-surface-variant focus:border-light-primary focus:outline-none"
                  />
                  <input
                    type="text"
                    value={timeRange}
                    onChange={(e) => setTimeRange(e.target.value)}
                    aria-label="Time"
                    placeholder="8:00 PM"
                    className="w-full bg-light-surface-container-low border border-light-outline-variant rounded-xl px-3.5 py-2.5 font-body text-[14px] text-light-on-surface placeholder:text-light-on-surface-variant focus:border-light-primary focus:outline-none"
                  />
                </div>

                <input
                  type="text"
                  value={venue}
                  onChange={(e) => setVenue(e.target.value)}
                  aria-label="Venue"
                  placeholder="Venue (e.g. Rodney Bay Marina)"
                  className="w-full bg-light-surface-container-low border border-light-outline-variant rounded-xl px-3.5 py-2.5 font-body text-[14px] text-light-on-surface placeholder:text-light-on-surface-variant focus:border-light-primary focus:outline-none"
                />

                <div className="grid grid-cols-2 gap-2">
                  <input
                    type="text"
                    value={price}
                    onChange={(e) => setPrice(e.target.value)}
                    aria-label="Price"
                    placeholder="Price (e.g. Free)"
                    className="w-full bg-light-surface-container-low border border-light-outline-variant rounded-xl px-3.5 py-2.5 font-body text-[14px] text-light-on-surface placeholder:text-light-on-surface-variant focus:border-light-primary focus:outline-none"
                  />
                  <select
                    value={category}
                    onChange={(e) => setCategory(e.target.value as EventCategory)}
                    aria-label="Category"
                    className="w-full bg-light-surface-container-low border border-light-outline-variant rounded-xl px-3.5 py-2.5 font-body text-[14px] text-light-on-surface focus:border-light-primary focus:outline-none"
                  >
                    <option value="Music">Music</option>
                    <option value="Nightlife">Nightlife</option>
                    <option value="Beach">Beach</option>
                    <option value="Culture">Culture</option>
                  </select>
                </div>

                <button
                  type="button"
                  onClick={() => setPhotoPickerOpen(true)}
                  className="w-full border border-dashed border-light-outline-variant bg-light-surface-container-low rounded-xl py-3 px-4 flex items-center justify-center gap-2 text-light-on-surface-variant hover:border-light-primary cursor-pointer"
                >
                  <ImagePlus className="w-4 h-4 text-light-primary" aria-hidden="true" />
                  <span className="font-label text-[12px] font-semibold">
                    {selectedImage ? 'Change event photo' : 'Add event photo'}
                  </span>
                </button>

                <button
                  type="submit"
                  className="w-full bg-light-primary hover:bg-light-primary-container text-light-on-primary rounded-full py-3 font-label text-[14px] font-semibold transition-colors cursor-pointer"
                >
                  {editingId ? 'Save event changes' : 'Publish event'}
                </button>
              </form>
            </section>
          </div>
        )}
      </main>

      {/* Organiser Add Photos Modal */}
      {uploadEventId && uploadEvent && (
        <div
          className="fixed inset-0 z-50 bg-black/45 flex items-center justify-center p-4"
          role="dialog"
          aria-modal="true"
          aria-label="Add official photos"
        >
          <div className="w-full max-w-md bg-light-surface-container-lowest border border-light-outline-variant rounded-2xl p-5 flex flex-col gap-4 max-h-[90vh] overflow-y-auto">
            <div className="flex items-start justify-between gap-2">
              <div>
                <h2 className="font-title text-[18px] font-bold text-light-on-surface">
                  Add photos to official album
                </h2>
                <p className="font-body text-[12px] text-light-on-surface-variant">
                  {uploadEvent.title} · Max 50 photos · 45s max clips
                </p>
              </div>
              <button
                type="button"
                onClick={() => setUploadEventId(null)}
                aria-label="Close"
                className="w-9 h-9 rounded-full bg-light-surface-container-low flex items-center justify-center cursor-pointer"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <form onSubmit={handleOrganiserMediaSubmit} className="flex flex-col gap-3">
              <div>
                <label className="block font-label text-[12px] font-semibold text-light-on-surface-variant mb-1">
                  Credit name (required)
                </label>
                <input
                  type="text"
                  required
                  value={mediaCreditName}
                  onChange={(e) => setMediaCreditName(e.target.value)}
                  className="w-full bg-light-surface-container-low border border-light-outline-variant rounded-xl px-3.5 py-2.5 font-body text-[14px] text-light-on-surface focus:border-light-primary focus:outline-none"
                />
              </div>

              <div>
                <label className="block font-label text-[12px] font-semibold text-light-on-surface-variant mb-1">
                  Instagram handle (optional)
                </label>
                <input
                  type="text"
                  value={mediaInstagram}
                  onChange={(e) => setMediaInstagram(e.target.value)}
                  placeholder="@studio.lc"
                  className="w-full bg-light-surface-container-low border border-light-outline-variant rounded-xl px-3.5 py-2.5 font-body text-[14px] text-light-on-surface focus:border-light-primary focus:outline-none"
                />
              </div>

              <div className="grid grid-cols-4 gap-2">
                {PRESET_COVERS.map((c) => (
                  <button
                    key={c.label}
                    type="button"
                    onClick={() => {
                      setMediaSrc(c.src);
                      setMediaIsVideo(false);
                    }}
                    className={`h-16 rounded-xl overflow-hidden border-2 cursor-pointer ${
                      mediaSrc === c.src && !mediaIsVideo
                        ? 'border-light-primary'
                        : 'border-light-outline-variant'
                    }`}
                  >
                    <SafeImage
                      src={c.src}
                      alt={c.label}
                      className="w-full h-full object-cover"
                    />
                  </button>
                ))}
              </div>

              <div className="flex items-center gap-2 flex-wrap">
                <label className="inline-flex items-center gap-1.5 min-h-[38px] rounded-full border border-light-outline-variant bg-light-surface-container-low px-3.5 py-1.5 font-label text-[12px] font-semibold text-light-on-surface cursor-pointer">
                  <ImagePlus className="w-3.5 h-3.5 text-light-primary" aria-hidden="true" />
                  <span>Upload file</span>
                  <input
                    type="file"
                    accept="image/*,video/*"
                    className="sr-only"
                    onChange={(e) =>
                      handleLocalFilePick(e, (url, isVid) => {
                        setMediaSrc(url);
                        setMediaIsVideo(isVid);
                      })
                    }
                  />
                </label>
                <button
                  type="button"
                  onClick={() => setMediaIsVideo((v) => !v)}
                  className={`inline-flex items-center gap-1.5 min-h-[38px] rounded-full border px-3.5 py-1.5 font-label text-[12px] font-semibold cursor-pointer ${
                    mediaIsVideo
                      ? 'bg-light-secondary text-light-on-secondary border-light-secondary'
                      : 'bg-light-surface-container-low border-light-outline-variant text-light-on-surface'
                  }`}
                >
                  <Video className="w-3.5 h-3.5" aria-hidden="true" />
                  <span>{mediaIsVideo ? `Clip (${mediaDurationSec}s)` : 'Video clip'}</span>
                </button>
              </div>

              <input
                type="text"
                value={mediaCaption}
                onChange={(e) => setMediaCaption(e.target.value)}
                placeholder="Caption..."
                aria-label="Caption"
                className="w-full bg-light-surface-container-low border border-light-outline-variant rounded-xl px-3.5 py-2.5 font-body text-[14px] text-light-on-surface focus:border-light-primary focus:outline-none"
              />

              <button
                type="submit"
                className="w-full min-h-[44px] rounded-full bg-light-primary hover:bg-light-primary-container text-light-on-primary py-3 font-label text-[14px] font-semibold cursor-pointer"
              >
                Publish to official album
              </button>
            </form>
          </div>
        </div>
      )}

      {/* Invite Photographer Modal */}
      {inviteEventId && inviteEvent && (
        <div
          className="fixed inset-0 z-50 bg-black/45 flex items-center justify-center p-4"
          role="dialog"
          aria-modal="true"
          aria-label="Invite photographer"
        >
          <div className="w-full max-w-md bg-light-surface-container-lowest border border-light-outline-variant rounded-2xl p-5 flex flex-col gap-4 max-h-[90vh] overflow-y-auto">
            <div className="flex items-start justify-between gap-2">
              <div>
                <h2 className="font-title text-[18px] font-bold text-light-on-surface">
                  Invite photographer
                </h2>
                <p className="font-body text-[12px] text-light-on-surface-variant">
                  Restricted to: {inviteEvent.title}
                </p>
              </div>
              <button
                type="button"
                onClick={() => setInviteEventId(null)}
                aria-label="Close"
                className="w-9 h-9 rounded-full bg-light-surface-container-low flex items-center justify-center cursor-pointer"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <form onSubmit={handleInviteSubmit} className="flex flex-col gap-2.5">
              <input
                type="text"
                value={invPhotographerName}
                onChange={(e) => setInvPhotographerName(e.target.value)}
                placeholder="Credit name (e.g. Andre Pierre)"
                aria-label="Photographer credit name"
                className="w-full bg-light-surface-container-low border border-light-outline-variant rounded-xl px-3.5 py-2.5 font-body text-[13px] text-light-on-surface focus:border-light-primary focus:outline-none"
              />
              <div className="grid grid-cols-2 gap-2">
                <input
                  type="text"
                  value={invPhotographerId}
                  onChange={(e) => setInvPhotographerId(e.target.value)}
                  placeholder="Evverse ID (optional)"
                  aria-label="Photographer Evverse ID"
                  className="w-full bg-light-surface-container-low border border-light-outline-variant rounded-xl px-3.5 py-2.5 font-mono text-[12px] text-light-on-surface focus:border-light-primary focus:outline-none"
                />
                <input
                  type="text"
                  value={invPhotographerIg}
                  onChange={(e) => setInvPhotographerIg(e.target.value)}
                  placeholder="Instagram (optional)"
                  aria-label="Photographer Instagram"
                  className="w-full bg-light-surface-container-low border border-light-outline-variant rounded-xl px-3.5 py-2.5 font-body text-[13px] text-light-on-surface focus:border-light-primary focus:outline-none"
                />
              </div>
              <button
                type="submit"
                className="w-full min-h-[42px] rounded-full bg-light-primary hover:bg-light-primary-container text-light-on-primary py-2.5 font-label text-[13px] font-semibold inline-flex items-center justify-center gap-1.5 cursor-pointer"
              >
                <Link2 className="w-4 h-4" aria-hidden="true" />
                <span>Create single-event invite link</span>
              </button>
            </form>

            {activeEventInvites.length > 0 && (
              <div className="border-t border-light-outline-variant pt-3 flex flex-col gap-2">
                <p className="font-label text-[12px] font-semibold text-light-on-surface-variant">
                  Active invites for this event
                </p>
                {activeEventInvites.map((inv) => (
                  <div
                    key={inv.id}
                    className="bg-light-surface-container-low border border-light-outline-variant rounded-xl p-2.5 flex items-center justify-between gap-2"
                  >
                    <div className="min-w-0">
                      <p className="font-label text-[13px] font-bold text-light-on-surface truncate">
                        {inv.photographerName}
                      </p>
                      <p className="font-mono text-[11px] text-light-primary truncate">
                        {inv.inviteCode}
                      </p>
                    </div>
                    <div className="flex items-center gap-1 shrink-0">
                      <button
                        type="button"
                        onClick={() => {
                          navigator.clipboard?.writeText(inv.inviteLink).catch(() => {});
                          showToast(`Copied invite link (${inv.inviteCode})`);
                        }}
                        aria-label="Copy invite link"
                        className="w-8 h-8 rounded-full bg-light-surface-container-lowest border border-light-outline-variant flex items-center justify-center text-light-on-surface cursor-pointer"
                      >
                        <Copy className="w-3.5 h-3.5" aria-hidden="true" />
                      </button>
                      <button
                        type="button"
                        onClick={() => revokePhotographerInvite(inv.id)}
                        aria-label="Revoke invite"
                        className="w-8 h-8 rounded-full bg-light-error-container text-light-error flex items-center justify-center cursor-pointer"
                      >
                        <Trash2 className="w-3.5 h-3.5" aria-hidden="true" />
                      </button>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>
      )}

      {photoPickerOpen && (
        <div
          className="fixed inset-0 z-50 bg-black/45 flex items-center justify-center p-4"
          role="dialog"
          aria-modal="true"
          aria-label="Choose event photo"
        >
          <div className="w-full max-w-sm bg-light-surface-container-lowest border border-light-outline-variant rounded-2xl p-5 flex flex-col gap-4">
            <div className="flex items-center justify-between">
              <h2 className="font-title text-[16px] font-bold text-light-on-surface">
                Choose cover photo
              </h2>
              <button
                type="button"
                onClick={() => setPhotoPickerOpen(false)}
                aria-label="Close"
                className="w-8 h-8 rounded-full bg-light-surface-container-low flex items-center justify-center cursor-pointer"
              >
                <X className="w-4 h-4" />
              </button>
            </div>
            <div className="grid grid-cols-2 gap-2">
              {PRESET_COVERS.map((c) => (
                <button
                  key={c.label}
                  type="button"
                  onClick={() => {
                    setSelectedImage(c.src);
                    setPhotoPickerOpen(false);
                    showToast(`Selected "${c.label}" cover`);
                  }}
                  className={`rounded-xl overflow-hidden border-2 cursor-pointer text-left ${
                    selectedImage === c.src
                      ? 'border-light-primary'
                      : 'border-light-outline-variant'
                  }`}
                >
                  <SafeImage
                    src={c.src}
                    alt={c.label}
                    className="w-full h-24 object-cover"
                  />
                  <span className="block px-2 py-1.5 font-label text-[11px] font-semibold text-light-on-surface">
                    {c.label}
                  </span>
                </button>
              ))}
            </div>
          </div>
        </div>
      )}

      {subscribeModalOpen && (
        <div
          className="fixed inset-0 z-50 bg-black/45 flex items-center justify-center p-4"
          role="dialog"
          aria-modal="true"
          aria-label="Organiser subscription"
        >
          <div className="w-full max-w-sm bg-light-surface-container-lowest border border-light-outline-variant rounded-2xl p-5 flex flex-col gap-4">
            <h2 className="font-title text-[18px] font-bold text-light-on-surface">
              Evverse Organiser Plan
            </h2>
            <p className="font-body text-[14px] text-light-on-surface-variant">
              Publish unlimited Saint Lucia events, invite official photographers, and feature earlier editions in the Gallery for $29 EC/month after your 14-day free trial.
            </p>
            <div className="flex gap-2">
              <button
                type="button"
                onClick={() => setSubscribeModalOpen(false)}
                className="flex-1 rounded-full border border-light-outline-variant bg-light-surface-container-low py-2.5 font-label text-[13px] font-semibold cursor-pointer"
              >
                Close
              </button>
              <button
                type="button"
                onClick={() => {
                  updateUser({ organiserSubscribed: !user.organiserSubscribed });
                  setSubscribeModalOpen(false);
                  showToast(
                    user.organiserSubscribed
                      ? 'Subscription paused'
                      : 'Organiser Pro plan activated'
                  );
                }}
                className="flex-1 rounded-full bg-light-primary text-light-on-primary py-2.5 font-label text-[13px] font-semibold cursor-pointer"
              >
                {user.organiserSubscribed ? 'Pause plan' : 'Activate plan'}
              </button>
            </div>
          </div>
        </div>
      )}
    </AppShell>
  );
};
