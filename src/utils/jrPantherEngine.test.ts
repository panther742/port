import test from 'node:test';
import assert from 'node:assert/strict';
import {
  buildJrPantherAnswer,
  buildNonRepeatingJrPantherAnswer,
  detectJrPantherLanguage,
  JR_PANTHER_FALLBACK,
  JR_PANTHER_FALLBACK_VARIANTS,
  tokenizeForStreaming,
} from './jrPantherEngine';

test('detectJrPantherLanguage identifies English and Hinglish inputs', () => {
  assert.equal(detectJrPantherLanguage('What is his age?'), 'en');
  assert.equal(detectJrPantherLanguage('parth kaha rehta hai'), 'hi');
  assert.equal(detectJrPantherLanguage('konsa software use karta he'), 'hi');
  assert.equal(detectJrPantherLanguage('पर्थ की उम्र कितनी है?'), 'hi');
});

test('age question returns only the age, strictly (no biography dump)', () => {
  const reply = buildJrPantherAnswer('What is his age?');
  assert.equal(reply, 'Parth is 19 years old.');
  assert.ok(!/Surat|CorelDRAW|70164/i.test(reply));
});

test('Hinglish questions receive polite Hinglish answers', () => {
  const reply = buildJrPantherAnswer('parth kaha rehta hai');
  assert.equal(reply, 'Parth Surat, Gujarat (India) me rehta hai.');
});

test('multi-topic question answers only the asked points', () => {
  const reply = buildJrPantherAnswer('tools and experience');
  assert.ok(reply.includes('CorelDRAW'));
  assert.ok(reply.includes('Adobe Photoshop'));
  assert.ok(reply.includes('Vihaan Art Studio'));
  assert.ok(reply.includes('Ajmera Fashion'));
  assert.ok(reply.includes('Ajmera Fashion'));
  assert.ok(reply.includes('Leader of the team'));
  assert.ok(reply.includes('2 Years 6 Months'));
  assert.ok(!reply.includes('Blood'));
  assert.ok(!reply.includes('395010'));
  assert.ok(!reply.toLowerCase().includes('khadiyar'));
});

test('"everything" / "sab kuch batao" returns the full verified profile', () => {
  const en = buildJrPantherAnswer('Tell me everything about Parth');
  assert.ok(en.includes('Panther (Parth Ahir)'));
  assert.ok(!en.includes('Parth M Kachhad'));
  assert.ok(en.includes('17 March 2007'));
  assert.ok(en.includes('10 Ashirwad Bungalows'));
  assert.ok(en.includes('https://guns.lol/parth742'));

  const hi = buildJrPantherAnswer('sab kuch batao');
  assert.ok(hi.includes('Panther (Parth Ahir)'));
  assert.ok(!hi.includes('Parth M Kachhad'));
  assert.ok(hi.includes('umar 19 saal'));
  assert.ok(hi.includes('10 Ashirwad Bungalows'));
});

test('personal details such as DOB, father, blood group, address resolve correctly', () => {
  assert.equal(buildJrPantherAnswer('date of birth?'), 'Parth was born on 17 March 2007.');
  assert.equal(buildJrPantherAnswer("father's name"), "Panther's father's name is Mansukhbhai Kachhad.");
  assert.equal(buildJrPantherAnswer('blood group'), 'Parth has B+ blood group.');
  assert.ok(buildJrPantherAnswer('address').includes('10 Ashirwad Bungalows, Godadara, Surat – 395010'));
  assert.equal(buildJrPantherAnswer('is parth married'), 'Parth is unmarried (single).');
  assert.equal(buildJrPantherAnswer('which languages does he know'), 'Parth knows Gujarati, Hindi, and English.');
});

test('contact, pricing and turnaround answers carry verified links and numbers', () => {
  assert.ok(buildJrPantherAnswer('how can I contact him').includes('https://wa.me/917016403539'));
  assert.ok(buildJrPantherAnswer('what is his phone number').includes('+91 70164 03539'));
  assert.ok(buildJrPantherAnswer('email?').includes('Parthahir3492@gmail.com'));
  assert.ok(buildJrPantherAnswer('instagram id').includes('https://www.instagram.com/parth_z74/'));
  assert.ok(buildJrPantherAnswer('discord').includes('https://discord.com/users/1231856284018544721'));
  assert.ok(buildJrPantherAnswer('price for a logo').includes('https://wa.me/917016403539'));
  assert.ok(buildJrPantherAnswer('kitna time lagta hai').includes('24–48 hours'));
  assert.ok(buildJrPantherAnswer('resume link').includes('assets/Parth_Ahir_Resume.pdf'));
});

test('general questions get a best-effort answer instead of the old dont-know deflection', () => {
  const cricket = buildJrPantherAnswer('Who won the cricket world cup?');
  assert.match(cricket, /Australia.*2023|India.*2024/);
  assert.doesNotMatch(cricket, /not sure|don't know|outside what I can confirm/i);

  const specificCup = buildJrPantherAnswer('Who won the 2019 cricket world cup?');
  assert.match(specificCup, /England.*2019/);

  const weather = buildJrPantherAnswer('aaj mausam kaisa hai batao');
  assert.match(weather, /live weather feed|current forecast/i);
  assert.doesNotMatch(weather, /mujhe nahi pata|mujhe pakka nahi pata/i);

  assert.match(buildJrPantherAnswer('How does electricity work?'), /voltage|electric charge/i);
  assert.match(buildJrPantherAnswer('Who invented AI?'), /Dartmouth|John McCarthy/i);
  assert.match(buildJrPantherAnswer('Explain photosynthesis'), /glucose|oxygen/i);
});

test('only unclear input gets the short clarifying fallback, not a generic refusal', () => {
  const answer = buildJrPantherAnswer('asdfgh qwerty zxcvb');
  assert.match(answer, /detail|context|sawaal|poochho/i);
  assert.doesNotMatch(answer, /I don't know|not sure|mujhe nahi pata|pakka nahi pata/i);
  assert.ok(JR_PANTHER_FALLBACK.en.length > 0);
  assert.ok(JR_PANTHER_FALLBACK_VARIANTS.length > 0);
});

test('greetings and normal chat get a friendly ChatGPT-style reply', () => {
  const hello = buildJrPantherAnswer('hello');
  assert.ok(/Jr\.Panther|help|Hello|Hey/i.test(hello));
  assert.ok(/welcome|help/i.test(buildJrPantherAnswer('thanks')));
  assert.ok(/bye|Goodbye|See you|milte/i.test(buildJrPantherAnswer('bye')));
});

test('repeated identical questions never receive the exact same reply twice in a row', () => {
  const seen: string[] = [];
  for (let i = 0; i < 6; i += 1) {
    const reply = buildNonRepeatingJrPantherAnswer('hello', seen);
    if (seen.length > 0) {
      assert.notEqual(reply, seen[seen.length - 1]);
    }
    seen.push(reply);
  }

  const fallbackSeen: string[] = [];
  for (let i = 0; i < 4; i += 1) {
    const reply = buildNonRepeatingJrPantherAnswer('asdfgh qwerty zxcvb', fallbackSeen);
    if (fallbackSeen.length > 0) {
      assert.notEqual(reply, fallbackSeen[fallbackSeen.length - 1]);
    }
    fallbackSeen.push(reply);
  }
});

test('tokenizeForStreaming preserves every character including whitespace', () => {
  const sample = 'Line one\n• Bullet point with https://guns.lol/parth742';
  const tokens = tokenizeForStreaming(sample);
  assert.equal(tokens.join(''), sample);
  assert.ok(tokens.length > 5);
});
