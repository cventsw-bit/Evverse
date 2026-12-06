/**
 * Phase 0: Dirty Dozen Adversarial Payload Verification Spec for Evverse Firestore Rules.
 * Defines the 12 adversarial payloads tested against the Eight Pillars invariants.
 */

export interface AdversarialTestCase {
  id: string;
  name: string;
  path: string;
  operation: 'get' | 'list' | 'create' | 'update' | 'delete';
  actor: {
    uid: string | null;
    email?: string;
    emailVerified?: boolean;
  };
  payload?: Record<string, unknown>;
  expectedResult: 'PERMISSION_DENIED';
  enforcedByPillar: string;
}

export const DIRTY_DOZEN_PAYLOADS: AdversarialTestCase[] = [
  {
    id: 'DD-01',
    name: 'Shadow field privilege escalation on UserProfile create',
    path: '/userProfiles/userA',
    operation: 'create',
    actor: { uid: 'userA', email: 'maya@example.com', emailVerified: true },
    payload: {
      uid: 'userA',
      name: 'Maya',
      bio: 'Music',
      location: 'Castries',
      evverseId: 'EV-4K9Q2',
      avatar: 'https://example.com/a.jpg',
      locationAccess: true,
      pushNotifications: true,
      geofencedAlerts: true,
      organiserSubscribed: false,
      trialDaysLeft: 14,
      savedIds: [],
      goingIds: [],
      purchasedTicketIds: [],
      isAdmin: true,
    },
    expectedResult: 'PERMISSION_DENIED',
    enforcedByPillar: 'Pillar 2 (hasOnly strict keys)',
  },
  {
    id: 'DD-02',
    name: 'Cross-user PII read on PrivateAccountInfo',
    path: '/userProfiles/userA/private/info',
    operation: 'get',
    actor: { uid: 'userB', email: 'other@example.com', emailVerified: true },
    expectedResult: 'PERMISSION_DENIED',
    enforcedByPillar: 'Pillar 6 (PII Isolation)',
  },
  {
    id: 'DD-03',
    name: 'Unverified admin email spoof attack',
    path: '/albums/album-rodney-bay-2026',
    operation: 'delete',
    actor: { uid: 'attacker', email: 'devstar2073@gcplab.me', emailVerified: false },
    expectedResult: 'PERMISSION_DENIED',
    enforcedByPillar: 'Phase 5 (email_verified == true)',
  },
  {
    id: 'DD-04',
    name: 'Organiser UID spoofing on Event creation',
    path: '/events/ev-spoof-1',
    operation: 'create',
    actor: { uid: 'userA', email: 'a@example.com', emailVerified: true },
    payload: {
      id: 'ev-spoof-1',
      title: 'Spoofed Fete',
      organiserUid: 'userB',
      visibility: 'public',
    },
    expectedResult: 'PERMISSION_DENIED',
    enforcedByPillar: 'Pillar 2 (Identity Integrity)',
  },
  {
    id: 'DD-05',
    name: 'Invited photographer self-approval bypass',
    path: '/albums/album-castries-steelpan-2026/media/gal-bypass-1',
    operation: 'create',
    actor: { uid: 'photographer1', email: 'ph@example.com', emailVerified: true },
    payload: {
      id: 'gal-bypass-1',
      albumId: 'album-castries-steelpan-2026',
      eventId: 'castries-steelpan-sunset',
      uploadedByUid: 'photographer1',
      uploadedByRole: 'photographer',
      status: 'approved',
      inviteId: 'inv-cs-1',
    },
    expectedResult: 'PERMISSION_DENIED',
    enforcedByPillar: 'Pillar 1 & 4 (Photographer pending gate)',
  },
  {
    id: 'DD-06',
    name: 'Single-event photographer invite reused on wrong event album',
    path: '/albums/album-rodney-bay-2026/media/gal-wrong-ev',
    operation: 'create',
    actor: { uid: 'photographer1', email: 'ph@example.com', emailVerified: true },
    payload: {
      id: 'gal-wrong-ev',
      albumId: 'album-rodney-bay-2026',
      eventId: 'rodney-bay-paint-powder',
      uploadedByUid: 'photographer1',
      uploadedByRole: 'photographer',
      status: 'pending',
      inviteId: 'inv-cs-1',
    },
    expectedResult: 'PERMISSION_DENIED',
    enforcedByPillar: 'Pillar 1 (Master Gate invite.eventId == album.eventId)',
  },
  {
    id: 'DD-07',
    name: 'Uninvited attendee attempts to upload photo to official album',
    path: '/albums/album-rodney-bay-2026/media/gal-visitor',
    operation: 'create',
    actor: { uid: 'visitor1', email: 'v@example.com', emailVerified: true },
    payload: {
      id: 'gal-visitor',
      albumId: 'album-rodney-bay-2026',
      eventId: 'rodney-bay-paint-powder',
      uploadedByUid: 'visitor1',
      uploadedByRole: 'organiser',
      status: 'approved',
      inviteId: '',
    },
    expectedResult: 'PERMISSION_DENIED',
    enforcedByPillar: 'Pillar 1 (Organiser ownership or active invite check)',
  },
  {
    id: 'DD-08',
    name: 'Unfiltered list query scraping pending photographer uploads',
    path: '/albums/album-castries-steelpan-2026/media',
    operation: 'list',
    actor: { uid: 'visitor1', email: 'v@example.com', emailVerified: true },
    expectedResult: 'PERMISSION_DENIED',
    enforcedByPillar: 'Pillar 8 (Query Enforcer resource.data.status == approved)',
  },
  {
    id: 'DD-09',
    name: 'Non-admin mutating or reopening ModerationReport status',
    path: '/moderationReports/rep-1',
    operation: 'update',
    actor: { uid: 'userA', email: 'a@example.com', emailVerified: true },
    payload: {
      status: 'dismissed',
    },
    expectedResult: 'PERMISSION_DENIED',
    enforcedByPillar: 'Pillar 4 & Phase 4 Rule 6 (Admin-only moderation & terminal lock)',
  },
  {
    id: 'DD-10',
    name: 'Immutable createdAt and organiserUid tampering on Event update',
    path: '/events/ev-custom-1',
    operation: 'update',
    actor: { uid: 'userA', email: 'a@example.com', emailVerified: true },
    payload: {
      organiserUid: 'userB',
      createdAt: '2020-01-01T00:00:00Z',
    },
    expectedResult: 'PERMISSION_DENIED',
    enforcedByPillar: 'Phase 4 Rule 12 (Immortal fields)',
  },
  {
    id: 'DD-11',
    name: 'ID Poisoning via path traversal string',
    path: '/events/bad..id/slash',
    operation: 'create',
    actor: { uid: 'userA', email: 'a@example.com', emailVerified: true },
    expectedResult: 'PERMISSION_DENIED',
    enforcedByPillar: 'Pillar 3 (Path Variable Hardening)',
  },
  {
    id: 'DD-12',
    name: 'Client timestamp forgery on EventUpdate',
    path: '/updates/upd-forge-1',
    operation: 'create',
    actor: { uid: 'userA', email: 'a@example.com', emailVerified: true },
    payload: {
      id: 'upd-forge-1',
      createdAt: '1999-12-31T23:59:59Z',
    },
    expectedResult: 'PERMISSION_DENIED',
    enforcedByPillar: 'Phase 4 Rule 13 (Temporal Integrity request.time)',
  },
];

export function verifyDirtyDozenSpecs(): boolean {
  return (
    DIRTY_DOZEN_PAYLOADS.length === 12 &&
    DIRTY_DOZEN_PAYLOADS.every((tc) => tc.expectedResult === 'PERMISSION_DENIED')
  );
}
