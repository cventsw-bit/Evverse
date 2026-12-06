import { User } from 'firebase/auth';
import {
  collection,
  deleteDoc,
  doc,
  getDoc,
  getDocs,
  limit,
  query,
  serverTimestamp,
  setDoc,
  updateDoc,
  where,
  writeBatch,
} from 'firebase/firestore';
import {
  BLUEPRINT_LIMITS,
  compressDataUrlForFirestore,
  db,
  handleFirestoreError,
  OperationType,
  sanitizeDocId,
  sanitizeStr,
} from '../firebase';
import {
  INITIAL_BLOCKED_USERS,
  INITIAL_CHAT_REQUESTS,
  INITIAL_CHAT_THREADS,
  INITIAL_EVENTS,
  INITIAL_GALLERY_ALBUMS,
  INITIAL_MODERATION_REPORTS,
  INITIAL_PHOTOGRAPHER_INVITES,
  INITIAL_UPDATES,
  INITIAL_USER,
  STITCH_IMAGES,
} from '../data/seedData';
import {
  EventCategory,
  EventItem,
  GalleryAlbum,
  UserProfile,
} from '../types';

export function generateEvverseId(): string {
  const chars = 'ABCDEFGHJKLMNPQRSTUVWXYZ23456789';
  let suffix = '';
  for (let i = 0; i < 5; i++) {
    suffix += chars[Math.floor(Math.random() * chars.length)];
  }
  return `EV-${suffix}`;
}

export async function ensureUserAccountInitialized(
  fbUser: User,
  locationAccessOverride?: boolean
): Promise<UserProfile> {
  const profilePath = `userProfiles/${fbUser.uid}`;
  const privatePath = `userProfiles/${fbUser.uid}/private/info`;
  const profileRef = doc(db, 'userProfiles', fbUser.uid);
  const privateRef = doc(db, 'userProfiles', fbUser.uid, 'private', 'info');

  let existingSnap;
  try {
    existingSnap = await getDoc(profileRef);
  } catch (error) {
    handleFirestoreError(error, OperationType.GET, profilePath);
  }

  const googleEmail = sanitizeStr(fbUser.email, BLUEPRINT_LIMITS.emailMax, '');
  const googleName = sanitizeStr(
    fbUser.displayName || googleEmail.split('@')[0] || 'Evverse Member',
    BLUEPRINT_LIMITS.userNameMax,
    'Evverse Member'
  );
  const googleAvatar = sanitizeStr(
    fbUser.photoURL || STITCH_IMAGES.avatarMaya,
    BLUEPRINT_LIMITS.avatarMax,
    STITCH_IMAGES.avatarMaya
  );

  if (existingSnap && existingSnap.exists()) {
    const data = existingSnap.data();
    const updates: Record<string, unknown> = {};
    if (
      typeof locationAccessOverride === 'boolean' &&
      data.locationAccess !== locationAccessOverride
    ) {
      updates.locationAccess = locationAccessOverride;
    }
    if (fbUser.photoURL && data.avatar === STITCH_IMAGES.avatarMaya) {
      updates.avatar = googleAvatar;
    }
    if (Object.keys(updates).length > 0) {
      try {
        await updateDoc(profileRef, {
          ...updates,
          updatedAt: serverTimestamp(),
        });
      } catch (error) {
        handleFirestoreError(error, OperationType.UPDATE, profilePath);
      }
    }

    try {
      const privSnap = await getDoc(privateRef);
      if (!privSnap.exists()) {
        await setDoc(privateRef, {
          uid: fbUser.uid,
          email: googleEmail,
          updatedAt: serverTimestamp(),
        });
      } else if (googleEmail && privSnap.data().email !== googleEmail) {
        await updateDoc(privateRef, {
          email: googleEmail,
          updatedAt: serverTimestamp(),
        });
      }
    } catch (error) {
      handleFirestoreError(error, OperationType.WRITE, privatePath);
    }

    return {
      name: String(data.name || googleName),
      bio: String(data.bio ?? INITIAL_USER.bio),
      location: String(data.location ?? INITIAL_USER.location),
      evverseId: String(data.evverseId || generateEvverseId()),
      avatar: String(updates.avatar || data.avatar || googleAvatar),
      email: googleEmail,
      locationAccess:
        typeof locationAccessOverride === 'boolean'
          ? locationAccessOverride
          : Boolean(data.locationAccess),
      pushNotifications: Boolean(data.pushNotifications ?? true),
      geofencedAlerts: Boolean(data.geofencedAlerts ?? true),
      organiserSubscribed: Boolean(data.organiserSubscribed ?? false),
      trialDaysLeft:
        typeof data.trialDaysLeft === 'number' ? data.trialDaysLeft : 14,
    };
  }

  const newEvverseId = generateEvverseId();
  const initialProfile: UserProfile = {
    name: googleName,
    bio: INITIAL_USER.bio,
    location: INITIAL_USER.location,
    evverseId: newEvverseId,
    avatar: googleAvatar,
    email: googleEmail,
    locationAccess: locationAccessOverride ?? true,
    pushNotifications: true,
    geofencedAlerts: true,
    organiserSubscribed: false,
    trialDaysLeft: 14,
  };

  try {
    await setDoc(profileRef, {
      uid: fbUser.uid,
      name: initialProfile.name,
      bio: sanitizeStr(initialProfile.bio, BLUEPRINT_LIMITS.userBioMax),
      location: sanitizeStr(initialProfile.location, BLUEPRINT_LIMITS.userLocationMax),
      evverseId: initialProfile.evverseId,
      avatar: initialProfile.avatar,
      locationAccess: initialProfile.locationAccess,
      pushNotifications: initialProfile.pushNotifications,
      geofencedAlerts: initialProfile.geofencedAlerts,
      organiserSubscribed: initialProfile.organiserSubscribed,
      trialDaysLeft: initialProfile.trialDaysLeft,
      savedIds: [],
      goingIds: [],
      purchasedTicketIds: [],
      createdAt: serverTimestamp(),
      updatedAt: serverTimestamp(),
    });
  } catch (error) {
    handleFirestoreError(error, OperationType.CREATE, profilePath);
  }

  try {
    await setDoc(privateRef, {
      uid: fbUser.uid,
      email: googleEmail,
      updatedAt: serverTimestamp(),
    });
  } catch (error) {
    handleFirestoreError(error, OperationType.CREATE, privatePath);
  }

  // Seed initial QR chat threads, requests, and blocked list for the new user
  try {
    for (const thread of INITIAL_CHAT_THREADS) {
      const tRef = doc(db, 'userProfiles', fbUser.uid, 'chatThreads', thread.id);
      await setDoc(tRef, {
        id: sanitizeDocId(thread.id),
        ownerUid: fbUser.uid,
        name: sanitizeStr(thread.name, 80, 'Friend'),
        initials: sanitizeStr(thread.initials, 4, 'EV'),
        evverseId: sanitizeStr(thread.evverseId, 20, 'EV-00000'),
        avatarBg: thread.avatarBg,
        lastMessage: sanitizeStr(thread.lastMessage, 500, ''),
        lastTime: sanitizeStr(thread.lastTime, 30, 'Now'),
        unreadCount: thread.unreadCount,
        muted: thread.muted,
        connectedNote: sanitizeStr(thread.connectedNote, 160, ''),
        createdAt: serverTimestamp(),
        updatedAt: serverTimestamp(),
      });
      for (const msg of thread.messages) {
        const mRef = doc(
          db,
          'userProfiles',
          fbUser.uid,
          'chatThreads',
          thread.id,
          'messages',
          msg.id
        );
        await setDoc(mRef, {
          id: sanitizeDocId(msg.id),
          threadId: sanitizeDocId(thread.id),
          ownerUid: fbUser.uid,
          sender: msg.sender,
          text: sanitizeStr(msg.text, BLUEPRINT_LIMITS.messageMax, 'Hi!'),
          time: sanitizeStr(msg.time, 30, 'Now'),
          createdAt: serverTimestamp(),
        });
      }
    }

    for (const req of INITIAL_CHAT_REQUESTS) {
      const rRef = doc(db, 'userProfiles', fbUser.uid, 'chatRequests', req.id);
      await setDoc(rRef, {
        id: sanitizeDocId(req.id),
        ownerUid: fbUser.uid,
        name: sanitizeStr(req.name, 80, 'Attendee'),
        initials: sanitizeStr(req.initials, 4, 'EV'),
        evverseId: sanitizeStr(req.evverseId, 20, 'EV-00000'),
        timeAgo: sanitizeStr(req.timeAgo, 80, 'Just now'),
        createdAt: serverTimestamp(),
      });
    }

    for (const blk of INITIAL_BLOCKED_USERS) {
      const bRef = doc(db, 'userProfiles', fbUser.uid, 'blockedUsers', blk.id);
      await setDoc(bRef, {
        id: sanitizeDocId(blk.id),
        ownerUid: fbUser.uid,
        name: sanitizeStr(blk.name, 80, 'User'),
        initials: sanitizeStr(blk.initials, 4, 'EV'),
        blockedDate: sanitizeStr(blk.blockedDate, 40, 'Blocked'),
        createdAt: serverTimestamp(),
      });
    }
  } catch (error) {
    handleFirestoreError(error, OperationType.WRITE, `${profilePath}/chatThreads`);
  }

  return initialProfile;
}

export async function seedPublicCatalogIfNeeded(uid: string): Promise<void> {
  try {
    const existingEvents = await getDocs(
      query(collection(db, 'events'), where('visibility', '==', 'public'), limit(1))
    );
    if (!existingEvents.empty) return;
  } catch (error) {
    handleFirestoreError(error, OperationType.LIST, 'events');
  }

  try {
    // 1. Seed events and initial comments
    for (const ev of INITIAL_EVENTS) {
      const evId = sanitizeDocId(ev.id);
      const evRef = doc(db, 'events', evId);
      await setDoc(evRef, {
        id: evId,
        title: sanitizeStr(ev.title, BLUEPRINT_LIMITS.eventTitleMax, 'Event'),
        description: sanitizeStr(ev.description, BLUEPRINT_LIMITS.eventDescMax, 'Event in Saint Lucia'),
        dateLabel: sanitizeStr(ev.dateLabel, 40, 'Dec 2026'),
        dateIso: sanitizeStr(ev.dateIso, 20, '2026-12-05'),
        timeRange: sanitizeStr(ev.timeRange, 40, '8:00 PM'),
        venue: sanitizeStr(ev.venue, 100, 'Saint Lucia'),
        venueFull: sanitizeStr(ev.venueFull, 160, 'Saint Lucia'),
        distanceKm: ev.distanceKm,
        price: sanitizeStr(ev.price, 30, 'Free'),
        category: ev.category,
        tags: (ev.tags || []).slice(0, BLUEPRINT_LIMITS.tagListMax),
        image: sanitizeStr(ev.image, BLUEPRINT_LIMITS.eventImageMax, STITCH_IMAGES.eventPaintPowder),
        likes: ev.likes,
        rating: ev.rating,
        reviewCount: ev.reviewCount,
        organiserUid: uid,
        organiserName: sanitizeStr(ev.organiserName, 80, 'Organiser'),
        organiserInitials: sanitizeStr(ev.organiserInitials, 4, 'EV'),
        organiserId: sanitizeStr(ev.organiserId, 20, 'EV-00000'),
        organiserThreadId: sanitizeStr(ev.organiserThreadId, 80, `thread-${evId}`),
        visibility: 'public',
        isDemoSeed: !ev.isMine,
        latestHeadline: sanitizeStr(ev.latestUpdate?.headline, 120, ''),
        latestDetail: sanitizeStr(ev.latestUpdate?.detail, 300, ''),
        createdAt: serverTimestamp(),
        updatedAt: serverTimestamp(),
      });

      for (const comment of ev.comments) {
        const cId = sanitizeDocId(comment.id);
        await setDoc(doc(db, 'events', evId, 'comments', cId), {
          id: cId,
          eventId: evId,
          authorUid: uid,
          author: sanitizeStr(comment.author, 80, 'Attendee'),
          rating: comment.rating,
          text: sanitizeStr(comment.text, BLUEPRINT_LIMITS.commentTextMax, 'Great event'),
          createdAtLabel: sanitizeStr(comment.createdAt, 40, 'Recently'),
          createdAt: serverTimestamp(),
        });
      }
    }

    // 2. Seed albums and approved media subcollection items
    for (const album of INITIAL_GALLERY_ALBUMS) {
      const albumId = sanitizeDocId(album.id);
      const evId = sanitizeDocId(album.eventId);
      await setDoc(doc(db, 'albums', albumId), {
        id: albumId,
        eventId: evId,
        eventTitle: sanitizeStr(album.eventTitle, 120, 'Official Album'),
        dateLabel: sanitizeStr(album.dateLabel, 40, 'Dec 2026'),
        venue: sanitizeStr(album.venue, 160, 'Saint Lucia'),
        category: album.category,
        coverImage: sanitizeStr(album.coverImage, BLUEPRINT_LIMITS.eventImageMax, STITCH_IMAGES.welcomeHero),
        photographerName: sanitizeStr(album.photographerName, 80, 'Official Photographer'),
        photographerInstagram: sanitizeStr(album.photographerInstagram, 60, ''),
        hashtag: sanitizeStr(album.hashtag, 60, '#Evverse'),
        editionLabel: sanitizeStr(album.editionLabel, 40, ''),
        isEarlierEdition: Boolean(album.isEarlierEdition),
        maxPhotos: album.maxPhotos || 50,
        maxVideoSec: album.maxVideoSec || 45,
        organiserUid: uid,
        visibility: 'public',
        createdAt: serverTimestamp(),
        updatedAt: serverTimestamp(),
      });

      for (const item of album.items) {
        const mediaId = sanitizeDocId(item.id);
        await setDoc(doc(db, 'albums', albumId, 'media', mediaId), {
          id: mediaId,
          albumId,
          eventId: evId,
          src: sanitizeStr(item.src, BLUEPRINT_LIMITS.eventImageMax, STITCH_IMAGES.welcomeHero),
          alt: sanitizeStr(item.alt, 160, album.eventTitle),
          isVideo: Boolean(item.isVideo),
          durationSec: item.isVideo ? Math.min(45, item.durationSec || 24) : 0,
          caption: sanitizeStr(item.caption, BLUEPRINT_LIMITS.captionMax, ''),
          uploadedBy: sanitizeStr(item.uploadedBy, 80, album.photographerName),
          uploadedByUid: uid,
          organiserUid: uid,
          photographerName: sanitizeStr(
            item.photographerName || album.photographerName,
            80,
            album.photographerName
          ),
          photographerInstagram: sanitizeStr(
            item.photographerInstagram || album.photographerInstagram,
            60,
            ''
          ),
          status: item.status === 'pending' ? 'pending' : 'approved',
          uploadedByRole: item.uploadedByRole || 'organiser',
          inviteId: '',
          createdAt: serverTimestamp(),
          updatedAt: serverTimestamp(),
        });
      }
    }

    // 3. Seed photographer invites
    for (const inv of INITIAL_PHOTOGRAPHER_INVITES) {
      const invId = sanitizeDocId(inv.id);
      await setDoc(doc(db, 'photographerInvites', invId), {
        id: invId,
        eventId: sanitizeDocId(inv.eventId),
        eventTitle: sanitizeStr(inv.eventTitle, 120, 'Event'),
        organiserUid: uid,
        inviteCode: inv.inviteCode,
        inviteLink: sanitizeStr(inv.inviteLink, 200, ''),
        photographerUserId: sanitizeStr(inv.photographerUserId, 32, ''),
        photographerName: sanitizeStr(inv.photographerName, 80, 'Photographer'),
        photographerInstagram: sanitizeStr(inv.photographerInstagram, 60, ''),
        createdAtLabel: sanitizeStr(inv.createdAt, 40, 'Dec 2026'),
        active: inv.active,
        createdAt: serverTimestamp(),
        updatedAt: serverTimestamp(),
      });
    }

    // 4. Seed public updates
    for (const upd of INITIAL_UPDATES) {
      const updId = sanitizeDocId(upd.id);
      await setDoc(doc(db, 'updates', updId), {
        id: updId,
        eventId: sanitizeDocId(upd.eventId),
        eventTitle: sanitizeStr(upd.eventTitle, 120, 'Event'),
        badgeLabel: sanitizeStr(upd.badgeLabel, 60, 'Update'),
        title: sanitizeStr(upd.title, 120, 'Event update'),
        body: sanitizeStr(upd.body, 500, ''),
        timestampLabel: sanitizeStr(upd.timestamp, 40, 'Recently'),
        icon: upd.icon,
        ctaLabel: sanitizeStr(upd.ctaLabel, 40, 'View event'),
        organiserUid: uid,
        visibility: 'public',
        createdAt: serverTimestamp(),
      });
    }

    // 5. Seed initial moderation reports
    for (const rep of INITIAL_MODERATION_REPORTS) {
      const repId = sanitizeDocId(rep.id);
      await setDoc(doc(db, 'moderationReports', repId), {
        id: repId,
        albumId: sanitizeDocId(rep.albumId),
        albumTitle: sanitizeStr(rep.albumTitle, 120, 'Album'),
        mediaId: sanitizeDocId(rep.mediaId),
        mediaSrc: sanitizeStr(rep.mediaSrc, BLUEPRINT_LIMITS.eventImageMax, STITCH_IMAGES.welcomeHero),
        mediaAlt: sanitizeStr(rep.mediaAlt, 160, 'Album photo'),
        type: rep.type,
        reason: sanitizeStr(rep.reason, BLUEPRINT_LIMITS.reasonMax, 'Flagged for review'),
        submittedBy: sanitizeStr(rep.submittedBy, 80, 'Attendee'),
        submittedByUid: uid,
        submittedAtLabel: sanitizeStr(rep.submittedAt, 40, 'Recently'),
        status: 'pending',
        createdAt: serverTimestamp(),
        updatedAt: serverTimestamp(),
      });
    }
  } catch (error) {
    handleFirestoreError(error, OperationType.WRITE, 'events');
  }
}

export async function updateUserProfileFields(
  uid: string,
  fields: Record<string, unknown>
): Promise<void> {
  const path = `userProfiles/${uid}`;
  try {
    await updateDoc(doc(db, 'userProfiles', uid), {
      ...fields,
      updatedAt: serverTimestamp(),
    });
  } catch (error) {
    handleFirestoreError(error, OperationType.UPDATE, path);
  }
}

export async function toggleEventLikeAtomic(
  uid: string,
  eventId: string,
  currentlyLiked: boolean,
  currentLikesCount: number
): Promise<void> {
  const cleanEventId = sanitizeDocId(eventId);
  const likeRef = doc(db, 'events', cleanEventId, 'likes', uid);
  const eventRef = doc(db, 'events', cleanEventId);
  const batch = writeBatch(db);

  if (currentlyLiked) {
    batch.delete(likeRef);
    batch.update(eventRef, {
      likes: Math.max(0, currentLikesCount - 1),
      updatedAt: serverTimestamp(),
    });
  } else {
    batch.set(likeRef, {
      uid,
      eventId: cleanEventId,
      createdAt: serverTimestamp(),
    });
    batch.update(eventRef, {
      likes: currentLikesCount + 1,
      updatedAt: serverTimestamp(),
    });
  }

  try {
    await batch.commit();
  } catch (error) {
    handleFirestoreError(error, OperationType.WRITE, `events/${cleanEventId}/likes/${uid}`);
  }
}

export async function addEventCommentAtomic(
  uid: string,
  ev: EventItem,
  authorName: string,
  text: string,
  rating: number
): Promise<void> {
  const cleanEventId = sanitizeDocId(ev.id);
  const commentId = `c-${Date.now()}`;
  const commentRef = doc(db, 'events', cleanEventId, 'comments', commentId);
  const eventRef = doc(db, 'events', cleanEventId);
  const nextCount = ev.reviewCount + 1;
  const nextRating = Number(((ev.rating * ev.reviewCount + rating) / nextCount).toFixed(1));

  const batch = writeBatch(db);
  batch.set(commentRef, {
    id: commentId,
    eventId: cleanEventId,
    authorUid: uid,
    author: sanitizeStr(authorName, 80, 'Attendee'),
    rating: Math.min(5, Math.max(1, rating)),
    text: sanitizeStr(text, BLUEPRINT_LIMITS.commentTextMax, ''),
    createdAtLabel: 'Just now',
    createdAt: serverTimestamp(),
  });
  batch.update(eventRef, {
    rating: nextRating,
    reviewCount: nextCount,
    updatedAt: serverTimestamp(),
  });

  try {
    await batch.commit();
  } catch (error) {
    handleFirestoreError(error, OperationType.WRITE, `events/${cleanEventId}/comments/${commentId}`);
  }
}

export async function publishEventToFirestore(
  uid: string,
  ev: EventItem
): Promise<void> {
  const cleanId = sanitizeDocId(ev.id);
  const safeImage = await compressDataUrlForFirestore(ev.image);
  const path = `events/${cleanId}`;
  try {
    await setDoc(doc(db, 'events', cleanId), {
      id: cleanId,
      title: sanitizeStr(ev.title, BLUEPRINT_LIMITS.eventTitleMax, 'Event'),
      description: sanitizeStr(ev.description, BLUEPRINT_LIMITS.eventDescMax, 'Local event'),
      dateLabel: sanitizeStr(ev.dateLabel, 40, 'Dec 2026'),
      dateIso: sanitizeStr(ev.dateIso, 20, '2026-12-18'),
      timeRange: sanitizeStr(ev.timeRange, 40, '8:00 PM'),
      venue: sanitizeStr(ev.venue, 100, 'Saint Lucia'),
      venueFull: sanitizeStr(ev.venueFull, 160, 'Saint Lucia'),
      distanceKm: ev.distanceKm,
      price: sanitizeStr(ev.price, 30, 'Free'),
      category: ev.category,
      tags: (ev.tags || []).slice(0, BLUEPRINT_LIMITS.tagListMax),
      image: safeImage,
      likes: ev.likes,
      rating: ev.rating,
      reviewCount: ev.reviewCount,
      organiserUid: uid,
      organiserName: sanitizeStr(ev.organiserName, 80, 'Organiser'),
      organiserInitials: sanitizeStr(ev.organiserInitials, 4, 'EV'),
      organiserId: sanitizeStr(ev.organiserId, 20, 'EV-00000'),
      organiserThreadId: sanitizeStr(ev.organiserThreadId, 80, `thread-${cleanId}`),
      visibility: 'public',
      isDemoSeed: false,
      latestHeadline: '',
      latestDetail: '',
      createdAt: serverTimestamp(),
      updatedAt: serverTimestamp(),
    });
  } catch (error) {
    handleFirestoreError(error, OperationType.CREATE, path);
  }
}

export async function updateEventInFirestore(
  eventId: string,
  fields: {
    title: string;
    description: string;
    dateLabel: string;
    dateIso: string;
    timeRange: string;
    venue: string;
    venueFull: string;
    price: string;
    category: EventCategory;
    image: string;
  }
): Promise<void> {
  const cleanId = sanitizeDocId(eventId);
  const safeImage = await compressDataUrlForFirestore(fields.image);
  const path = `events/${cleanId}`;
  try {
    await updateDoc(doc(db, 'events', cleanId), {
      title: sanitizeStr(fields.title, BLUEPRINT_LIMITS.eventTitleMax, 'Event'),
      description: sanitizeStr(fields.description, BLUEPRINT_LIMITS.eventDescMax, 'Local event'),
      dateLabel: sanitizeStr(fields.dateLabel, 40, 'Dec 2026'),
      dateIso: sanitizeStr(fields.dateIso, 20, ''),
      timeRange: sanitizeStr(fields.timeRange, 40, '8:00 PM'),
      venue: sanitizeStr(fields.venue, 100, 'Saint Lucia'),
      venueFull: sanitizeStr(fields.venueFull, 160, 'Saint Lucia'),
      price: sanitizeStr(fields.price, 30, 'Free'),
      category: fields.category,
      image: safeImage,
      updatedAt: serverTimestamp(),
    });
  } catch (error) {
    handleFirestoreError(error, OperationType.UPDATE, path);
  }
}

export async function deleteEventInFirestore(eventId: string): Promise<void> {
  const cleanId = sanitizeDocId(eventId);
  try {
    await deleteDoc(doc(db, 'events', cleanId));
  } catch (error) {
    handleFirestoreError(error, OperationType.DELETE, `events/${cleanId}`);
  }
}

export async function saveAlbumAndMediaToFirestore(input: {
  uid: string;
  album: GalleryAlbum;
  createAlbumIfMissing: boolean;
  media: {
    id: string;
    src: string;
    alt: string;
    isVideo: boolean;
    durationSec: number;
    caption: string;
    uploadedBy: string;
    photographerName: string;
    photographerInstagram: string;
    status: 'approved' | 'pending';
    uploadedByRole: 'organiser' | 'photographer';
    inviteId: string;
  };
  albumOrganiserUid: string;
}): Promise<void> {
  const cleanAlbumId = sanitizeDocId(input.album.id);
  const cleanEventId = sanitizeDocId(input.album.eventId);
  const cleanMediaId = sanitizeDocId(input.media.id);
  const safeSrc = await compressDataUrlForFirestore(input.media.src);

  if (input.createAlbumIfMissing) {
    const albumPath = `albums/${cleanAlbumId}`;
    try {
      await setDoc(doc(db, 'albums', cleanAlbumId), {
        id: cleanAlbumId,
        eventId: cleanEventId,
        eventTitle: sanitizeStr(input.album.eventTitle, 120, 'Event Album'),
        dateLabel: sanitizeStr(input.album.dateLabel, 40, 'Dec 2026'),
        venue: sanitizeStr(input.album.venue, 160, 'Saint Lucia'),
        category: input.album.category,
        coverImage: safeSrc,
        photographerName: sanitizeStr(input.album.photographerName, 80, 'Official Photographer'),
        photographerInstagram: sanitizeStr(input.album.photographerInstagram, 60, ''),
        hashtag: sanitizeStr(input.album.hashtag, 60, '#Evverse'),
        editionLabel: sanitizeStr(input.album.editionLabel, 40, ''),
        isEarlierEdition: Boolean(input.album.isEarlierEdition),
        maxPhotos: input.album.maxPhotos || 50,
        maxVideoSec: input.album.maxVideoSec || 45,
        organiserUid: input.uid,
        visibility: 'public',
        createdAt: serverTimestamp(),
        updatedAt: serverTimestamp(),
      });
    } catch (error) {
      handleFirestoreError(error, OperationType.CREATE, albumPath);
    }
  }

  const mediaPath = `albums/${cleanAlbumId}/media/${cleanMediaId}`;
  try {
    await setDoc(doc(db, 'albums', cleanAlbumId, 'media', cleanMediaId), {
      id: cleanMediaId,
      albumId: cleanAlbumId,
      eventId: cleanEventId,
      src: safeSrc,
      alt: sanitizeStr(input.media.alt, 160, input.album.eventTitle),
      isVideo: input.media.isVideo,
      durationSec: input.media.isVideo ? Math.min(45, input.media.durationSec) : 0,
      caption: sanitizeStr(input.media.caption, BLUEPRINT_LIMITS.captionMax, ''),
      uploadedBy: sanitizeStr(input.media.uploadedBy, 80, 'Photographer'),
      uploadedByUid: input.uid,
      organiserUid: input.albumOrganiserUid,
      photographerName: sanitizeStr(input.media.photographerName, 80, 'Photographer'),
      photographerInstagram: sanitizeStr(input.media.photographerInstagram, 60, ''),
      status: input.media.status,
      uploadedByRole: input.media.uploadedByRole,
      inviteId: input.media.inviteId,
      createdAt: serverTimestamp(),
      updatedAt: serverTimestamp(),
    });
  } catch (error) {
    handleFirestoreError(error, OperationType.CREATE, mediaPath);
  }
}

export async function clearUserAccountDocs(uid: string): Promise<void> {
  try {
    const privateRef = doc(db, 'userProfiles', uid, 'private', 'info');
    await deleteDoc(privateRef).catch(() => undefined);
    await deleteDoc(doc(db, 'userProfiles', uid));
  } catch (error) {
    handleFirestoreError(error, OperationType.DELETE, `userProfiles/${uid}`);
  }
}
