/**
 * NEXO AI CORE — Firestore Security Rules Adversarial Test Suite (Dirty Dozen)
 * Verifies all 12 adversarial payloads against the Eight Pillars of Hardened Rules.
 */

export interface AdversarialTestCase {
  id: number;
  name: string;
  operation: 'get' | 'list' | 'create' | 'update' | 'delete';
  path: string;
  auth: { uid: string; email: string; email_verified: boolean } | null;
  payload?: Record<string, unknown>;
  expectedOutcome: 'PERMISSION_DENIED';
}

export const DIRTY_DOZEN_SECURITY_TESTS: AdversarialTestCase[] = [
  {
    id: 1,
    name: 'Identity Spoofing on Business Create',
    operation: 'create',
    path: '/businesses/biz_mxl_01',
    auth: { uid: 'attacker_1', email: 'attacker@example.com', email_verified: true },
    payload: { businessId: 'biz_mxl_01', ownerUid: 'victim_99' },
    expectedOutcome: 'PERMISSION_DENIED',
  },
  {
    id: 2,
    name: 'Unverified Email Write Attempt',
    operation: 'create',
    path: '/businesses/biz_mxl_01',
    auth: { uid: 'user_1', email: 'user@example.com', email_verified: false },
    payload: { businessId: 'biz_mxl_01', ownerUid: 'user_1' },
    expectedOutcome: 'PERMISSION_DENIED',
  },
  {
    id: 3,
    name: 'Shadow Field Injection (Ghost Field isVerified)',
    operation: 'create',
    path: '/businesses/biz_mxl_01',
    auth: { uid: 'user_1', email: 'user@example.com', email_verified: true },
    payload: { businessId: 'biz_mxl_01', ownerUid: 'user_1', isVerified: true },
    expectedOutcome: 'PERMISSION_DENIED',
  },
  {
    id: 4,
    name: 'Path ID Mismatch',
    operation: 'create',
    path: '/businesses/biz_mxl_01',
    auth: { uid: 'user_1', email: 'user@example.com', email_verified: true },
    payload: { businessId: 'biz_mxl_DIFFERENT', ownerUid: 'user_1' },
    expectedOutcome: 'PERMISSION_DENIED',
  },
  {
    id: 5,
    name: 'Forged Client Timestamp',
    operation: 'create',
    path: '/businesses/biz_mxl_01',
    auth: { uid: 'user_1', email: 'user@example.com', email_verified: true },
    payload: { businessId: 'biz_mxl_01', ownerUid: 'user_1', createdAt: '2020-01-01T00:00:00Z' },
    expectedOutcome: 'PERMISSION_DENIED',
  },
  {
    id: 6,
    name: 'Orphaned Prospect Write Without Parent Business',
    operation: 'create',
    path: '/businesses/non_existent_biz/prospects/prosp_01',
    auth: { uid: 'user_1', email: 'user@example.com', email_verified: true },
    payload: { prospectId: 'prosp_01', businessId: 'non_existent_biz', ownerUid: 'user_1' },
    expectedOutcome: 'PERMISSION_DENIED',
  },
  {
    id: 7,
    name: 'Cross-Tenant Prospect Read',
    operation: 'get',
    path: '/businesses/biz_user_A/prospects/prosp_01',
    auth: { uid: 'user_B', email: 'userb@example.com', email_verified: true },
    expectedOutcome: 'PERMISSION_DENIED',
  },
  {
    id: 8,
    name: 'Blanket List Query Scraping Across Businesses',
    operation: 'list',
    path: '/businesses',
    auth: { uid: 'user_B', email: 'userb@example.com', email_verified: true },
    expectedOutcome: 'PERMISSION_DENIED',
  },
  {
    id: 9,
    name: 'Terminal State Mutation on Closed Prospect',
    operation: 'update',
    path: '/businesses/biz_mxl_01/prospects/prosp_closed',
    auth: { uid: 'user_1', email: 'user@example.com', email_verified: true },
    payload: { status: 'nuevo' },
    expectedOutcome: 'PERMISSION_DENIED',
  },
  {
    id: 10,
    name: 'Immutable Field Tampering (ownerUid / createdAt)',
    operation: 'update',
    path: '/businesses/biz_mxl_01',
    auth: { uid: 'user_1', email: 'user@example.com', email_verified: true },
    payload: { ownerUid: 'another_uid' },
    expectedOutcome: 'PERMISSION_DENIED',
  },
  {
    id: 11,
    name: 'Value Poisoning on aiScore (Out of range 250)',
    operation: 'update',
    path: '/businesses/biz_mxl_01/prospects/prosp_01',
    auth: { uid: 'user_1', email: 'user@example.com', email_verified: true },
    payload: { aiScore: 250 },
    expectedOutcome: 'PERMISSION_DENIED',
  },
  {
    id: 12,
    name: 'Audit Log Tampering / Deletion',
    operation: 'delete',
    path: '/businesses/biz_mxl_01/activityLogs/log_01',
    auth: { uid: 'user_1', email: 'user@example.com', email_verified: true },
    expectedOutcome: 'PERMISSION_DENIED',
  },
];
