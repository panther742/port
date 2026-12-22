import test from 'node:test';
import assert from 'node:assert/strict';
import {
  ADMIN_SECRET_CODE,
  DEFAULT_ADMIN_SETTINGS,
  DEFAULT_ARENA_BASE_URL,
  DEFAULT_GEMINI_MODEL,
  parseAdminSettings,
} from './adminSettings';
import { getArenaAiSystemPrompt, getJrPantherSystemPrompt } from './jrPantherAi';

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

test('ADMIN_SECRET_CODE is PARTH3492', () => {
  assert.equal(ADMIN_SECRET_CODE, 'PARTH3492');
});

test('default and custom AI prompts keep the answer-first general-knowledge rule', () => {
  const defaultPrompt = getJrPantherSystemPrompt(DEFAULT_ADMIN_SETTINGS);
  assert.match(defaultPrompt, /ANSWER-FIRST GENERAL KNOWLEDGE/);
  assert.match(defaultPrompt, /do not say "I don't know"/);
  assert.match(defaultPrompt, /cover every requested part|answer every part/i);
  assert.match(defaultPrompt, /Never impose an arbitrary short-answer limit/);

  const custom = { ...DEFAULT_ADMIN_SETTINGS, customSystemPrompt: 'Be concise.' };
  assert.match(getJrPantherSystemPrompt(custom), /^Be concise\./);
  assert.match(getJrPantherSystemPrompt(custom), /MANDATORY ANSWER POLICY/);
  assert.match(getJrPantherSystemPrompt(custom), /Do not artificially shorten a response/);
  assert.match(getArenaAiSystemPrompt(custom), /MANDATORY ANSWER POLICY/);
});
