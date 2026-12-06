import React, { createContext, useContext, useEffect, useMemo, useRef, useState } from 'react';
import { onAuthStateChanged, signInWithPopup, signOut, User } from 'firebase/auth';
import {
  collection,
  deleteDoc,
  doc,
  getDoc,
  getDocs,
  onSnapshot,
  query,
  serverTimestamp,
  setDoc,
  updateDoc,
  where,
} from 'firebase/firestore';
import {
  AlbumCategory,
  BlockedUser,
  ChatMessage,
  ChatRequest,
  ChatThread,
  EventCategory,
  EventComment,
  EventItem,
  EventUpdate,
  GalleryAlbum,
  GalleryMediaItem,
  ModerationReport,
  PhotographerInvite,
  ScreenId,
  UserProfile,
} from '../types';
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
import { parseDateLabelToIso } from '../utils/eventDates';
import {
  auth,
  BLUEPRINT_LIMITS,
  compressDataUrlForFirestore,
  db,
  googleProvider,
  handleFirestoreError,
  OperationType,
  sanitizeDocId,
  sanitizeStr,
} from '../firebase';
import {
  addEventCommentAtomic,
  clearUserAccountDocs,
  ensureUserAccountInitialized,
  generateEvverseId,
  publishEventToFirestore,
  saveAlbumAndMediaToFirestore,
  seedPublicCatalogIfNeeded,
  toggleEventLikeAtomic,
  updateEventInFirestore,
  updateUserProfileFields,
  deleteEventInFirestore,
} from '../utils/firestoreSync';

interface NavEntry {
  screen: ScreenId;
  eventId?: string;
  albumId?: string;
  mediaId?: string;
  threadId?: string;
  profileTab?: 'saved' | 'going';
  openUploadModal?: boolean;
}

export interface CreateEventInput {
  title: string;
  description: string;
  dateLabel: string;
  timeRange: string;
  venue: string;
  price: string;
  category: EventCategory;
  image?: string;
}

const ADMIN_EMAIL = 'devstar2073@gcplab.me';
const NAV_STORAGE_KEY = 'evverse_nav_screen_v2';

interface EvverseContextValue {
  authReady: boolean;
  authLoading: boolean;
  signedIn: boolean;
  firebaseUid: string | null;
  isAdminUser: boolean;
  user: UserProfile;
  events: EventItem[];
  savedIds: string[];
  goingIds: string[];
  purchasedTicketIds: string[];
  updates: EventUpdate[];
  albums: GalleryAlbum[];
  photographerInvites: PhotographerInvite[];
  moderationReports: ModerationReport[];
  pendingModerationCount: number;
  chatRequests: ChatRequest[];
  chatThreads: ChatThread[];
  blockedUsers: BlockedUser[];
  currentNav: NavEntry;
  totalUnreadChats: number;
  unreadUpdatesCount: number;
  toastMessage: string | null;
  authPromptReason: string | null;
  showToast: (msg: string) => void;
  promptSignIn: (reason: string) => void;
  dismissAuthPrompt: () => void;
  goToSignInFromPrompt: () => void;
  navigate: (screen: ScreenId, opts?: Omit<NavEntry, 'screen'>) => void;
  goBack: (fallback?: ScreenId) => void;
  signInWithGoogle: (locationAccess?: boolean) => Promise<boolean>;
  skipSignIn: () => void;
  logOut: () => Promise<void>;
  toggleSaveEvent: (eventId: string) => void;
  toggleGoingEvent: (eventId: string) => void;
  buyTicket: (eventId: string, quantity?: number) => void;
  toggleLikeEvent: (eventId: string) => void;
  addEventComment: (eventId: string, text: string, rating?: number) => void;
  createEvent: (input: CreateEventInput) => EventItem | null;
  updateEvent: (eventId: string, input: CreateEventInput) => void;
  deleteEvent: (eventId: string) => void;
  postOrganiserUpdate: (eventId: string, message: string) => void;
  markAllUpdatesRead: () => void;
  markUpdateRead: (updateId: string) => void;
  addOfficialAlbumMedia: (input: {
    eventId: string;
    src: string;
    caption: string;
    isVideo?: boolean;
    durationSec?: number;
    role: 'organiser' | 'photographer';
    photographerName: string;
    photographerInstagram?: string;
    inviteCode?: string;
  }) => boolean;
  createPhotographerInvite: (input: {
    eventId: string;
    photographerName: string;
    photographerInstagram?: string;
    photographerUserId?: string;
  }) => PhotographerInvite | null;
  revokePhotographerInvite: (inviteId: string) => void;
  approvePhotographerMedia: (albumId: string, mediaId: string) => void;
  rejectPhotographerMedia: (albumId: string, mediaId: string) => void;
  submitMediaReport: (input: {
    albumId: string;
    mediaId: string;
    type: 'removal_request' | 'report';
    reason: string;
  }) => void;
  adminRemoveMedia: (albumId: string, mediaId: string, reportId?: string) => void;
  adminRemoveAlbum: (albumId: string, reportId?: string) => void;
  adminDismissReport: (reportId: string) => void;
  acceptChatRequest: (requestId: string) => void;
  blockChatRequest: (requestId: string) => void;
  openConversation: (threadId: string) => void;
  openOrganiserChat: (event: EventItem) => void;
  startChatByCode: (code: string, contactName?: string) => void;
  sendMessage: (threadId: string, text: string) => void;
  toggleMuteThread: (threadId: string) => void;
  blockThread: (threadId: string) => void;
  deleteThread: (threadId: string) => void;
  unblockUser: (userId: string) => void;
  resetEvverseId: () => string;
  updateUser: (partial: Partial<UserProfile>) => void;
  resetAccountData: () => Promise<void>;
}

const EvverseContext = createContext<EvverseContextValue | null>(null);

function loadInitialNav(): NavEntry {
  try {
    const raw = sessionStorage.getItem(NAV_STORAGE_KEY);
    if (raw) {
      const parsed = JSON.parse(raw) as NavEntry;
      if (parsed?.screen) return parsed;
    }
  } catch {
    // ignore storage failures
  }
  return { screen: 'welcome' };
}

export const EvverseProvider: React.FC<{ children: React.ReactNode }> = ({
  children,
}) => {
  const [authReady, setAuthReady] = useState(false);
  const [authLoading, setAuthLoading] = useState(false);
  const [firebaseUser, setFirebaseUser] = useState<User | null>(null);

  const [user, setUser] = useState<UserProfile>(INITIAL_USER);
  const [events, setEvents] = useState<EventItem[]>(INITIAL_EVENTS);
  const [savedIds, setSavedIds] = useState<string[]>([]);
  const [goingIds, setGoingIds] = useState<string[]>([]);
  const [purchasedTicketIds, setPurchasedTicketIds] = useState<string[]>([]);
  const [updates, setUpdates] = useState<EventUpdate[]>(INITIAL_UPDATES);
  const [readUpdateIds, setReadUpdateIds] = useState<Set<string>>(
    () => new Set(['upd-2', 'upd-3'])
  );
  const [albums, setAlbums] = useState<GalleryAlbum[]>(INITIAL_GALLERY_ALBUMS);
  const [photographerInvites, setPhotographerInvites] = useState<PhotographerInvite[]>(
    INITIAL_PHOTOGRAPHER_INVITES
  );
  const [moderationReports, setModerationReports] = useState<ModerationReport[]>(
    INITIAL_MODERATION_REPORTS
  );
  const [chatRequests, setChatRequests] = useState<ChatRequest[]>(
    INITIAL_CHAT_REQUESTS
  );
  const [chatThreads, setChatThreads] = useState<ChatThread[]>(INITIAL_CHAT_THREADS);
  const [blockedUsers, setBlockedUsers] = useState<BlockedUser[]>(
    INITIAL_BLOCKED_USERS
  );

  const [currentNav, setCurrentNav] = useState<NavEntry>(loadInitialNav);
  const [history, setHistory] = useState<NavEntry[]>([]);
  const [toastMessage, setToastMessage] = useState<string | null>(null);
  const [authPromptReason, setAuthPromptReason] = useState<string | null>(null);
  const [returnAfterAuth, setReturnAfterAuth] = useState<NavEntry | null>(null);

  const likedEventIdsRef = useRef<Set<string>>(new Set());
  const eventCommentsMapRef = useRef<Record<string, EventComment[]>>({});
  const albumMediaMapRef = useRef<Record<string, GalleryMediaItem[]>>({});
  const threadMessagesMapRef = useRef<Record<string, ChatMessage[]>>({});
  const returnAfterAuthRef = useRef<NavEntry | null>(null);
  const pendingLocationPrefRef = useRef<boolean | undefined>(undefined);

  useEffect(() => {
    returnAfterAuthRef.current = returnAfterAuth;
  }, [returnAfterAuth]);

  useEffect(() => {
    try {
      sessionStorage.setItem(NAV_STORAGE_KEY, JSON.stringify(currentNav));
    } catch {
      // ignore storage errors
    }
  }, [currentNav]);

  useEffect(() => {
    if (!toastMessage) return;
    const timer = window.setTimeout(() => setToastMessage(null), 2800);
    return () => window.clearTimeout(timer);
  }, [toastMessage]);

  const signedIn = Boolean(firebaseUser);
  const isAdminUser = Boolean(
    firebaseUser &&
      firebaseUser.email?.toLowerCase() === ADMIN_EMAIL &&
      firebaseUser.emailVerified
  );

  // Firebase Auth state listener
  useEffect(() => {
    const unsub = onAuthStateChanged(auth, async (fbUser) => {
      setFirebaseUser(fbUser);
      if (fbUser) {
        try {
          const loadedProfile = await ensureUserAccountInitialized(
            fbUser,
            pendingLocationPrefRef.current
          );
          pendingLocationPrefRef.current = undefined;
          setUser(loadedProfile);
          await seedPublicCatalogIfNeeded(fbUser.uid);

          const pendingReturn = returnAfterAuthRef.current;
          if (
            pendingReturn &&
            pendingReturn.screen !== 'auth' &&
            pendingReturn.screen !== 'welcome'
          ) {
            setCurrentNav(pendingReturn);
            setReturnAfterAuth(null);
          } else {
            setCurrentNav((prev) =>
              prev.screen === 'auth' || prev.screen === 'welcome'
                ? { screen: 'discover' }
                : prev
            );
          }
        } catch (err) {
          console.error('Failed initializing user profile:', err);
        }
      } else {
        setUser(INITIAL_USER);
        setSavedIds([]);
        setGoingIds([]);
        setPurchasedTicketIds([]);
        likedEventIdsRef.current = new Set();
        eventCommentsMapRef.current = {};
        albumMediaMapRef.current = {};
        threadMessagesMapRef.current = {};
        setEvents(INITIAL_EVENTS);
        setAlbums(INITIAL_GALLERY_ALBUMS);
        setUpdates(INITIAL_UPDATES);
        setPhotographerInvites(INITIAL_PHOTOGRAPHER_INVITES);
        setModerationReports(INITIAL_MODERATION_REPORTS);
        setChatRequests(INITIAL_CHAT_REQUESTS);
        setChatThreads(INITIAL_CHAT_THREADS);
        setBlockedUsers(INITIAL_BLOCKED_USERS);
      }
      setAuthReady(true);
    });
    return () => unsub();
  }, []);

  // Guest public read refresh (no unauthenticated onSnapshot listeners)
  useEffect(() => {
    if (!authReady || firebaseUser) return;
    let cancelled = false;

    async function fetchPublicCatalogOnce() {
      try {
        const evSnap = await getDocs(
          query(collection(db, 'events'), where('visibility', '==', 'public'))
        );
        if (!cancelled && !evSnap.empty) {
          const remoteEvents: EventItem[] = evSnap.docs.map((d) => {
            const data = d.data();
            return {
              id: d.id,
              title: String(data.title || 'Event'),
              description: String(data.description || ''),
              dateLabel: String(data.dateLabel || ''),
              dateIso: String(data.dateIso || parseDateLabelToIso(String(data.dateLabel || ''))),
              timeRange: String(data.timeRange || ''),
              venue: String(data.venue || ''),
              venueFull: String(data.venueFull || ''),
              distanceKm: Number(data.distanceKm ?? 2.0),
              price: String(data.price || 'Free'),
              category: (data.category as EventCategory) || 'Music',
              tags: Array.isArray(data.tags) ? data.tags.map(String) : [],
              image: String(data.image || STITCH_IMAGES.eventPaintPowder),
              likes: Number(data.likes ?? 0),
              likedByMe: false,
              rating: Number(data.rating ?? 5.0),
              reviewCount: Number(data.reviewCount ?? 0),
              organiserName: String(data.organiserName || 'Organiser'),
              organiserInitials: String(data.organiserInitials || 'EV'),
              organiserId: String(data.organiserId || 'EV-00000'),
              organiserUid: String(data.organiserUid || ''),
              organiserThreadId: String(data.organiserThreadId || `thread-${d.id}`),
              isDemoSeed: Boolean(data.isDemoSeed),
              latestUpdate:
                data.latestHeadline || data.latestDetail
                  ? {
                      headline: String(data.latestHeadline || 'Update'),
                      detail: String(data.latestDetail || ''),
                    }
                  : undefined,
              pastMedia: [String(data.image || STITCH_IMAGES.eventPaintPowder)],
              comments: [],
              isMine: false,
            };
          });
          setEvents(remoteEvents);
        }

        const albSnap = await getDocs(
          query(collection(db, 'albums'), where('visibility', '==', 'public'))
        );
        if (!cancelled && !albSnap.empty) {
          const loadedAlbums: GalleryAlbum[] = [];
          for (const d of albSnap.docs) {
            const data = d.data();
            const mediaSnap = await getDocs(
              query(
                collection(db, 'albums', d.id, 'media'),
                where('status', '==', 'approved')
              )
            );
            const items: GalleryMediaItem[] = mediaSnap.docs.map((m) => {
              const md = m.data();
              return {
                id: m.id,
                src: String(md.src || STITCH_IMAGES.welcomeHero),
                alt: String(md.alt || data.eventTitle || 'Album photo'),
                isVideo: Boolean(md.isVideo),
                durationSec: Number(md.durationSec || 0) || undefined,
                caption: String(md.caption || ''),
                uploadedBy: String(md.uploadedBy || data.photographerName || 'Photographer'),
                uploadedByUid: String(md.uploadedByUid || ''),
                photographerName: String(md.photographerName || data.photographerName || ''),
                photographerInstagram: md.photographerInstagram
                  ? String(md.photographerInstagram)
                  : undefined,
                status: 'approved',
                uploadedByRole:
                  (md.uploadedByRole as 'organiser' | 'photographer') || 'photographer',
                inviteId: String(md.inviteId || ''),
              };
            });
            loadedAlbums.push({
              id: d.id,
              eventId: String(data.eventId || ''),
              eventTitle: String(data.eventTitle || ''),
              dateLabel: String(data.dateLabel || ''),
              venue: String(data.venue || ''),
              category: (data.category as AlbumCategory) || 'Festivals',
              coverImage: String(data.coverImage || items[0]?.src || STITCH_IMAGES.welcomeHero),
              photographerName: String(data.photographerName || 'Official Photographer'),
              photographerInstagram: data.photographerInstagram
                ? String(data.photographerInstagram)
                : undefined,
              hashtag: String(data.hashtag || '#Evverse'),
              editionLabel: data.editionLabel ? String(data.editionLabel) : undefined,
              isEarlierEdition: Boolean(data.isEarlierEdition),
              organiserUid: String(data.organiserUid || ''),
              maxPhotos: Number(data.maxPhotos || 50),
              maxVideoSec: Number(data.maxVideoSec || 45),
              itemCount: items.length,
              items,
            });
          }
          setAlbums(loadedAlbums);
        }
      } catch {
        // Keep initial curated seed data gracefully if offline or unavailable
      }
    }

    void fetchPublicCatalogOnce();
    return () => {
      cancelled = true;
    };
  }, [authReady, firebaseUser]);

  // Authenticated real-time Firestore listeners
  useEffect(() => {
    if (!authReady || !firebaseUser) return;

    const uid = firebaseUser.uid;
    const unsubs: Array<() => void> = [];
    const dynamicUnsubs = new Map<string, () => void>();

    const addDynamicSub = (key: string, fn: () => () => void) => {
      if (dynamicUnsubs.has(key)) return;
      dynamicUnsubs.set(key, fn());
    };

    // 1. User Profile listener
    const profilePath = `userProfiles/${uid}`;
    unsubs.push(
      onSnapshot(
        doc(db, 'userProfiles', uid),
        (snap) => {
          if (!snap.exists()) return;
          const data = snap.data();
          setUser((prev) => ({
            ...prev,
            name: String(data.name || prev.name),
            bio: String(data.bio ?? prev.bio),
            location: String(data.location ?? prev.location),
            evverseId: String(data.evverseId || prev.evverseId),
            avatar: String(data.avatar || prev.avatar),
            email: firebaseUser.email || prev.email,
            locationAccess: Boolean(data.locationAccess ?? true),
            pushNotifications: Boolean(data.pushNotifications ?? true),
            geofencedAlerts: Boolean(data.geofencedAlerts ?? true),
            organiserSubscribed: Boolean(data.organiserSubscribed ?? false),
            trialDaysLeft:
              typeof data.trialDaysLeft === 'number' ? data.trialDaysLeft : 14,
          }));
          setSavedIds(Array.isArray(data.savedIds) ? data.savedIds.map(String) : []);
          setGoingIds(Array.isArray(data.goingIds) ? data.goingIds.map(String) : []);
          setPurchasedTicketIds(
            Array.isArray(data.purchasedTicketIds)
              ? data.purchasedTicketIds.map(String)
              : []
          );
        },
        (error) => handleFirestoreError(error, OperationType.GET, profilePath)
      )
    );

    // 2. Private Email Info listener
    const privatePath = `userProfiles/${uid}/private/info`;
    unsubs.push(
      onSnapshot(
        doc(db, 'userProfiles', uid, 'private', 'info'),
        (snap) => {
          if (!snap.exists()) return;
          const data = snap.data();
          if (data.email) {
            setUser((prev) => ({ ...prev, email: String(data.email) }));
          }
        },
        (error) => handleFirestoreError(error, OperationType.GET, privatePath)
      )
    );

    // 3. Public Events + per-event comments & like status
    unsubs.push(
      onSnapshot(
        query(collection(db, 'events'), where('visibility', '==', 'public')),
        (snapshot) => {
          if (snapshot.empty) return;
          const nextEvents: EventItem[] = snapshot.docs.map((d) => {
            const data = d.data();
            const evId = d.id;

            addDynamicSub(`ev-like-${evId}`, () =>
              onSnapshot(
                doc(db, 'events', evId, 'likes', uid),
                (likeSnap) => {
                  if (likeSnap.exists()) {
                    likedEventIdsRef.current.add(evId);
                  } else {
                    likedEventIdsRef.current.delete(evId);
                  }
                  setEvents((curr) =>
                    curr.map((item) =>
                      item.id === evId
                        ? { ...item, likedByMe: likeSnap.exists() }
                        : item
                    )
                  );
                },
                (err) =>
                  handleFirestoreError(err, OperationType.GET, `events/${evId}/likes/${uid}`)
              )
            );

            addDynamicSub(`ev-comments-${evId}`, () =>
              onSnapshot(
                query(
                  collection(db, 'events', evId, 'comments'),
                  where('eventId', '==', evId)
                ),
                (cSnap) => {
                  const mappedComments: EventComment[] = cSnap.docs.map((cd) => {
                    const cData = cd.data();
                    return {
                      id: cd.id,
                      author: String(cData.author || 'Attendee'),
                      rating: Number(cData.rating ?? 5),
                      text: String(cData.text || ''),
                      createdAt: String(cData.createdAtLabel || 'Recently'),
                    };
                  });
                  eventCommentsMapRef.current[evId] = mappedComments;
                  setEvents((curr) =>
                    curr.map((item) =>
                      item.id === evId ? { ...item, comments: mappedComments } : item
                    )
                  );
                },
                (err) =>
                  handleFirestoreError(
                    err,
                    OperationType.LIST,
                    `events/${evId}/comments`
                  )
              )
            );

            return {
              id: evId,
              title: String(data.title || 'Event'),
              description: String(data.description || ''),
              dateLabel: String(data.dateLabel || ''),
              dateIso: String(
                data.dateIso || parseDateLabelToIso(String(data.dateLabel || ''))
              ),
              timeRange: String(data.timeRange || ''),
              venue: String(data.venue || ''),
              venueFull: String(data.venueFull || ''),
              distanceKm: Number(data.distanceKm ?? 2.0),
              price: String(data.price || 'Free'),
              category: (data.category as EventCategory) || 'Music',
              tags: Array.isArray(data.tags) ? data.tags.map(String) : [],
              image: String(data.image || STITCH_IMAGES.eventPaintPowder),
              likes: Number(data.likes ?? 0),
              likedByMe: likedEventIdsRef.current.has(evId),
              rating: Number(data.rating ?? 5.0),
              reviewCount: Number(data.reviewCount ?? 0),
              organiserName: String(data.organiserName || 'Organiser'),
              organiserInitials: String(data.organiserInitials || 'EV'),
              organiserId: String(data.organiserId || 'EV-00000'),
              organiserUid: String(data.organiserUid || ''),
              organiserThreadId: String(data.organiserThreadId || `thread-${evId}`),
              isDemoSeed: Boolean(data.isDemoSeed),
              latestUpdate:
                data.latestHeadline || data.latestDetail
                  ? {
                      headline: String(data.latestHeadline || 'Update'),
                      detail: String(data.latestDetail || ''),
                    }
                  : undefined,
              pastMedia: [String(data.image || STITCH_IMAGES.eventPaintPowder)],
              comments: eventCommentsMapRef.current[evId] || [],
              isMine:
                (String(data.organiserUid || '') === uid && !data.isDemoSeed) ||
                evId === 'castries-steelpan-sunset',
            };
          });
          setEvents(nextEvents);
        },
        (error) => handleFirestoreError(error, OperationType.LIST, 'events')
      )
    );

    // 4. Official Gallery Albums + subcollection Media (approved + organiser/uploader pending)
    unsubs.push(
      onSnapshot(
        query(collection(db, 'albums'), where('visibility', '==', 'public')),
        (snapshot) => {
          if (snapshot.empty) return;
          const nextAlbums: GalleryAlbum[] = snapshot.docs.map((d) => {
            const data = d.data();
            const albumId = d.id;

            const syncAlbumMedia = () => {
              const items = albumMediaMapRef.current[albumId] || [];
              setAlbums((curr) =>
                curr.map((a) =>
                  a.id === albumId
                    ? {
                        ...a,
                        items,
                        itemCount: items.filter((i) => i.status !== 'pending').length,
                      }
                    : a
                )
              );
            };

            const mergeBucket = (
              bucketKey: string,
              docs: Array<{ id: string; data: () => Record<string, unknown> }>
            ) => {
              const existingList = albumMediaMapRef.current[albumId] || [];
              const byId = new Map<string, GalleryMediaItem>();
              for (const item of existingList) {
                byId.set(item.id, item);
              }
              for (const mDoc of docs) {
                const md = mDoc.data();
                byId.set(mDoc.id, {
                  id: mDoc.id,
                  src: String(md.src || STITCH_IMAGES.welcomeHero),
                  alt: String(md.alt || data.eventTitle || 'Album photo'),
                  isVideo: Boolean(md.isVideo),
                  durationSec: Number(md.durationSec || 0) || undefined,
                  caption: String(md.caption || ''),
                  uploadedBy: String(md.uploadedBy || data.photographerName || 'Photographer'),
                  uploadedByUid: String(md.uploadedByUid || ''),
                  photographerName: String(
                    md.photographerName || data.photographerName || ''
                  ),
                  photographerInstagram: md.photographerInstagram
                    ? String(md.photographerInstagram)
                    : undefined,
                  status: (md.status as 'approved' | 'pending') || 'approved',
                  uploadedByRole:
                    (md.uploadedByRole as 'organiser' | 'photographer') || 'photographer',
                  inviteId: String(md.inviteId || ''),
                });
              }
              // Reconcile deletions cleanly when full approved snapshot arrives
              if (bucketKey === 'approved' || bucketKey === 'admin-all') {
                const incomingIds = new Set(docs.map((x) => x.id));
                for (const [id, val] of byId.entries()) {
                  if (
                    (bucketKey === 'admin-all' || val.status === 'approved') &&
                    !incomingIds.has(id)
                  ) {
                    byId.delete(id);
                  }
                }
              }
              albumMediaMapRef.current[albumId] = Array.from(byId.values());
              syncAlbumMedia();
            };

            if (isAdminUser) {
              addDynamicSub(`alb-media-all-${albumId}`, () =>
                onSnapshot(
                  collection(db, 'albums', albumId, 'media'),
                  (mSnap) => mergeBucket('admin-all', mSnap.docs),
                  (err) =>
                    handleFirestoreError(
                      err,
                      OperationType.LIST,
                      `albums/${albumId}/media`
                    )
                )
              );
            } else {
              addDynamicSub(`alb-media-approved-${albumId}`, () =>
                onSnapshot(
                  query(
                    collection(db, 'albums', albumId, 'media'),
                    where('status', '==', 'approved')
                  ),
                  (mSnap) => mergeBucket('approved', mSnap.docs),
                  (err) =>
                    handleFirestoreError(
                      err,
                      OperationType.LIST,
                      `albums/${albumId}/media`
                    )
                )
              );
              addDynamicSub(`alb-media-org-${albumId}`, () =>
                onSnapshot(
                  query(
                    collection(db, 'albums', albumId, 'media'),
                    where('organiserUid', '==', uid)
                  ),
                  (mSnap) => mergeBucket('org', mSnap.docs),
                  (err) =>
                    handleFirestoreError(
                      err,
                      OperationType.LIST,
                      `albums/${albumId}/media`
                    )
                )
              );
              addDynamicSub(`alb-media-up-${albumId}`, () =>
                onSnapshot(
                  query(
                    collection(db, 'albums', albumId, 'media'),
                    where('uploadedByUid', '==', uid)
                  ),
                  (mSnap) => mergeBucket('up', mSnap.docs),
                  (err) =>
                    handleFirestoreError(
                      err,
                      OperationType.LIST,
                      `albums/${albumId}/media`
                    )
                )
              );
            }

            const existingItems = albumMediaMapRef.current[albumId] || [];
            return {
              id: albumId,
              eventId: String(data.eventId || ''),
              eventTitle: String(data.eventTitle || ''),
              dateLabel: String(data.dateLabel || ''),
              venue: String(data.venue || ''),
              category: (data.category as AlbumCategory) || 'Festivals',
              coverImage: String(
                data.coverImage || existingItems[0]?.src || STITCH_IMAGES.welcomeHero
              ),
              photographerName: String(data.photographerName || 'Official Photographer'),
              photographerInstagram: data.photographerInstagram
                ? String(data.photographerInstagram)
                : undefined,
              hashtag: String(data.hashtag || '#Evverse'),
              editionLabel: data.editionLabel ? String(data.editionLabel) : undefined,
              isEarlierEdition: Boolean(data.isEarlierEdition),
              organiserUid: String(data.organiserUid || ''),
              maxPhotos: Number(data.maxPhotos || 50),
              maxVideoSec: Number(data.maxVideoSec || 45),
              itemCount: existingItems.filter((i) => i.status !== 'pending').length,
              items: existingItems,
            };
          });
          setAlbums(nextAlbums);
        },
        (error) => handleFirestoreError(error, OperationType.LIST, 'albums')
      )
    );

    // 5. Photographer Invites (active invites)
    unsubs.push(
      onSnapshot(
        query(collection(db, 'photographerInvites'), where('active', '==', true)),
        (snapshot) => {
          const list: PhotographerInvite[] = snapshot.docs.map((d) => {
            const data = d.data();
            return {
              id: d.id,
              eventId: String(data.eventId || ''),
              eventTitle: String(data.eventTitle || ''),
              inviteCode: String(data.inviteCode || ''),
              inviteLink: String(data.inviteLink || ''),
              photographerUserId: data.photographerUserId
                ? String(data.photographerUserId)
                : undefined,
              photographerName: String(data.photographerName || ''),
              photographerInstagram: data.photographerInstagram
                ? String(data.photographerInstagram)
                : undefined,
              createdAt: String(data.createdAtLabel || 'Recently'),
              active: Boolean(data.active),
            };
          });
          setPhotographerInvites(list);
        },
        (error) => handleFirestoreError(error, OperationType.LIST, 'photographerInvites')
      )
    );

    // 6. Moderation Reports (Admin sees all; regular user sees their own submissions)
    const modQuery = isAdminUser
      ? collection(db, 'moderationReports')
      : query(
          collection(db, 'moderationReports'),
          where('submittedByUid', '==', uid)
        );
    unsubs.push(
      onSnapshot(
        modQuery,
        (snapshot) => {
          const list: ModerationReport[] = snapshot.docs.map((d) => {
            const data = d.data();
            return {
              id: d.id,
              albumId: String(data.albumId || ''),
              albumTitle: String(data.albumTitle || ''),
              mediaId: String(data.mediaId || ''),
              mediaSrc: String(data.mediaSrc || STITCH_IMAGES.welcomeHero),
              mediaAlt: String(data.mediaAlt || 'Photo'),
              type: (data.type as 'removal_request' | 'report') || 'report',
              reason: String(data.reason || ''),
              submittedBy: String(data.submittedBy || 'Member'),
              submittedAt: String(data.submittedAtLabel || 'Recently'),
              status: (data.status as 'pending' | 'removed' | 'dismissed') || 'pending',
            };
          });
          setModerationReports(list);
        },
        (error) => handleFirestoreError(error, OperationType.LIST, 'moderationReports')
      )
    );

    // 7. Public Event Updates
    unsubs.push(
      onSnapshot(
        query(collection(db, 'updates'), where('visibility', '==', 'public')),
        (snapshot) => {
          if (snapshot.empty) return;
          const list: EventUpdate[] = snapshot.docs.map((d) => {
            const data = d.data();
            return {
              id: d.id,
              eventId: String(data.eventId || ''),
              eventTitle: String(data.eventTitle || ''),
              badgeLabel: String(data.badgeLabel || 'Update'),
              title: String(data.title || ''),
              body: String(data.body || ''),
              timestamp: String(data.timestampLabel || 'Recently'),
              icon: (data.icon as EventUpdate['icon']) || 'schedule',
              unread: !readUpdateIds.has(d.id),
              ctaLabel: String(data.ctaLabel || 'View event'),
            };
          });
          setUpdates(list);
        },
        (error) => handleFirestoreError(error, OperationType.LIST, 'updates')
      )
    );

    // 8. User Chat Threads + Messages
    unsubs.push(
      onSnapshot(
        query(
          collection(db, 'userProfiles', uid, 'chatThreads'),
          where('ownerUid', '==', uid)
        ),
        (snapshot) => {
          const list: ChatThread[] = snapshot.docs.map((d) => {
            const data = d.data();
            const threadId = d.id;

            addDynamicSub(`chat-msg-${threadId}`, () =>
              onSnapshot(
                query(
                  collection(db, 'userProfiles', uid, 'chatThreads', threadId, 'messages'),
                  where('ownerUid', '==', uid)
                ),
                (mSnap) => {
                  const msgs: ChatMessage[] = mSnap.docs
                    .map((md) => {
                      const mData = md.data();
                      return {
                        id: md.id,
                        sender: (mData.sender as 'me' | 'them') || 'them',
                        text: String(mData.text || ''),
                        time: String(mData.time || 'Now'),
                      };
                    })
                    .sort((a, b) => a.id.localeCompare(b.id));
                  threadMessagesMapRef.current[threadId] = msgs;
                  setChatThreads((curr) =>
                    curr.map((t) =>
                      t.id === threadId ? { ...t, messages: msgs } : t
                    )
                  );
                },
                (err) =>
                  handleFirestoreError(
                    err,
                    OperationType.LIST,
                    `userProfiles/${uid}/chatThreads/${threadId}/messages`
                  )
              )
            );

            return {
              id: threadId,
              name: String(data.name || 'Friend'),
              initials: String(data.initials || 'EV'),
              evverseId: String(data.evverseId || 'EV-00000'),
              avatarBg: (data.avatarBg as ChatThread['avatarBg']) || 'primary',
              lastMessage: String(data.lastMessage || ''),
              lastTime: String(data.lastTime || ''),
              unreadCount: Number(data.unreadCount || 0),
              muted: Boolean(data.muted),
              connectedNote: String(data.connectedNote || ''),
              messages: threadMessagesMapRef.current[threadId] || [],
            };
          });
          setChatThreads(list);
        },
        (error) =>
          handleFirestoreError(
            error,
            OperationType.LIST,
            `userProfiles/${uid}/chatThreads`
          )
      )
    );

    // 9. User Chat Requests
    unsubs.push(
      onSnapshot(
        query(
          collection(db, 'userProfiles', uid, 'chatRequests'),
          where('ownerUid', '==', uid)
        ),
        (snapshot) => {
          setChatRequests(
            snapshot.docs.map((d) => {
              const data = d.data();
              return {
                id: d.id,
                name: String(data.name || 'Attendee'),
                initials: String(data.initials || 'EV'),
                evverseId: String(data.evverseId || 'EV-00000'),
                timeAgo: String(data.timeAgo || 'Just now'),
              };
            })
          );
        },
        (error) =>
          handleFirestoreError(
            error,
            OperationType.LIST,
            `userProfiles/${uid}/chatRequests`
          )
      )
    );

    // 10. User Blocked Users
    unsubs.push(
      onSnapshot(
        query(
          collection(db, 'userProfiles', uid, 'blockedUsers'),
          where('ownerUid', '==', uid)
        ),
        (snapshot) => {
          setBlockedUsers(
            snapshot.docs.map((d) => {
              const data = d.data();
              return {
                id: d.id,
                name: String(data.name || 'User'),
                initials: String(data.initials || 'EV'),
                blockedDate: String(data.blockedDate || 'Blocked'),
              };
            })
          );
        },
        (error) =>
          handleFirestoreError(
            error,
            OperationType.LIST,
            `userProfiles/${uid}/blockedUsers`
          )
      )
    );

    return () => {
      unsubs.forEach((u) => u());
      dynamicUnsubs.forEach((u) => u());
    };
  }, [authReady, firebaseUser, isAdminUser, readUpdateIds]);

  const showToast = (msg: string) => {
    setToastMessage(msg);
  };

  const promptSignIn = (reason: string) => {
    setAuthPromptReason(reason);
  };

  const dismissAuthPrompt = () => {
    setAuthPromptReason(null);
  };

  const navigate = (screen: ScreenId, opts?: Omit<NavEntry, 'screen'>) => {
    setHistory((prev) => [...prev.slice(-19), currentNav]);
    setCurrentNav({ screen, ...opts });
    window.scrollTo({ top: 0, behavior: 'auto' });
  };

  const goToSignInFromPrompt = () => {
    setAuthPromptReason(null);
    setReturnAfterAuth(currentNav);
    navigate('auth');
  };

  const goBack = (fallback: ScreenId = 'discover') => {
    if (history.length > 0) {
      const prevEntry = history[history.length - 1];
      setHistory((h) => h.slice(0, -1));
      setCurrentNav(prevEntry);
      window.scrollTo({ top: 0, behavior: 'auto' });
      return;
    }
    navigate(fallback);
  };

  const signInWithGoogle = async (locationAccess?: boolean): Promise<boolean> => {
    setAuthLoading(true);
    pendingLocationPrefRef.current = locationAccess;
    try {
      const cred = await signInWithPopup(auth, googleProvider);
      showToast(
        `Signed in as ${cred.user.displayName || cred.user.email || 'Evverse Member'}`
      );
      return true;
    } catch (err: unknown) {
      const code =
        typeof err === 'object' && err !== null && 'code' in err
          ? String((err as { code?: string }).code)
          : '';
      if (code === 'auth/popup-closed-by-user' || code === 'auth/cancelled-popup-request') {
        showToast('Google sign-in cancelled');
      } else if (code === 'auth/popup-blocked') {
        showToast('Please allow popups for Google sign-in');
      } else {
        console.error('Google Sign-In error:', err);
        showToast('Could not complete Google sign-in');
      }
      return false;
    } finally {
      setAuthLoading(false);
    }
  };

  const skipSignIn = () => {
    setReturnAfterAuth(null);
    setHistory([]);
    setCurrentNav({ screen: 'discover' });
    window.scrollTo({ top: 0, behavior: 'auto' });
    showToast('Browsing as guest — sign in with Google to save or buy tickets');
  };

  const logOut = async () => {
    setReturnAfterAuth(null);
    setHistory([]);
    try {
      await signOut(auth);
    } catch (err) {
      console.error('Sign out error:', err);
    }
    setCurrentNav({ screen: 'auth' });
    showToast('Signed out of Evverse');
  };

  const toggleSaveEvent = (eventId: string) => {
    if (!firebaseUser) {
      promptSignIn('Sign in with Google to save events to your profile.');
      return;
    }
    const exists = savedIds.includes(eventId);
    const nextSaved = (
      exists ? savedIds.filter((id) => id !== eventId) : [eventId, ...savedIds]
    ).slice(0, BLUEPRINT_LIMITS.boundedIdListMax);
    setSavedIds(nextSaved);
    void updateUserProfileFields(firebaseUser.uid, { savedIds: nextSaved });
  };

  const toggleGoingEvent = (eventId: string) => {
    if (!firebaseUser) {
      promptSignIn('Sign in with Google to RSVP and save events to your Going list.');
      return;
    }
    const exists = goingIds.includes(eventId);
    const nextGoing = (
      exists ? goingIds.filter((id) => id !== eventId) : [eventId, ...goingIds]
    ).slice(0, BLUEPRINT_LIMITS.boundedIdListMax);
    setGoingIds(nextGoing);
    void updateUserProfileFields(firebaseUser.uid, { goingIds: nextGoing });
  };

  const buyTicket = (eventId: string, quantity = 1) => {
    if (!firebaseUser) {
      promptSignIn('Sign in with Google to buy tickets and store your passes securely.');
      return;
    }
    const target = events.find((e) => e.id === eventId);
    const nextTickets = (
      purchasedTicketIds.includes(eventId)
        ? purchasedTicketIds
        : [eventId, ...purchasedTicketIds]
    ).slice(0, BLUEPRINT_LIMITS.boundedIdListMax);
    const nextGoing = (
      goingIds.includes(eventId) ? goingIds : [eventId, ...goingIds]
    ).slice(0, BLUEPRINT_LIMITS.boundedIdListMax);
    setPurchasedTicketIds(nextTickets);
    setGoingIds(nextGoing);
    void updateUserProfileFields(firebaseUser.uid, {
      purchasedTicketIds: nextTickets,
      goingIds: nextGoing,
    });
    showToast(
      target
        ? `${quantity} ticket${quantity > 1 ? 's' : ''} confirmed for ${target.title}`
        : 'Ticket confirmed'
    );
  };

  const toggleLikeEvent = (eventId: string) => {
    if (!firebaseUser) {
      promptSignIn('Sign in with Google to like events.');
      return;
    }
    const target = events.find((e) => e.id === eventId);
    if (!target) return;
    const currentlyLiked = target.likedByMe;
    if (currentlyLiked) {
      likedEventIdsRef.current.delete(eventId);
    } else {
      likedEventIdsRef.current.add(eventId);
    }
    setEvents((prev) =>
      prev.map((ev) =>
        ev.id === eventId
          ? {
              ...ev,
              likedByMe: !currentlyLiked,
              likes: currentlyLiked ? Math.max(0, ev.likes - 1) : ev.likes + 1,
            }
          : ev
      )
    );
    void toggleEventLikeAtomic(
      firebaseUser.uid,
      eventId,
      currentlyLiked,
      target.likes
    );
  };

  const addEventComment = (eventId: string, text: string, rating = 5.0) => {
    const trimmed = text.trim();
    if (!trimmed) return;
    if (!firebaseUser) {
      promptSignIn('Sign in with Google to leave a rating or comment.');
      return;
    }
    const target = events.find((e) => e.id === eventId);
    if (!target) return;
    void addEventCommentAtomic(firebaseUser.uid, target, user.name, trimmed, rating);
    showToast('Comment posted');
  };

  const createEvent = (input: CreateEventInput): EventItem | null => {
    if (!firebaseUser) {
      promptSignIn('Sign in with Google to publish an event.');
      return null;
    }
    const id = `ev-${Date.now()}`;
    const resolvedDateLabel = input.dateLabel.trim() || 'Fri, Dec 18';
    const newEvent: EventItem = {
      id,
      title: sanitizeStr(input.title, BLUEPRINT_LIMITS.eventTitleMax, 'New Event'),
      description: sanitizeStr(
        input.description,
        BLUEPRINT_LIMITS.eventDescMax,
        'Local event in Saint Lucia.'
      ),
      dateLabel: sanitizeStr(resolvedDateLabel, 40, 'Fri, Dec 18'),
      dateIso: parseDateLabelToIso(resolvedDateLabel),
      timeRange: sanitizeStr(input.timeRange, 40, '8:00 PM'),
      venue: sanitizeStr(input.venue, 100, 'Rodney Bay Marina'),
      venueFull: sanitizeStr(
        `${input.venue.trim() || 'Rodney Bay Marina'}, Saint Lucia`,
        160
      ),
      distanceKm: 2.4,
      price: sanitizeStr(input.price, 30, 'Free'),
      category: input.category,
      tags: ['this-week', input.category.toLowerCase()],
      image: input.image || STITCH_IMAGES.eventPaintPowder,
      likes: 1,
      likedByMe: false,
      rating: 5.0,
      reviewCount: 1,
      organiserName: user.name,
      organiserInitials: user.name
        .split(' ')
        .map((n) => n[0])
        .join('')
        .slice(0, 2)
        .toUpperCase(),
      organiserId: user.evverseId,
      organiserUid: firebaseUser.uid,
      organiserThreadId: `thread-org-${id}`,
      isDemoSeed: false,
      pastMedia: [input.image || STITCH_IMAGES.eventPaintPowder],
      comments: [],
      isMine: true,
    };

    setEvents((prev) => [newEvent, ...prev]);
    const nextGoing = [id, ...goingIds].slice(0, BLUEPRINT_LIMITS.boundedIdListMax);
    setGoingIds(nextGoing);
    void publishEventToFirestore(firebaseUser.uid, newEvent);
    void updateUserProfileFields(firebaseUser.uid, { goingIds: nextGoing });
    showToast(`Published "${newEvent.title}"`);
    return newEvent;
  };

  const updateEvent = (eventId: string, input: CreateEventInput) => {
    if (!firebaseUser) {
      promptSignIn('Sign in with Google to update events.');
      return;
    }
    const existing = events.find((e) => e.id === eventId);
    if (!existing) return;
    const nextDateLabel = input.dateLabel.trim() || existing.dateLabel;
    const nextTitle = sanitizeStr(input.title, BLUEPRINT_LIMITS.eventTitleMax, existing.title);
    const nextDesc = sanitizeStr(
      input.description,
      BLUEPRINT_LIMITS.eventDescMax,
      existing.description
    );
    const nextTime = sanitizeStr(input.timeRange, 40, existing.timeRange);
    const nextVenue = sanitizeStr(input.venue, 100, existing.venue);
    const nextVenueFull = sanitizeStr(`${nextVenue}, Saint Lucia`, 160);
    const nextPrice = sanitizeStr(input.price, 30, existing.price);
    const nextImage = input.image || existing.image;
    const nextDateIso = parseDateLabelToIso(nextDateLabel);

    void updateEventInFirestore(eventId, {
      title: nextTitle,
      description: nextDesc,
      dateLabel: nextDateLabel,
      dateIso: nextDateIso,
      timeRange: nextTime,
      venue: nextVenue,
      venueFull: nextVenueFull,
      price: nextPrice,
      category: input.category,
      image: nextImage,
    });
    showToast('Event updated');
  };

  const deleteEvent = (eventId: string) => {
    if (!firebaseUser) {
      promptSignIn('Sign in with Google to delete events.');
      return;
    }
    setEvents((prev) => prev.filter((ev) => ev.id !== eventId));
    const nextSaved = savedIds.filter((id) => id !== eventId);
    const nextGoing = goingIds.filter((id) => id !== eventId);
    setSavedIds(nextSaved);
    setGoingIds(nextGoing);
    void updateUserProfileFields(firebaseUser.uid, {
      savedIds: nextSaved,
      goingIds: nextGoing,
    });
    void deleteEventInFirestore(eventId);
    showToast('Event removed');
  };

  const postOrganiserUpdate = (eventId: string, message: string) => {
    const trimmed = sanitizeStr(message, 300, '');
    if (!trimmed) return;
    if (!firebaseUser) {
      promptSignIn('Sign in with Google to post organiser updates.');
      return;
    }
    const target = events.find((e) => e.id === eventId) || events[0];
    if (!target) return;
    const updId = sanitizeDocId(`upd-${Date.now()}`);
    const cleanEvId = sanitizeDocId(target.id);

    void (async () => {
      try {
        await setDoc(doc(db, 'updates', updId), {
          id: updId,
          eventId: cleanEvId,
          eventTitle: sanitizeStr(target.title, 120, 'Event'),
          badgeLabel: 'Organiser update',
          title: sanitizeStr(target.title, 120, 'Event'),
          body: trimmed,
          timestampLabel: 'Just now',
          icon: 'schedule',
          ctaLabel: 'View event',
          organiserUid: firebaseUser.uid,
          visibility: 'public',
          createdAt: serverTimestamp(),
        });
        if (target.organiserUid === firebaseUser.uid || isAdminUser) {
          await updateDoc(doc(db, 'events', cleanEvId), {
            latestHeadline: 'Organiser update',
            latestDetail: trimmed,
            updatedAt: serverTimestamp(),
          });
        }
      } catch (error) {
        handleFirestoreError(error, OperationType.WRITE, `updates/${updId}`);
      }
    })();

    showToast('Update sent to followers');
  };

  const markAllUpdatesRead = () => {
    setReadUpdateIds(new Set(updates.map((u) => u.id)));
    setUpdates((prev) => prev.map((u) => ({ ...u, unread: false })));
    showToast('All updates marked as read');
  };

  const markUpdateRead = (updateId: string) => {
    setReadUpdateIds((prev) => new Set([...prev, updateId]));
    setUpdates((prev) =>
      prev.map((u) => (u.id === updateId ? { ...u, unread: false } : u))
    );
  };

  const mapEventCategoryToAlbumCategory = (cat: EventCategory): AlbumCategory => {
    if (cat === 'Nightlife') return 'Nightlife';
    if (cat === 'Music') return 'Music';
    return 'Festivals';
  };

  const addOfficialAlbumMedia: EvverseContextValue['addOfficialAlbumMedia'] = ({
    eventId,
    src,
    caption,
    isVideo,
    durationSec,
    role,
    photographerName,
    photographerInstagram,
    inviteCode,
  }) => {
    if (!firebaseUser) {
      promptSignIn('Sign in with Google to upload to official event albums.');
      return false;
    }

    const cleanCredit = sanitizeStr(photographerName, 80, '');
    if (!cleanCredit) {
      showToast('Photographer credit name is required');
      return false;
    }

    let matchedInvite: PhotographerInvite | undefined;
    if (role === 'photographer') {
      matchedInvite = photographerInvites.find(
        (inv) =>
          inv.active &&
          inv.eventId === eventId &&
          (!inviteCode || inv.inviteCode.toUpperCase() === inviteCode.trim().toUpperCase())
      );
      if (!matchedInvite) {
        showToast('Valid event invite required for photographer uploads');
        return false;
      }
    }

    const ev = events.find((e) => e.id === eventId) || events[0];
    if (!ev) return false;

    const existingAlbum = albums.find(
      (a) => a.eventId === ev.id && !a.isEarlierEdition
    );
    const maxPhotos = existingAlbum?.maxPhotos || 50;
    const maxVideoSec = existingAlbum?.maxVideoSec || 45;

    if (existingAlbum && existingAlbum.items.length >= maxPhotos) {
      showToast(`Album limit reached (${maxPhotos} items max)`);
      return false;
    }

    if (isVideo && durationSec && durationSec > maxVideoSec) {
      showToast(`Video clips must be ${maxVideoSec} seconds or shorter`);
      return false;
    }

    const cleanHandle = sanitizeStr(
      photographerInstagram?.replace(/^@/, ''),
      60,
      ''
    );
    const isPending = role === 'photographer';
    const mediaId = sanitizeDocId(`gal-${Date.now()}`);
    const albumObj: GalleryAlbum = existingAlbum || {
      id: sanitizeDocId(`album-${Date.now()}`),
      eventId: sanitizeDocId(ev.id),
      eventTitle: ev.title,
      dateLabel: ev.dateLabel,
      venue: ev.venueFull,
      category: mapEventCategoryToAlbumCategory(ev.category),
      coverImage: src,
      photographerName: cleanCredit,
      photographerInstagram: cleanHandle || undefined,
      hashtag: `#${ev.title.replace(/[^a-zA-Z0-9]/g, '')}`,
      editionLabel: '',
      isEarlierEdition: false,
      organiserUid: ev.organiserUid || firebaseUser.uid,
      maxPhotos: 50,
      maxVideoSec: 45,
      itemCount: isPending ? 0 : 1,
      items: [],
    };

    void saveAlbumAndMediaToFirestore({
      uid: firebaseUser.uid,
      album: albumObj,
      createAlbumIfMissing: !existingAlbum,
      albumOrganiserUid: existingAlbum?.organiserUid || ev.organiserUid || firebaseUser.uid,
      media: {
        id: mediaId,
        src,
        alt: sanitizeStr(caption, 160, ev.title),
        isVideo: Boolean(isVideo),
        durationSec: isVideo ? Math.min(45, durationSec || 24) : 0,
        caption: sanitizeStr(caption, BLUEPRINT_LIMITS.captionMax, `${ev.title} highlight`),
        uploadedBy: cleanCredit,
        photographerName: cleanCredit,
        photographerInstagram: cleanHandle,
        status: isPending ? 'pending' : 'approved',
        uploadedByRole: role,
        inviteId: matchedInvite?.id || '',
      },
    });

    showToast(
      isPending
        ? 'Uploaded! Waiting for organiser approval before appearing in Gallery'
        : 'Added to official event album'
    );
    return true;
  };

  const createPhotographerInvite: EvverseContextValue['createPhotographerInvite'] = ({
    eventId,
    photographerName,
    photographerInstagram,
    photographerUserId,
  }) => {
    if (!firebaseUser) {
      promptSignIn('Sign in with Google to create photographer invites.');
      return null;
    }
    const ev = events.find((e) => e.id === eventId);
    if (!ev) return null;
    const chars = 'ABCDEFGHJKLMNPQRSTUVWXYZ23456789';
    let suffix = '';
    for (let i = 0; i < 5; i++) {
      suffix += chars[Math.floor(Math.random() * chars.length)];
    }
    const inviteCode = `PH-${suffix}`;
    const invId = sanitizeDocId(`inv-${Date.now()}`);
    const newInvite: PhotographerInvite = {
      id: invId,
      eventId: sanitizeDocId(ev.id),
      eventTitle: sanitizeStr(ev.title, 120, 'Event'),
      inviteCode,
      inviteLink: `https://evverse.app/photo-invite/${inviteCode}`,
      photographerUserId: sanitizeStr(photographerUserId?.toUpperCase(), 32, ''),
      photographerName: sanitizeStr(photographerName, 80, 'Guest Photographer'),
      photographerInstagram: sanitizeStr(
        photographerInstagram?.replace(/^@/, ''),
        60,
        ''
      ),
      createdAt: 'Just now',
      active: true,
    };

    void (async () => {
      try {
        await setDoc(doc(db, 'photographerInvites', invId), {
          id: invId,
          eventId: newInvite.eventId,
          eventTitle: newInvite.eventTitle,
          organiserUid: firebaseUser.uid,
          inviteCode: newInvite.inviteCode,
          inviteLink: newInvite.inviteLink,
          photographerUserId: newInvite.photographerUserId || '',
          photographerName: newInvite.photographerName,
          photographerInstagram: newInvite.photographerInstagram || '',
          createdAtLabel: 'Just now',
          active: true,
          createdAt: serverTimestamp(),
          updatedAt: serverTimestamp(),
        });
      } catch (error) {
        handleFirestoreError(
          error,
          OperationType.CREATE,
          `photographerInvites/${invId}`
        );
      }
    })();

    showToast(`Photographer invite created (${inviteCode})`);
    return newInvite;
  };

  const revokePhotographerInvite = (inviteId: string) => {
    if (!firebaseUser) return;
    const cleanId = sanitizeDocId(inviteId);
    void (async () => {
      try {
        await deleteDoc(doc(db, 'photographerInvites', cleanId));
      } catch (error) {
        handleFirestoreError(
          error,
          OperationType.DELETE,
          `photographerInvites/${cleanId}`
        );
      }
    })();
    showToast('Invite removed');
  };

  const approvePhotographerMedia = (albumId: string, mediaId: string) => {
    if (!firebaseUser) return;
    const cleanAlbumId = sanitizeDocId(albumId);
    const cleanMediaId = sanitizeDocId(mediaId);
    void (async () => {
      try {
        await updateDoc(doc(db, 'albums', cleanAlbumId, 'media', cleanMediaId), {
          status: 'approved',
          updatedAt: serverTimestamp(),
        });
      } catch (error) {
        handleFirestoreError(
          error,
          OperationType.UPDATE,
          `albums/${cleanAlbumId}/media/${cleanMediaId}`
        );
      }
    })();
    showToast('Photo approved and published to Gallery');
  };

  const rejectPhotographerMedia = (albumId: string, mediaId: string) => {
    if (!firebaseUser) return;
    const cleanAlbumId = sanitizeDocId(albumId);
    const cleanMediaId = sanitizeDocId(mediaId);
    void (async () => {
      try {
        await deleteDoc(doc(db, 'albums', cleanAlbumId, 'media', cleanMediaId));
      } catch (error) {
        handleFirestoreError(
          error,
          OperationType.DELETE,
          `albums/${cleanAlbumId}/media/${cleanMediaId}`
        );
      }
    })();
    showToast('Pending upload declined');
  };

  const submitMediaReport: EvverseContextValue['submitMediaReport'] = ({
    albumId,
    mediaId,
    type,
    reason,
  }) => {
    if (!firebaseUser) {
      promptSignIn('Sign in with Google to send a removal request or report.');
      return;
    }
    const album = albums.find((a) => a.id === albumId);
    const media = album?.items.find((i) => i.id === mediaId);
    if (!album || !media) return;

    const reportId = sanitizeDocId(`rep-${Date.now()}`);
    const cleanReason = sanitizeStr(
      reason,
      BLUEPRINT_LIMITS.reasonMax,
      type === 'removal_request'
        ? 'Requested removal by attendee shown in photo.'
        : 'Flagged for admin review.'
    );

    void (async () => {
      try {
        const safeSrc = await compressDataUrlForFirestore(media.src);
        await setDoc(doc(db, 'moderationReports', reportId), {
          id: reportId,
          albumId: sanitizeDocId(album.id),
          albumTitle: sanitizeStr(album.eventTitle, 120, 'Album'),
          mediaId: sanitizeDocId(media.id),
          mediaSrc: safeSrc,
          mediaAlt: sanitizeStr(media.alt, 160, 'Album photo'),
          type,
          reason: cleanReason,
          submittedBy: sanitizeStr(`${user.name} (${user.evverseId})`, 80, 'Member'),
          submittedByUid: firebaseUser.uid,
          submittedAtLabel: 'Just now',
          status: 'pending',
          createdAt: serverTimestamp(),
          updatedAt: serverTimestamp(),
        });
      } catch (error) {
        handleFirestoreError(
          error,
          OperationType.CREATE,
          `moderationReports/${reportId}`
        );
      }
    })();

    showToast(
      type === 'removal_request'
        ? 'Removal request sent to admin queue'
        : 'Report sent to admin review queue'
    );
  };

  const adminRemoveMedia = (albumId: string, mediaId: string, reportId?: string) => {
    if (!firebaseUser || !isAdminUser) {
      showToast('Admin privileges required for moderation removal');
      return;
    }
    const cleanAlbumId = sanitizeDocId(albumId);
    const cleanMediaId = sanitizeDocId(mediaId);
    void (async () => {
      try {
        await deleteDoc(doc(db, 'albums', cleanAlbumId, 'media', cleanMediaId));
        if (reportId) {
          await updateDoc(doc(db, 'moderationReports', sanitizeDocId(reportId)), {
            status: 'removed',
            updatedAt: serverTimestamp(),
          });
        }
      } catch (error) {
        handleFirestoreError(
          error,
          OperationType.DELETE,
          `albums/${cleanAlbumId}/media/${cleanMediaId}`
        );
      }
    })();
    showToast('Photo removed from album');
  };

  const adminRemoveAlbum = (albumId: string, reportId?: string) => {
    if (!firebaseUser || !isAdminUser) {
      showToast('Admin privileges required for moderation removal');
      return;
    }
    const cleanAlbumId = sanitizeDocId(albumId);
    void (async () => {
      try {
        await deleteDoc(doc(db, 'albums', cleanAlbumId));
        if (reportId) {
          await updateDoc(doc(db, 'moderationReports', sanitizeDocId(reportId)), {
            status: 'removed',
            updatedAt: serverTimestamp(),
          });
        }
      } catch (error) {
        handleFirestoreError(error, OperationType.DELETE, `albums/${cleanAlbumId}`);
      }
    })();
    showToast('Official album removed');
  };

  const adminDismissReport = (reportId: string) => {
    if (!firebaseUser || !isAdminUser) {
      showToast('Admin privileges required to dismiss reports');
      return;
    }
    const cleanId = sanitizeDocId(reportId);
    void (async () => {
      try {
        await updateDoc(doc(db, 'moderationReports', cleanId), {
          status: 'dismissed',
          updatedAt: serverTimestamp(),
        });
      } catch (error) {
        handleFirestoreError(
          error,
          OperationType.UPDATE,
          `moderationReports/${cleanId}`
        );
      }
    })();
    showToast('Report dismissed');
  };

  const acceptChatRequest = (requestId: string) => {
    if (!firebaseUser) {
      promptSignIn('Sign in with Google to accept QR chat requests.');
      return;
    }
    const req = chatRequests.find((r) => r.id === requestId);
    if (!req) return;
    const threadId = sanitizeDocId(`thread-${req.id}`);
    const msgId = sanitizeDocId(`m-${Date.now()}`);

    void (async () => {
      try {
        await deleteDoc(
          doc(db, 'userProfiles', firebaseUser.uid, 'chatRequests', sanitizeDocId(req.id))
        );
        await setDoc(
          doc(db, 'userProfiles', firebaseUser.uid, 'chatThreads', threadId),
          {
            id: threadId,
            ownerUid: firebaseUser.uid,
            name: sanitizeStr(req.name, 80, 'Attendee'),
            initials: sanitizeStr(req.initials, 4, 'EV'),
            evverseId: sanitizeStr(req.evverseId, 20, 'EV-00000'),
            avatarBg: 'secondary',
            lastMessage: 'Connected by QR code. Say hello!',
            lastTime: 'Just now',
            unreadCount: 0,
            muted: false,
            connectedNote: 'You connected by QR code',
            createdAt: serverTimestamp(),
            updatedAt: serverTimestamp(),
          }
        );
        await setDoc(
          doc(
            db,
            'userProfiles',
            firebaseUser.uid,
            'chatThreads',
            threadId,
            'messages',
            msgId
          ),
          {
            id: msgId,
            threadId,
            ownerUid: firebaseUser.uid,
            sender: 'them',
            text: `Hey ${user.name.split(' ')[0]}! Just scanned your QR code at the event.`,
            time: 'Just now',
            createdAt: serverTimestamp(),
          }
        );
      } catch (error) {
        handleFirestoreError(
          error,
          OperationType.WRITE,
          `userProfiles/${firebaseUser.uid}/chatThreads/${threadId}`
        );
      }
    })();

    navigate('conversation', { threadId });
    showToast(`Chat started with ${req.name}`);
  };

  const blockChatRequest = (requestId: string) => {
    if (!firebaseUser) return;
    const req = chatRequests.find((r) => r.id === requestId);
    if (!req) return;
    const blkId = sanitizeDocId(`blk-${Date.now()}`);
    void (async () => {
      try {
        await deleteDoc(
          doc(db, 'userProfiles', firebaseUser.uid, 'chatRequests', sanitizeDocId(req.id))
        );
        await setDoc(
          doc(db, 'userProfiles', firebaseUser.uid, 'blockedUsers', blkId),
          {
            id: blkId,
            ownerUid: firebaseUser.uid,
            name: sanitizeStr(req.name, 80, 'User'),
            initials: sanitizeStr(req.initials, 4, 'EV'),
            blockedDate: 'Blocked today',
            createdAt: serverTimestamp(),
          }
        );
      } catch (error) {
        handleFirestoreError(
          error,
          OperationType.WRITE,
          `userProfiles/${firebaseUser.uid}/blockedUsers/${blkId}`
        );
      }
    })();
    showToast(`${req.name} blocked`);
  };

  const openConversation = (threadId: string) => {
    if (firebaseUser) {
      const cleanThreadId = sanitizeDocId(threadId);
      void updateDoc(
        doc(db, 'userProfiles', firebaseUser.uid, 'chatThreads', cleanThreadId),
        {
          unreadCount: 0,
          updatedAt: serverTimestamp(),
        }
      ).catch(() => undefined);
    }
    setChatThreads((prev) =>
      prev.map((t) => (t.id === threadId ? { ...t, unreadCount: 0 } : t))
    );
    navigate('conversation', { threadId });
  };

  const openOrganiserChat = (event: EventItem) => {
    if (!firebaseUser) {
      promptSignIn('Sign in with Google to message event organisers.');
      return;
    }
    const existing = chatThreads.find(
      (t) => t.id === event.organiserThreadId || t.evverseId === event.organiserId
    );
    if (existing) {
      openConversation(existing.id);
      return;
    }

    const threadId = sanitizeDocId(event.organiserThreadId);
    const msgId = sanitizeDocId(`m-${Date.now()}`);
    void (async () => {
      try {
        await setDoc(
          doc(db, 'userProfiles', firebaseUser.uid, 'chatThreads', threadId),
          {
            id: threadId,
            ownerUid: firebaseUser.uid,
            name: sanitizeStr(event.organiserName, 80, 'Organiser'),
            initials: sanitizeStr(event.organiserInitials, 4, 'EV'),
            evverseId: sanitizeStr(event.organiserId, 20, 'EV-00000'),
            avatarBg: 'secondary',
            lastMessage: sanitizeStr(`Inquiry about ${event.title}`, 500),
            lastTime: 'Just now',
            unreadCount: 0,
            muted: false,
            connectedNote: sanitizeStr(`Event organiser · ${event.title}`, 160),
            createdAt: serverTimestamp(),
            updatedAt: serverTimestamp(),
          }
        );
        await setDoc(
          doc(
            db,
            'userProfiles',
            firebaseUser.uid,
            'chatThreads',
            threadId,
            'messages',
            msgId
          ),
          {
            id: msgId,
            threadId,
            ownerUid: firebaseUser.uid,
            sender: 'them',
            text: `Welcome! Have a question about ${event.title}? Drop us a message here.`,
            time: 'Just now',
            createdAt: serverTimestamp(),
          }
        );
      } catch (error) {
        handleFirestoreError(
          error,
          OperationType.CREATE,
          `userProfiles/${firebaseUser.uid}/chatThreads/${threadId}`
        );
      }
    })();

    navigate('conversation', { threadId });
  };

  const startChatByCode = (rawCode: string, contactName?: string) => {
    if (!firebaseUser) {
      promptSignIn('Sign in with Google to connect with friends via QR code.');
      return;
    }
    const clean = rawCode.trim().toUpperCase() || 'EV-8M2P9';
    const existing = chatThreads.find((t) => t.evverseId.toUpperCase() === clean);
    if (existing) {
      openConversation(existing.id);
      return;
    }

    const name =
      contactName || (clean === 'EV-7R3K1' ? 'Andre Pierre' : `Friend (${clean})`);
    const initials = name
      .split(' ')
      .map((s) => s[0])
      .join('')
      .slice(0, 2)
      .toUpperCase();
    const threadId = sanitizeDocId(`thread-${Date.now()}`);
    const msgId = sanitizeDocId(`m-${Date.now()}`);

    void (async () => {
      try {
        await setDoc(
          doc(db, 'userProfiles', firebaseUser.uid, 'chatThreads', threadId),
          {
            id: threadId,
            ownerUid: firebaseUser.uid,
            name: sanitizeStr(name, 80, 'Friend'),
            initials: initials || 'EV',
            evverseId: sanitizeStr(clean, 20, 'EV-00000'),
            avatarBg: 'primary',
            lastMessage: 'Connected by QR code',
            lastTime: 'Just now',
            unreadCount: 0,
            muted: false,
            connectedNote: 'You connected by QR code',
            createdAt: serverTimestamp(),
            updatedAt: serverTimestamp(),
          }
        );
        await setDoc(
          doc(
            db,
            'userProfiles',
            firebaseUser.uid,
            'chatThreads',
            threadId,
            'messages',
            msgId
          ),
          {
            id: msgId,
            threadId,
            ownerUid: firebaseUser.uid,
            sender: 'them',
            text: `Hey! Excited to connect on Evverse (${clean}).`,
            time: 'Just now',
            createdAt: serverTimestamp(),
          }
        );
      } catch (error) {
        handleFirestoreError(
          error,
          OperationType.CREATE,
          `userProfiles/${firebaseUser.uid}/chatThreads/${threadId}`
        );
      }
    })();

    navigate('conversation', { threadId });
    showToast(`Connected with ${name}`);
  };

  const sendMessage = (threadId: string, text: string) => {
    const trimmed = sanitizeStr(text, BLUEPRINT_LIMITS.messageMax, '');
    if (!trimmed) return;
    if (!firebaseUser) {
      promptSignIn('Sign in with Google to send messages.');
      return;
    }
    const nowLabel = new Date().toLocaleTimeString([], {
      hour: 'numeric',
      minute: '2-digit',
    });
    const cleanThreadId = sanitizeDocId(threadId);
    const msgId = sanitizeDocId(`m-${Date.now()}`);

    void (async () => {
      try {
        await setDoc(
          doc(
            db,
            'userProfiles',
            firebaseUser.uid,
            'chatThreads',
            cleanThreadId,
            'messages',
            msgId
          ),
          {
            id: msgId,
            threadId: cleanThreadId,
            ownerUid: firebaseUser.uid,
            sender: 'me',
            text: trimmed,
            time: nowLabel,
            createdAt: serverTimestamp(),
          }
        );
        await updateDoc(
          doc(db, 'userProfiles', firebaseUser.uid, 'chatThreads', cleanThreadId),
          {
            lastMessage: sanitizeStr(trimmed, 500),
            lastTime: nowLabel,
            updatedAt: serverTimestamp(),
          }
        );
      } catch (error) {
        handleFirestoreError(
          error,
          OperationType.WRITE,
          `userProfiles/${firebaseUser.uid}/chatThreads/${cleanThreadId}/messages/${msgId}`
        );
      }
    })();
  };

  const toggleMuteThread = (threadId: string) => {
    const target = chatThreads.find((t) => t.id === threadId);
    if (!target) return;
    const nextMuted = !target.muted;
    if (firebaseUser) {
      const cleanId = sanitizeDocId(threadId);
      void updateDoc(
        doc(db, 'userProfiles', firebaseUser.uid, 'chatThreads', cleanId),
        {
          muted: nextMuted,
          updatedAt: serverTimestamp(),
        }
      ).catch((error) =>
        handleFirestoreError(
          error,
          OperationType.UPDATE,
          `userProfiles/${firebaseUser.uid}/chatThreads/${cleanId}`
        )
      );
    }
    showToast(target.muted ? 'Notifications unmuted' : 'Notifications muted');
  };

  const blockThread = (threadId: string) => {
    if (!firebaseUser) return;
    const target = chatThreads.find((t) => t.id === threadId);
    if (!target) return;
    const cleanThreadId = sanitizeDocId(threadId);
    const blkId = sanitizeDocId(`blk-${Date.now()}`);

    void (async () => {
      try {
        await deleteDoc(
          doc(db, 'userProfiles', firebaseUser.uid, 'chatThreads', cleanThreadId)
        );
        await setDoc(
          doc(db, 'userProfiles', firebaseUser.uid, 'blockedUsers', blkId),
          {
            id: blkId,
            ownerUid: firebaseUser.uid,
            name: sanitizeStr(target.name, 80, 'User'),
            initials: sanitizeStr(target.initials, 4, 'EV'),
            blockedDate: 'Blocked today',
            createdAt: serverTimestamp(),
          }
        );
      } catch (error) {
        handleFirestoreError(
          error,
          OperationType.WRITE,
          `userProfiles/${firebaseUser.uid}/blockedUsers/${blkId}`
        );
      }
    })();

    setCurrentNav({ screen: 'chat' });
    showToast(`${target.name} blocked`);
  };

  const deleteThread = (threadId: string) => {
    if (!firebaseUser) return;
    const cleanThreadId = sanitizeDocId(threadId);
    void deleteDoc(
      doc(db, 'userProfiles', firebaseUser.uid, 'chatThreads', cleanThreadId)
    ).catch((error) =>
      handleFirestoreError(
        error,
        OperationType.DELETE,
        `userProfiles/${firebaseUser.uid}/chatThreads/${cleanThreadId}`
      )
    );
    setCurrentNav({ screen: 'chat' });
    showToast('Chat deleted');
  };

  const unblockUser = (userId: string) => {
    if (!firebaseUser) return;
    const target = blockedUsers.find((u) => u.id === userId);
    const cleanId = sanitizeDocId(userId);
    void deleteDoc(
      doc(db, 'userProfiles', firebaseUser.uid, 'blockedUsers', cleanId)
    ).catch((error) =>
      handleFirestoreError(
        error,
        OperationType.DELETE,
        `userProfiles/${firebaseUser.uid}/blockedUsers/${cleanId}`
      )
    );
    if (target) showToast(`${target.name} unblocked`);
  };

  const resetEvverseId = () => {
    const nextId = generateEvverseId();
    setUser((prev) => ({ ...prev, evverseId: nextId }));
    if (firebaseUser) {
      void updateUserProfileFields(firebaseUser.uid, { evverseId: nextId });
    }
    showToast(`New Evverse ID: ${nextId}`);
    return nextId;
  };

  const updateUser = (partial: Partial<UserProfile>) => {
    if (!firebaseUser) {
      promptSignIn('Sign in with Google to save profile preferences.');
      return;
    }
    const sanitized: Record<string, unknown> = {};
    if (typeof partial.name === 'string') {
      sanitized.name = sanitizeStr(partial.name, BLUEPRINT_LIMITS.userNameMax, user.name);
    }
    if (typeof partial.bio === 'string') {
      sanitized.bio = sanitizeStr(partial.bio, BLUEPRINT_LIMITS.userBioMax, '');
    }
    if (typeof partial.location === 'string') {
      sanitized.location = sanitizeStr(partial.location, BLUEPRINT_LIMITS.userLocationMax, '');
    }
    if (typeof partial.locationAccess === 'boolean') {
      sanitized.locationAccess = partial.locationAccess;
    }
    if (typeof partial.pushNotifications === 'boolean') {
      sanitized.pushNotifications = partial.pushNotifications;
    }
    if (typeof partial.geofencedAlerts === 'boolean') {
      sanitized.geofencedAlerts = partial.geofencedAlerts;
    }
    if (typeof partial.organiserSubscribed === 'boolean') {
      sanitized.organiserSubscribed = partial.organiserSubscribed;
    }
    if (typeof partial.avatar === 'string') {
      sanitized.avatar = sanitizeStr(partial.avatar, BLUEPRINT_LIMITS.avatarMax, user.avatar);
    }

    setUser((prev) => ({ ...prev, ...partial }));
    if (Object.keys(sanitized).length > 0) {
      void updateUserProfileFields(firebaseUser.uid, sanitized);
    }
  };

  const resetAccountData = async () => {
    if (firebaseUser) {
      await clearUserAccountDocs(firebaseUser.uid);
      await signOut(auth);
    }
    setHistory([]);
    setCurrentNav({ screen: 'welcome' });
    showToast('Account data cleared');
  };

  const totalUnreadChats = useMemo(
    () => chatThreads.reduce((acc, t) => acc + t.unreadCount, 0),
    [chatThreads]
  );

  const unreadUpdatesCount = useMemo(
    () => updates.filter((u) => u.unread).length,
    [updates]
  );

  const pendingModerationCount = useMemo(
    () => moderationReports.filter((r) => r.status === 'pending').length,
    [moderationReports]
  );

  return (
    <EvverseContext.Provider
      value={{
        authReady,
        authLoading,
        signedIn,
        firebaseUid: firebaseUser?.uid || null,
        isAdminUser,
        user,
        events,
        savedIds,
        goingIds,
        purchasedTicketIds,
        updates,
        albums,
        photographerInvites,
        moderationReports,
        pendingModerationCount,
        chatRequests,
        chatThreads,
        blockedUsers,
        currentNav,
        totalUnreadChats,
        unreadUpdatesCount,
        toastMessage,
        authPromptReason,
        showToast,
        promptSignIn,
        dismissAuthPrompt,
        goToSignInFromPrompt,
        navigate,
        goBack,
        signInWithGoogle,
        skipSignIn,
        logOut,
        toggleSaveEvent,
        toggleGoingEvent,
        buyTicket,
        toggleLikeEvent,
        addEventComment,
        createEvent,
        updateEvent,
        deleteEvent,
        postOrganiserUpdate,
        markAllUpdatesRead,
        markUpdateRead,
        addOfficialAlbumMedia,
        createPhotographerInvite,
        revokePhotographerInvite,
        approvePhotographerMedia,
        rejectPhotographerMedia,
        submitMediaReport,
        adminRemoveMedia,
        adminRemoveAlbum,
        adminDismissReport,
        acceptChatRequest,
        blockChatRequest,
        openConversation,
        openOrganiserChat,
        startChatByCode,
        sendMessage,
        toggleMuteThread,
        blockThread,
        deleteThread,
        unblockUser,
        resetEvverseId,
        updateUser,
        resetAccountData,
      }}
    >
      {children}
    </EvverseContext.Provider>
  );
};

export function useEvverse() {
  const ctx = useContext(EvverseContext);
  if (!ctx) throw new Error('useEvverse must be used within EvverseProvider');
  return ctx;
}
