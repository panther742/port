import test from 'node:test';
import assert from 'node:assert/strict';
import {
  DEFAULT_ADMIN_SETTINGS,
  DEFAULT_ARENA_BASE_URL,
  DEFAULT_GEMINI_MODEL,
  getAdminPasscode,
  parseAdminSettings,
} from './adminSettings';

test('parseAdminSettings falls back to defaults on empty or malformed input', () => {
  assert.deepEqual(parseAdminSettings(null), DEFAULT_ADMIN_SETTINGS);
  assert.deepEqual(parseAdminSettings('{broken json'), DEFAULT_ADMIN_SETTINGS);
  assert.deepEqual(parseAdminSettings('null'), DEFAULT_ADMIN_SETTINGS);
});

test('parseAdminSettings merges partial settings and normalizes blanks', () => {
  const parsed = parseAdminSettings(
    JSON.stringify({
      aiProvider: 'arena',
      arenaApiKey: 'sk-test-123',
      geminiModel: '   ',
      arenaBaseUrl: '',
      arenaModel: 'arena-pro',
    })
  );
  assert.equal(parsed.aiProvider, 'arena');
  assert.equal(parsed.arenaApiKey, 'sk-test-123');
  assert.equal(parsed.geminiModel, DEFAULT_GEMINI_MODEL);
  assert.equal(parsed.arenaBaseUrl, DEFAULT_ARENA_BASE_URL);
  assert.equal(parsed.arenaModel, 'arena-pro');
  assert.equal(parsed.geminiApiKey, '');
});

test('parseAdminSettings rejects unknown providers and keeps known ones', () => {
  const invalid = parseAdminSettings(JSON.stringify({ aiProvider: 'hacked' }));
  assert.equal(invalid.aiProvider, DEFAULT_ADMIN_SETTINGS.aiProvider);

  for (const provider of ['gemini', 'arena', 'offline'] as const) {
    const valid = parseAdminSettings(JSON.stringify({ aiProvider: provider }));
    assert.equal(valid.aiProvider, provider);
  }
});

test('admin passcode defaults to panther742 when no env override exists', () => {
  assert.equal(getAdminPasscode(), 'panther742');
});
