# Evverse Firestore Security Specification (Phase 0)

## 1. Data Invariants
1. **Identity Integrity**: Every user-owned document (`UserProfile`, `PrivateAccountInfo`, `ChatThread`, `ChatMessage`, `ChatRequest`, `BlockedUser`) must satisfy `uid == request.auth.uid` or `ownerUid == request.auth.uid`, and verified Google email (`request.auth.token.email_verified == true`) is required for writes.
2. **PII Isolation**: User email addresses are isolated in `/userProfiles/{userId}/private/{infoId}` and `/userProfiles/{userId}` itself is strictly `isOwner(userId) || isAdmin()`, with `allow list: if false;` on `userProfiles`.
3. **Path Variable Hardening**: Every `get`, `create`, `update`, `delete` match validates `isValidId()` (`^[a-zA-Z0-9_\-]+$`, max 128 chars).
4. **Master Gate & Relational Sync**: All subcollections (`private`, `chatThreads`, `messages`, `chatRequests`, `blockedUsers`, `likes`, `comments`, `media`) verify existence and/or ownership of their parent document via `exists()` or `get()`.
5. **Hidden Pending Photographer Uploads**: Visitors cannot upload to albums. Invited photographers can only create `AlbumMedia` with `status == 'pending'`, `uploadedByRole == 'photographer'`, matching an active `PhotographerInvite` for the same `eventId`. Visitors can only read `media` where `status == 'approved'`.
6. **Terminal State Locking on Moderation**: Once a `ModerationReport` transitions from `'pending'` to `'removed'` or `'dismissed'`, no further mutations are permitted without `isAdmin()`.
7. **Atomic Likes Sync**: Creating or deleting `/events/{eventId}/likes/{userId}` pairs atomically with `/events/{eventId}` `likes` count via `existsAfter` / `getAfter`.
8. **Temporal Integrity**: All `createdAt` and `updatedAt` fields must equal `request.time`, and `createdAt` + `uid`/`organiserUid` are immutable on update.

## 2. The "Dirty Dozen" Adversarial Payloads
1. **Ghost Shadow Field on UserProfile**: `POST /userProfiles/userA` with valid fields + `isAdmin: true`. -> `PERMISSION_DENIED`.
2. **Cross-User PII Read**: Authenticated `userB` requests `GET /userProfiles/userA/private/info`. -> `PERMISSION_DENIED`.
3. **Unverified Email Admin Spoof**: Token `{ email: 'devstar2073@gcplab.me', email_verified: false }` attempts `DELETE /albums/a1`. -> `PERMISSION_DENIED`.
4. **Identity Spoofing on Event Creation**: `userA` creates `/events/ev1` with `organiserUid: 'userB'`. -> `PERMISSION_DENIED`.
5. **Photographer Self-Approval Bypass**: Invited photographer creates `/albums/a1/media/m1` with `uploadedByRole: 'photographer', status: 'approved'`. -> `PERMISSION_DENIED`.
6. **Wrong-Event Photographer Invite**: Photographer uses invite valid for `eventA` to upload media to `albumB` (`eventB`). -> `PERMISSION_DENIED`.
7. **Visitor Uninvited Album Upload**: Non-organiser signed-in visitor without an invite creates `/albums/a1/media/m2`. -> `PERMISSION_DENIED`.
8. **Pending Media Leak via List Query**: Visitor lists `/albums/a1/media` without filtering `status == 'approved'`. -> `PERMISSION_DENIED`.
9. **Moderation Status Backdate / Reopen**: Non-admin user updates `/moderationReports/rep1` from `'removed'` to `'pending'`. -> `PERMISSION_DENIED`.
10. **Immutable CreatedAt / OrganiserUid Tamper**: Organiser updates `/events/ev1` changing `createdAt` or `organiserUid`. -> `PERMISSION_DENIED`.
11. **Oversized Array / ID Poisoning**: User updates `/userProfiles/userA` with `savedIds` array > 50 items or invalid doc ID `../etc/passwd`. -> `PERMISSION_DENIED`.
12. **Client Timestamp Forgery**: Organiser creates `/updates/u1` with client-supplied past timestamp instead of `request.time`. -> `PERMISSION_DENIED`.
