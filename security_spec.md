# NEXO AI CORE — Security Specification (Phase 0 TDD)

## 1. Data Invariants
1. **Multi-Tenant Business Isolation (`BusinessWorkspace`)**:
   - Every `/businesses/{businessId}` document belongs strictly to `ownerUid == request.auth.uid`.
   - `businessId` in the document body must match the path `{businessId}` and conform to `^[a-zA-Z0-9_\-]+$` (`<= 128` chars).
   - `createdAt` and `updatedAt` must equal `request.time`; `createdAt` and `ownerUid` are immutable on updates.
2. **Relational Sync & Terminal State (`SalesProspect`)**:
   - A `/businesses/{businessId}/prospects/{prospectId}` document can only be created, read, updated, or deleted if the parent `/businesses/{businessId}` exists and its `ownerUid == request.auth.uid` (Master Gate).
   - Once a prospect reaches terminal status `status == 'cerrado'`, further updates are blocked unless performed by an authorized admin (`isAdmin()`).
3. **Immutable Audit Trail (`AiActivityLog`)**:
   - `/businesses/{businessId}/activityLogs/{logId}` documents can only be created if the parent `/businesses/{businessId}` belongs to `request.auth.uid`.
   - Audit logs are append-only (`allow update, delete: if false;`).

## 2. The "Dirty Dozen" Payloads (Designed to Break Identity, Integrity, and State)
1. **Payload 1 (Identity Spoofing on Business Create)**: `ownerUid` set to `"victim-uid-999"` while authenticated as `"attacker-uid-111"`. -> `PERMISSION_DENIED`
2. **Payload 2 (Unverified Email Write)**: Valid business payload sent by a user with `email_verified: false`. -> `PERMISSION_DENIED`
3. **Payload 3 (Shadow Field Injection)**: Business creation payload includes `"isAdmin": true` ghost field. -> `PERMISSION_DENIED`
4. **Payload 4 (Path ID Mismatch / Poisoning)**: Creating `/businesses/biz-1` with body `businessId: "biz-2"`. -> `PERMISSION_DENIED`
5. **Payload 5 (Forged Client Timestamp)**: Creating `/businesses/biz-1` with a past/future timestamp instead of `request.time`. -> `PERMISSION_DENIED`
6. **Payload 6 (Orphaned Prospect Write)**: Creating `/businesses/non-existent-biz/prospects/p-1` without an existing parent workspace owned by the caller. -> `PERMISSION_DENIED`
7. **Payload 7 (Cross-Tenant Prospect Read)**: User B attempts `get` on `/businesses/biz-owned-by-A/prospects/p-1`. -> `PERMISSION_DENIED`
8. **Payload 8 (Blanket List Query Scraping)**: User B executes an unfiltered `list` query across `/businesses` without `where('ownerUid', '==', request.auth.uid)`. -> `PERMISSION_DENIED`
9. **Payload 9 (Terminal State Mutation)**: Updating a prospect whose existing `status` is `'cerrado'` to `'nuevo'` as a non-admin. -> `PERMISSION_DENIED`
10. **Payload 10 (Immutable Field Tampering)**: Updating `ownerUid` or `createdAt` on an existing `/businesses/biz-1` document. -> `PERMISSION_DENIED`
11. **Payload 11 (Value Poisoning on Whitelisted Key)**: Updating `aiScore` on a prospect with `"100"` (string instead of integer) or `250` (out of 0..100 bounds). -> `PERMISSION_DENIED`
12. **Payload 12 (Audit Log Tampering / Deletion)**: Attempting to `update` or `delete` an existing `/businesses/biz-1/activityLogs/log-1` document. -> `PERMISSION_DENIED`
