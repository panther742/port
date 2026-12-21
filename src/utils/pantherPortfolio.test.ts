import test from 'node:test';
import assert from 'node:assert/strict';
import { DEFAULT_PANTHER_STATE } from '../data/pantherData';
import {
  clampProficiency,
  createEditableProjectCard,
  filterProjectCards,
  parseSavedPantherState,
  removeProjectCardById,
  updateProjectCardById,
  validateContactForm,
} from './pantherPortfolio';

test('DEFAULT_PANTHER_STATE strictly preserves resume facts with zero invented software or experience', () => {
  assert.equal(DEFAULT_PANTHER_STATE.name, 'Parth Ahir');
  assert.equal(DEFAULT_PANTHER_STATE.creativeIdentity, 'PANTHER');
  assert.equal(DEFAULT_PANTHER_STATE.experiences.length, 2);
  assert.equal(DEFAULT_PANTHER_STATE.experiences[0].company, 'Ajmera Fashion');
  assert.equal(DEFAULT_PANTHER_STATE.experiences[0].role, 'Graphics Designer (Leader)');
  assert.equal(DEFAULT_PANTHER_STATE.experiences[0].statusLabel, 'Currently Working');
  assert.equal(DEFAULT_PANTHER_STATE.experiences[0].duration, 'Currently Working');
  assert.equal(DEFAULT_PANTHER_STATE.experiences[0].isCurrent, true);
  assert.equal(DEFAULT_PANTHER_STATE.experiences[1].company, 'Vihan Art Studio');
  assert.equal(DEFAULT_PANTHER_STATE.experiences[1].location, 'Vesu, Surat');
  assert.equal(DEFAULT_PANTHER_STATE.experiences[1].duration, '2 Years 6 Months');
  assert.equal(DEFAULT_PANTHER_STATE.experiences[1].statusLabel, 'Completed');
  assert.equal(DEFAULT_PANTHER_STATE.experiences[1].isCurrent, false);
  assert.equal(DEFAULT_PANTHER_STATE.experiences[1].role, 'Graphics Designer (Leader)');
  assert.equal(DEFAULT_PANTHER_STATE.software.length, 2);
  assert.equal(DEFAULT_PANTHER_STATE.software[0].name, 'CorelDRAW');
  assert.equal(DEFAULT_PANTHER_STATE.software[0].proficiency, 99);
  assert.equal(DEFAULT_PANTHER_STATE.software[1].name, 'Adobe Photoshop');
  assert.equal(DEFAULT_PANTHER_STATE.software[1].proficiency, 50);
  assert.equal(DEFAULT_PANTHER_STATE.specializations.length, 5);
  assert.equal(DEFAULT_PANTHER_STATE.skills.length, 7);
  assert.equal(DEFAULT_PANTHER_STATE.services.length, 5);
  assert.equal(DEFAULT_PANTHER_STATE.education.length, 2);
  assert.equal(DEFAULT_PANTHER_STATE.contact.email, 'Parthahir3492@gmail.com');
  assert.equal(DEFAULT_PANTHER_STATE.contact.phone, '+91 701640 3539');
  assert.equal(DEFAULT_PANTHER_STATE.contact.linkedin, 'https://www.linkedin.com/in/panther-z7');
  assert.equal(DEFAULT_PANTHER_STATE.contact.instagram, 'https://www.instagram.com/parth_z74/');
});

test('clampProficiency enforces 0–100 integer bounds', () => {
  assert.equal(clampProficiency(99), 99);
  assert.equal(clampProficiency(140), 100);
  assert.equal(clampProficiency(-12), 0);
  assert.equal(clampProficiency(Number.NaN), 0);
});

test('editable portfolio project cards filter, update, and remove cleanly', () => {
  const created = createEditableProjectCard({
    title: 'Custom Laser Panel Vector',
    category: 'Laser Cutting Design',
    description: 'Closed-path CorelDRAW vector geometry for architectural screen.',
    toolUsed: 'CorelDRAW',
    imageUrl: 'data:image/png;base64,AAAA',
  });

  const list = [...DEFAULT_PANTHER_STATE.projects, created];
  const laserOnly = filterProjectCards(list, 'Laser Cutting Design');
  assert.equal(laserOnly.length, 2);

  const updated = updateProjectCardById(list, created.id, { title: 'Updated Laser Vector' });
  assert.equal(updated.find((p) => p.id === created.id)?.title, 'Updated Laser Vector');
  assert.equal(updated.find((p) => p.id === created.id)?.isPlaceholderSlot, false);

  const afterRemove = removeProjectCardById(updated, created.id);
  assert.equal(afterRemove.length, DEFAULT_PANTHER_STATE.projects.length);
});

test('parseSavedPantherState gracefully falls back on malformed JSON and merges partial updates', () => {
  const fallback = parseSavedPantherState('{broken json');
  assert.equal(fallback.name, 'Parth Ahir');

  const merged = parseSavedPantherState(JSON.stringify({ aboutMe: 'Updated custom bio' }));
  assert.equal(merged.aboutMe, 'Updated custom bio');
  assert.equal(merged.software.length, 2);

  const legacyContact = parseSavedPantherState(
    JSON.stringify({ contact: { email: 'old@example.com' } })
  );
  assert.equal(legacyContact.contact.email, 'old@example.com');
  assert.equal(legacyContact.contact.linkedin, DEFAULT_PANTHER_STATE.contact.linkedin);
  assert.equal(legacyContact.contact.instagram, DEFAULT_PANTHER_STATE.contact.instagram);
});

test('validateContactForm rejects empty/invalid submissions and accepts complete inquiries', () => {
  const empty = validateContactForm({ name: '', email: '', service: '', brief: '' });
  assert.equal(empty.valid, false);
  assert.ok(empty.errors.name);
  assert.ok(empty.errors.email);
  assert.ok(empty.errors.service);
  assert.ok(empty.errors.brief);

  const valid = validateContactForm({
    name: 'Rohan Patel',
    email: 'rohan@example.com',
    service: 'Logo Design',
    brief: 'Need a CorelDRAW vector logo and print-ready stationery design for my studio.',
  });
  assert.equal(valid.valid, true);
  assert.deepEqual(valid.errors, {});
});
