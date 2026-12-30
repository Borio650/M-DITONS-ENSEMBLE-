# Security Specification — MÉDITONS ENSEMBLE

## 1. Data Invariants
1. **Admin/User Separation**: Only the verified administrator (`dalougouboris650@gmail.com` with `email_verified == true` or UID present in `/admins/{uid}`) may read or write `/admin_drafts/{date}` and `/admin_notes/{noteId}`, or publish/modify `/published_meditations/{date}` and `/public_settings/{settingId}`.
2. **Public Reads Only on Published Data**: Unauthenticated and non-admin users may only read `/published_meditations/{date}` and `/public_settings/featured`. Drafts, internal editorial notes, and admin checklists are never readable outside `isAdmin()`.
3. **Strict User Privacy & PII Isolation**: Every document under `/users/{uid}`, `/users/{uid}/notes/{date}`, and `/users/{uid}/calendar_sync/{syncId}` is readable and writable exclusively by its verified owner (`request.auth.uid == uid && request.auth.token.email_verified == true`). Blanket `list` on `/users` is denied.
4. **No Self-Assigned Roles**: `/users/{uid}` rejects any ghost field such as `role` or `isAdmin` via strict `keys().hasOnly(...)`. Only `isAdmin()` can write to `/admins/{uid}`.
5. **No Stored Tokens**: OAuth access tokens for Google Calendar stay strictly in browser JS memory and are never stored in Firestore, `localStorage`, or `sessionStorage`.
6. **Temporal & ID Integrity**: All document IDs are strictly validated via `isValidId()` / `isValidDate2027()`, and all `updatedAt`/`createdAt` timestamps must match server `request.time`.

## 2. The "Dirty Dozen" Attack Payloads (All Must Fail with PERMISSION_DENIED)
1. **Unverified Admin Email Spoof**: Write `/published_meditations/2027-01-01` with `email: "dalougouboris650@gmail.com"`, `email_verified: false`.
2. **Regular User Draft Snooping**: `GET /admin_drafts/2027-01-01` as a verified non-admin user.
3. **Regular User Admin Note Injection**: `CREATE /admin_notes/note1` as a verified non-admin user.
4. **Self-Promotion to Admin**: `CREATE /admins/{myUid}` with `{ uid: myUid, email: "me@example.com" }` as a non-admin user.
5. **Shadow Role Field on User Profile**: `CREATE /users/{myUid}` including extra field `role: "admin"` or `isAdmin: true`.
6. **Cross-User Note Snooping**: `GET /users/{otherUid}/notes/2027-01-01` as `{myUid}`.
7. **Cross-User Profile Hijack**: `UPDATE /users/{otherUid}` with `{ ownerId: myUid }`.
8. **Invalid Date ID Poisoning**: `CREATE /published_meditations/../../../hack` or a 1,500-char string ID as admin.
9. **Oversized Verse Payload (Denial of Wallet)**: `CREATE /published_meditations/2027-01-01` with a 5,000-character `verse` field (limit `1800`).
10. **Forged Client Timestamp**: `CREATE /users/{myUid}/notes/2027-01-01` with `updatedAt` set to a past client timestamp instead of `request.time`.
11. **OAuth Token Leakage Attempt**: `CREATE /users/{myUid}/calendar_sync/state` including extra field `accessToken: "ya29..."`.
12. **Blanket User List Scraping**: `LIST /users` as any user (including admin).
