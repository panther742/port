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
  assert.equal(DEFAULT_PANTHER_STATE.experiences[0].role, 'Graphics Designer');
  assert.equal(DEFAULT_PANTHER_STATE.experiences[0].statusLabel, 'Currently Working');
  assert.equal(DEFAULT_PANTHER_STATE.experiences[0].duration, 'Currently Working');
  assert.equal(DEFAULT_PANTHER_STATE.experiences[0].isCurrent, true);
  assert.equal(DEFAULT_PANTHER_STATE.experiences[1].company, 'Vihaan Art Studio');
  assert.equal(DEFAULT_PANTHER_STATE.experiences[1].location, 'Vesu, Surat');
  assert.equal(DEFAULT_PANTHER_STATE.experiences[1].duration, '2 Years 6 Months');
  assert.equal(DEFAULT_PANTHER_STATE.experiences[1].statusLabel, 'Completed');
  assert.equal(DEFAULT_PANTHER_STATE.experiences[1].isCurrent, false);
  assert.equal(DEFAULT_PANTHER_STATE.experiences[1].role, 'Graphics Designer (Leader)');
  assert.equal(DEFAULT_PANTHER_STATE.software.length, 2);
  assert.equal(DEFAULT_PANTHER_STATE.software[0].name, 'CorelDRAW');
  assert.equal(DEFAULT_PANTHER_STATE.software[0].proficiency, 80);
  assert.equal(DEFAULT_PANTHER_STATE.software[1].name, 'Adobe Photoshop');
  assert.equal(DEFAULT_PANTHER_STATE.software[1].proficiency, 60);
  assert.equal(DEFAULT_PANTHER_STATE.specializations.length, 5);
  assert.equal(DEFAULT_PANTHER_STATE.skills.length, 9);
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
  assert.equal(laserOnly.length, 1);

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
  const empty = validateContactForm({ name: '', email: '', brief: '' });
  assert.equal(empty.valid, false);
  assert.ok(empty.errors.name);
  assert.ok(empty.errors.email);
  assert.ok(empty.errors.brief);

  const valid = validateContactForm({
    name: 'Rohan Patel',
    email: 'rohan@example.com',
    brief: 'Need a CorelDRAW vector logo and print-ready stationery design for my studio.',
  });
  assert.equal(valid.valid, true);
  assert.deepEqual(valid.errors, {});
});

test('07 Extra Skills default cards carry animated GIF visuals and placeholder stats only', () => {
  const skills = DEFAULT_PANTHER_STATE.extraSkills;
  assert.equal(skills.length, 4);
  for (const skill of skills) {
    assert.match(skill.imageUrl, /^\/assets\/images\/xskill_[a-z0-9_]+\.gif$/);
    assert.ok(!/instagram content creator/i.test(skill.title));
  }
  const reels = skills.find((s) => s.id === 'xskill-insta');
  assert.ok(reels);
  assert.equal(reels?.title, 'Content Creator');
  const storyWriting = skills.find((s) => s.id === 'xskill-marketing');
  assert.equal(storyWriting?.title, 'Story Writing');
  assert.equal(storyWriting?.imageUrl, '/assets/images/xskill_story_writing.gif');
  assert.ok(!/marketing|branding|promotion/i.test(storyWriting?.description ?? ''));
  assert.ok(!/instagram/i.test(reels?.description ?? ''));
  // Placeholder only — no invented follower/subscriber figures.
  assert.match(reels?.statsLine ?? '', /Followers: —/);
  assert.match(reels?.statsLine ?? '', /Subscribers: —/);
});

test('parseSavedPantherState migrates legacy Extra Skill cards without overwriting custom edits', () => {
  const migrated = parseSavedPantherState(
    JSON.stringify({
      extraSkills: [
        {
          id: 'xskill-jrpanther',
          title: 'Jr.Panther AI',
          description:
            'Built Jr.Panther AI, my own AI assistant that knows my design work, skills and experience.',
          linkUrl: '',
          imageUrl: '',
        },
        {
          id: 'xskill-insta',
          title: 'Instagram Content Creator',
          description:
            'Creating reels, edits, and social media content with AI tools and creative direction.',
          linkUrl: '',
          imageUrl: '',
        },
        {
          id: 'xskill-marketing',
          title: 'Marketing Strategy',
          description:
            'Planning content, promotion and branding strategies for creative projects and pages — audience, content calendar, reach and growth tracking.',
          linkUrl: '',
          imageUrl: '/assets/images/xskill_marketing_jrpanther.gif',
        },
      ],
    })
  );
  const jr = migrated.extraSkills.find((s) => s.id === 'xskill-jrpanther');
  const insta = migrated.extraSkills.find((s) => s.id === 'xskill-insta');
  assert.equal(jr?.title, 'AI Knowledge');
  assert.equal(jr?.imageUrl, '/assets/images/xskill_jrpanther_ai_demo.gif');
  assert.equal(insta?.title, 'Content Creator');
  assert.equal(insta?.imageUrl, '/assets/images/xskill_insta_reels_followers.gif');
  assert.match(insta?.statsLine ?? '', /Followers: —/);
  const migratedStory = migrated.extraSkills.find((s) => s.id === 'xskill-marketing');
  assert.equal(migratedStory?.title, 'Story Writing');
  assert.equal(migratedStory?.description, DEFAULT_PANTHER_STATE.extraSkills.find((s) => s.id === 'xskill-marketing')?.description);
  assert.equal(migratedStory?.imageUrl, '/assets/images/xskill_story_writing.gif');

  const custom = parseSavedPantherState(
    JSON.stringify({
      extraSkills: [
        {
          id: 'xskill-insta',
          title: 'My Social Work',
          description: 'Custom text I wrote myself.',
          linkUrl: 'https://example.com',
          imageUrl: 'data:image/png;base64,AAA',
          statsLine: 'Followers: 1.2K  ·  Subscribers: 300',
        },
      ],
    })
  );
  const kept = custom.extraSkills.find((s) => s.id === 'xskill-insta');
  assert.equal(kept?.title, 'My Social Work');
  assert.equal(kept?.description, 'Custom text I wrote myself.');
  assert.equal(kept?.linkUrl, 'https://example.com');
  assert.equal(kept?.imageUrl, 'data:image/png;base64,AAA');
  assert.equal(kept?.statsLine, 'Followers: 1.2K  ·  Subscribers: 300');
});
