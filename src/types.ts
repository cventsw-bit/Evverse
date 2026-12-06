export type ScreenId =
  | 'welcome'
  | 'auth'
  | 'discover'
  | 'plans'
  | 'calendar'
  | 'event-detail'
  | 'updates'
  | 'gallery'
  | 'album'
  | 'chat'
  | 'conversation'
  | 'scan-code'
  | 'my-qr'
  | 'notifications'
  | 'menu'
  | 'profile'
  | 'event-creator'
  | 'admin-moderation'
  | 'account-settings'
  | 'help';

export type EventCategory = 'Music' | 'Nightlife' | 'Beach' | 'Culture';
export type AlbumCategory = 'Nightlife' | 'Festivals' | 'Music';

export interface EventComment {
  id: string;
  author: string;
  rating: number;
  text: string;
  createdAt: string;
}

export interface EventUpdate {
  id: string;
  eventId: string;
  eventTitle: string;
  badgeLabel: string;
  title: string;
  body: string;
  timestamp: string;
  icon: 'schedule' | 'location_on' | 'near_me' | 'confirmation_number' | 'directions_bus';
  unread: boolean;
  ctaLabel: string;
}

export interface EventItem {
  id: string;
  title: string;
  description: string;
  dateLabel: string;
  dateIso?: string;
  timeRange: string;
  venue: string;
  venueFull: string;
  distanceKm: number;
  price: string;
  category: EventCategory;
  tags: string[];
  image: string;
  likes: number;
  likedByMe: boolean;
  rating: number;
  reviewCount: number;
  organiserName: string;
  organiserInitials: string;
  organiserId: string;
  organiserUid?: string;
  organiserThreadId: string;
  isDemoSeed?: boolean;
  latestUpdate?: {
    headline: string;
    detail: string;
  };
  pastMedia: string[];
  comments: EventComment[];
  isMine?: boolean;
}

export interface GalleryMediaItem {
  id: string;
  src: string;
  alt: string;
  isVideo?: boolean;
  durationSec?: number;
  caption: string;
  uploadedBy: string;
  uploadedByUid?: string;
  photographerName?: string;
  photographerInstagram?: string;
  status?: 'approved' | 'pending';
  uploadedByRole?: 'organiser' | 'photographer';
  inviteId?: string;
}

export interface GalleryAlbum {
  id: string;
  eventId: string;
  eventTitle: string;
  dateLabel: string;
  venue: string;
  category: AlbumCategory;
  coverImage: string;
  photographerName: string;
  photographerInstagram?: string;
  hashtag: string;
  editionLabel?: string;
  isEarlierEdition?: boolean;
  organiserUid?: string;
  maxPhotos?: number;
  maxVideoSec?: number;
  itemCount: number;
  items: GalleryMediaItem[];
}

export interface PhotographerInvite {
  id: string;
  eventId: string;
  eventTitle: string;
  inviteCode: string;
  inviteLink: string;
  photographerUserId?: string;
  photographerName: string;
  photographerInstagram?: string;
  createdAt: string;
  active: boolean;
}

export interface ModerationReport {
  id: string;
  albumId: string;
  albumTitle: string;
  mediaId: string;
  mediaSrc: string;
  mediaAlt: string;
  type: 'removal_request' | 'report';
  reason: string;
  submittedBy: string;
  submittedAt: string;
  status: 'pending' | 'removed' | 'dismissed';
}

export interface ChatMessage {
  id: string;
  sender: 'me' | 'them';
  text: string;
  time: string;
}

export interface ChatThread {
  id: string;
  name: string;
  initials: string;
  evverseId: string;
  avatarBg: 'primary' | 'secondary' | 'neutral';
  lastMessage: string;
  lastTime: string;
  unreadCount: number;
  muted: boolean;
  connectedNote: string;
  messages: ChatMessage[];
}

export interface ChatRequest {
  id: string;
  name: string;
  initials: string;
  evverseId: string;
  timeAgo: string;
}

export interface BlockedUser {
  id: string;
  name: string;
  initials: string;
  blockedDate: string;
}

export interface UserProfile {
  name: string;
  bio: string;
  location: string;
  evverseId: string;
  avatar: string;
  email: string;
  locationAccess: boolean;
  pushNotifications: boolean;
  geofencedAlerts: boolean;
  organiserSubscribed: boolean;
  trialDaysLeft: number;
}
