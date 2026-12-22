/**
 * Security Rules Verification Suite (Payload-First TDD)
 * Validates hardened rules invariants across all 7 collections in firebase-blueprint.json.
 */
import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';

const rulesPath = path.resolve(process.cwd(), 'firestore.rules');
const draftPath = path.resolve(process.cwd(), 'DRAFT_firestore.rules');

function readActiveRules(): string {
  if (fs.existsSync(rulesPath)) return fs.readFileSync(rulesPath, 'utf8');
  return fs.readFileSync(draftPath, 'utf8');
}

test('Firestore rules enforce default-deny safety net and rules_version 2', () => {
  const rules = readActiveRules();
  assert.match(rules, /rules_version\s*=\s*'2';/);
  assert.match(rules, /match \/\{document=\*\*\}\s*\{\s*allow read, write: if false;\s*\}/);
});

test('Firestore rules verify email_verified on admin email check (anti-spoofing)', () => {
  const rules = readActiveRules();
  assert.match(rules, /request\.auth\.token\.email_verified\s*==\s*true/);
  assert.match(rules, /alexanderbanton\.dev@gmail\.com/);
  assert.match(rules, /alexanderbanton850@gmail\.com/);
});

test('Firestore rules validate every collection in firebase-blueprint.json', () => {
  const rules = readActiveRules();
  const blueprint = JSON.parse(
    fs.readFileSync(path.resolve(process.cwd(), 'firebase-blueprint.json'), 'utf8')
  );
  const paths = Object.keys(blueprint.firestore);
  for (const collectionPath of paths) {
    const cleanPath = collectionPath.replace(/^\//, '');
    assert.ok(rules.includes(`match /${cleanPath}`), `Missing match block for ${collectionPath}`);
  }
});

test('Firestore rules enforce anti-update-gap validation helpers and strict keys', () => {
  const rules = readActiveRules();
  assert.match(rules, /function isValidProject\(data\)/);
  assert.match(rules, /function isValidMilestone\(data\)/);
  assert.match(rules, /function isValidPortfolioSettings\(data\)/);
  assert.match(rules, /function isValidAnalyticsSummary\(data\)/);
  assert.match(rules, /function isValidViewEvent\(data\)/);
  assert.match(rules, /function isValidInquiry\(data\)/);
  assert.match(rules, /function isValidImageList\(listVal, maxLen\)/);
  assert.match(rules, /affectedKeys\(\)\.hasOnly\(/);
  assert.match(rules, /incoming\(\)\.createdAt\s*==\s*existing\(\)\.createdAt/);
  assert.match(rules, /incoming\(\)\.ownerId\s*==\s*existing\(\)\.ownerId/);
});

test('Firestore rules isolate PII inquiries strictly to admin reads', () => {
  const rules = readActiveRules();
  const inquiryBlock = rules.slice(rules.indexOf('match /inquiries/{inquiryId}'));
  assert.match(inquiryBlock, /allow get: if isValidId\(inquiryId\) && isAdmin\(\);/);
  assert.match(inquiryBlock, /allow list: if isBootstrappedAdmin\(\);/);
});

test('Firestore rules lock settings/profile writes and milestone mutations strictly to admins', () => {
  const rules = readActiveRules();
  const settingsBlock = rules.slice(
    rules.indexOf('match /settings/{settingId}'),
    rules.indexOf('match /analytics/{metricId}')
  );
  assert.match(settingsBlock, /settingId == 'profile'/);
  assert.match(settingsBlock, /allow list: if false;/);
  assert.match(settingsBlock, /isAdmin\(\)/);

  const milestoneBlock = rules.slice(
    rules.indexOf('match /milestones/{milestoneId}'),
    rules.indexOf('match /settings/{settingId}')
  );
  assert.match(milestoneBlock, /allow list: if resource\.data\.published == true \|\| isBootstrappedAdmin\(\);/);
  assert.match(milestoneBlock, /allow delete: if isValidId\(milestoneId\) && isAdmin\(\);/);
});

test('Firestore rules enforce bounded custom category strings and guarded customCategories list', () => {
  const rules = readActiveRules();
  assert.match(
    rules,
    /data\.category is string && data\.category\.size\(\) >= 2 && data\.category\.size\(\) <= 40/
  );
  assert.match(rules, /isValidStringList\(data\.customCategories, 20\)/);
});

