'use strict';
const test = require('node:test');
const assert = require('node:assert/strict');
const {
  CAPABILITIES, listProfiles, getProfile, createDraftProfileSelection,
  previewNavigation, getApprovedCapabilities,
} = require('./profileEngine.cjs');

test('six business profiles are registered', () => {
  assert.deepEqual(listProfiles().map(p => p.id).sort(),
    ['beauty','boutique','cafeteria','general','hardware','minimarket']);
});
test('hardware capabilities include measurable goods and quotes', () => {
  const p = getProfile('hardware');
  assert.ok(p.suggestedCapabilities.includes('measured_items'));
  assert.ok(p.suggestedCapabilities.includes('quotations'));
  assert.ok(!p.suggestedCapabilities.includes('appointments'));
});
test('boutique supports variant SKUs; beauty proposes appointments', () => {
  assert.ok(getProfile('boutique').suggestedCapabilities.includes('variants'));
  assert.ok(getProfile('beauty').suggestedCapabilities.includes('appointments'));
});
test('all capability references are declared', () => {
  for (const p of listProfiles()) {
    for (const id of p.suggestedCapabilities) assert.ok(Object.hasOwn(CAPABILITIES, id));
  }
});
test('draft retains tenant scope and never enables capabilities automatically', () => {
  const draft = createDraftProfileSelection('tenant-a', 'hardware');
  assert.equal(draft.tenantId, 'tenant-a');
  assert.equal(draft.status, 'draft');
  assert.deepEqual(draft.enabledCapabilities, []);
});
test('invalid business IDs or empty tenant are rejected', () => {
  assert.throws(() => getProfile('__proto__'), /UNKNOWN_BUSINESS_PROFILE/);
  assert.throws(() => createDraftProfileSelection('', 'hardware'), /TENANT_REQUIRED/);
  assert.throws(() => createDraftProfileSelection('a', 'missing'), /UNKNOWN_BUSINESS_PROFILE/);
});
test('proposal navigation is explicitly unavailable', () => {
  const nav = previewNavigation('hardware');
  assert.ok(nav.some(x => x.moduleId === 'quotations'));
  assert.ok(nav.every(x => x.availability === 'proposal_only'));
});
test('approved abilities are intersected; server remains enforcement authority', () => {
  assert.deepEqual(getApprovedCapabilities('hardware', ['quotations','appointments','barcodes']),
    ['quotations','barcodes']);
  assert.deepEqual(getApprovedCapabilities('hardware'), []);
  assert.throws(() => getApprovedCapabilities('hardware', 'quotations'), /INVALID_APPROVAL_LIST/);
});
test('consumer mutation cannot modify global registry', () => {
  const p = getProfile('hardware');
  p.suggestedCapabilities.push('appointments');
  assert.ok(!getProfile('hardware').suggestedCapabilities.includes('appointments'));
});
