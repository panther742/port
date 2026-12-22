import test from 'node:test';
import assert from 'node:assert/strict';

import {
  buildNonRepeatingJrPantherAnswer,
  detectJrPantherLanguage,
} from './jrPantherEngine';
import {
  boundedLevenshtein,
  evaluateMathExpression,
  normalizeMessage,
  stemToken,
  transliterateDevanagari,
  trySolveMath,
} from './jrPantherText';
import {
  JR_PANTHER_TYPO_VOCAB,
  buildGeneralBrainAnswer,
  detectProfileTopics,
  prepareUserMessage,
  type BrainTurn,
} from './jrPantherBrain';

/* ------------------------------------------------------------------ */
/* Text understanding: shorthand, typos, Hindi ↔ Hinglish               */
/* ------------------------------------------------------------------ */

test('chat shorthand and spelling mistakes are understood', () => {
  const cases: Array<[string, RegExp]> = [
    ['wat iz the adress', /address/],
    ['konsa softwere use krta he', /kaunsa software/],
    ['tell me abt coreldrw', /coreldraw/],
    ['servcies', /services/],
    ['photoshop kaise sekhe', /photoshop kaise/],
  ];
  for (const [input, expected] of cases) {
    const norm = normalizeMessage(input, JR_PANTHER_TYPO_VOCAB);
    assert.match(norm.corrected, expected, `${input} → ${norm.corrected}`);
  }
  // Alternative spellings in the lexicon resolve to the Parth concept.
  assert.match(buildNonRepeatingJrPantherAnswer('paarth kaun hai'), /Parth|Panther/);
  assert.match(buildNonRepeatingJrPantherAnswer('parht ki umar'), /19/);
});

test('bounded Damerau-Levenshtein catches transpositions and respects the bound', () => {
  assert.equal(boundedLevenshtein('parht', 'parth', 1), 1);
  assert.equal(boundedLevenshtein('coreldrw', 'coreldraw', 1), 1);
  assert.equal(boundedLevenshtein('abc', 'xyz', 2), 3);
});

test('Devanagari messages map to the same Hinglish lexicon and stay Hindi', () => {
  assert.equal(transliterateDevanagari('पर्थ की उम्र'), 'parth ki umar');
  assert.equal(detectJrPantherLanguage('पर्थ कौन है'), 'hi');
  assert.match(buildNonRepeatingJrPantherAnswer('पर्थ की उम्र कितनी है?'), /19/);
  assert.match(buildNonRepeatingJrPantherAnswer('पर्थ का पता क्या है?'), /10 Ashirwad Bungalows/);
});

test('stemToken normalises plural forms', () => {
  assert.equal(stemToken('services'), 'service');
  assert.equal(stemToken('hobbies'), 'hobby');
  assert.equal(stemToken('parth'), 'parth');
});

/* ------------------------------------------------------------------ */
/* Math                                                                */
/* ------------------------------------------------------------------ */

test('safe math solver handles arithmetic, percentages and words', () => {
  assert.equal(evaluateMathExpression('12 * 8'), 96);
  assert.equal(evaluateMathExpression('(10 + 5) / 3'), 5);
  assert.equal(trySolveMath('25% of 400')?.value, 100);
  assert.equal(trySolveMath('sqrt of 144')?.value, 12);
  assert.equal(trySolveMath('125 + 75 kitna hota hai')?.value, 200);
  // Year ranges are not treated as subtraction.
  assert.equal(trySolveMath('2023-2024'), null);
  assert.match(buildNonRepeatingJrPantherAnswer('what is 25% of 640'), /160/);
});

/* ------------------------------------------------------------------ */
/* Conversation memory + follow-ups                                    */
/* ------------------------------------------------------------------ */

function runConversation(turns: string[]): string[] {
  const history: BrainTurn[] = [];
  const replies: string[] = [];
  for (const turn of turns) {
    const reply = buildNonRepeatingJrPantherAnswer(
      turn,
      replies,
      { history }
    );
    replies.push(reply);
    history.push({ role: 'user', content: turn }, { role: 'assistant', content: reply });
  }
  return replies;
}

test('follow-ups inherit the active subject without repeating the question', () => {
  const [, price, time] = runConversation([
    'what services does parth offer?',
    'iska price kya hai?',
    'aur time?',
  ]);
  assert.match(price, /WhatsApp|price|scope/i);
  assert.match(time, /24–48 hours/);

  const [, benefits, safety] = runConversation(['what is AI?', 'aur uske fayde?', 'is it safe?']);
  assert.match(benefits, /benefit|fayde|time|ideas/i);
  assert.match(safety, /safe|password|OTP/i);

  const [, afterTips, more] = runConversation(['tell me about logo design', 'aur tips?', 'tell me more']);
  assert.match(afterTips, /logo tips|concept|font/i);
  assert.ok(more.length > 20, 'tell me more must never fall back to an unrelated answer');
});

test('"after that" after an experience answer continues the timeline', () => {
  const [experience, after] = runConversation(['parth ka experience batao', 'aur uske baad?']);
  assert.match(experience, /Ajmera Fashion/);
  assert.match(after, /Vihaan Art Studio|Ajmera Fashion/);
});

test('prepareUserMessage keeps history-derived context for order references', () => {
  const history: BrainTurn[] = [
    { role: 'user', content: 'what services does parth offer?' },
    { role: 'assistant', content: '1. Logo design\n2. Packaging design\n3. Social media creatives' },
  ];
  const prepared = prepareUserMessage('the second one', { history }, 'en');
  assert.equal(prepared.contextBrief?.orderIndex, 2);
  const reply = runConversation(['what services does parth offer?', 'the second one?'])[1];
  assert.match(reply, /second|Packaging|You mean|Jo aapne/i);
});

test('genre playbooks are matched for design, AI, coding and learning', () => {
  const probes: Array<[string, RegExp]> = [
    ['what is the difference between vector and raster', /Vector graphics|Raster/i],
    ['mujhe coding sikhao', /roadmap|Python|JavaScript/i],
    ['how to design a logo', /design|logo/i],
    ['what is kerning', /Kerning/i],
    ['do you know about color theory', /colou?r/i],
    ['portfolio kaise banau', /portfolio/i],
  ];
  for (const [question, expected] of probes) {
    const answer = buildNonRepeatingJrPantherAnswer(question);
    assert.match(answer, expected, `${question} → ${answer.slice(0, 80)}`);
  }
});

/* ------------------------------------------------------------------ */
/* General knowledge + honest limits                                   */
/* ------------------------------------------------------------------ */

test('general knowledge questions get accurate, helpful answers', () => {
  assert.match(buildNonRepeatingJrPantherAnswer('what is the capital of india'), /New Delhi/);
  assert.match(buildNonRepeatingJrPantherAnswer('who invented the telephone'), /Alexander Graham Bell/);
  assert.match(buildNonRepeatingJrPantherAnswer('how many states in india'), /28 states/);
  assert.match(buildNonRepeatingJrPantherAnswer('speed of light'), /299,792,458|3 × 10/);
});

test('requests the assistant cannot perform are declined clearly, never faked', () => {
  const pdf = buildNonRepeatingJrPantherAnswer('kya tum pdf bana sakte ho?');
  assert.match(pdf, /nahi kar sakta|generate nahi/i);
  const translate = buildNonRepeatingJrPantherAnswer('can you translate english to hindi');
  assert.match(translate, /can't|short phrases/i);
});

test('capability and identity questions never invent details about Panther', () => {
  const made = buildNonRepeatingJrPantherAnswer('who made you');
  assert.match(made, /Panther|Parth Ahir/);
  const whoAmI = buildNonRepeatingJrPantherAnswer('tum kaun ho');
  assert.match(whoAmI, /Jr\.Panther/);
  // No invented surname / facts.
  const everything = buildNonRepeatingJrPantherAnswer('tell me everything about parth');
  assert.ok(!everything.includes('Parth M Kachhad'));
  assert.ok(!/salary|girlfriend|wife/i.test(everything));
});

/* ------------------------------------------------------------------ */
/* Business enquiries, pricing & site questions                        */
/* ------------------------------------------------------------------ */

test('pricing and turnaround questions about a design use verified contact details', () => {
  assert.match(buildNonRepeatingJrPantherAnswer('price of logo design'), /wa\.me\/917016403539/);
  assert.match(buildNonRepeatingJrPantherAnswer('how long does a logo take?'), /3–5 business days|24–48 hours/);
  assert.match(buildNonRepeatingJrPantherAnswer('mera logo banana hai'), /wa\.me\/917016403539/);
});

test('website questions describe the actual site without changing the UI contract', () => {
  assert.match(buildNonRepeatingJrPantherAnswer('what sections does this website have'), /01 About Panther/);
  assert.match(buildNonRepeatingJrPantherAnswer('how can I edit the website'), /PARTH3492/);
  assert.match(buildNonRepeatingJrPantherAnswer('who built this website'), /Panther|Parth Ahir/);
});

/* ------------------------------------------------------------------ */
/* Conversational quality: variety, friendliness, no repetition        */
/* ------------------------------------------------------------------ */

test('greetings and small talk stay friendly, in-language and varied', () => {
  const en = buildNonRepeatingJrPantherAnswer('hello');
  assert.match(en, /Jr\.Panther|help|Hello|Hey/i);
  const hi = buildNonRepeatingJrPantherAnswer('namaste');
  assert.match(hi, /Jr\.Panther|help|madad|Namaste/i);
  const thanks = buildNonRepeatingJrPantherAnswer('thank you');
  assert.match(thanks, /welcome|help|khushi|Koi baat/i);
  assert.match(buildNonRepeatingJrPantherAnswer('how are you'), /well|badhiya|good|great/i);
});

test('profile-topic fallback does not appear for covered general topics', () => {
  const answer = buildNonRepeatingJrPantherAnswer('how to learn graphic design');
  assert.ok(answer.length > 80, 'should be a real answer, not a fallback');
  assert.ok(!/bharosemand information nahi|reliable information on that/i.test(answer));
});

test('general brain returns null for uncovered text so the engine can continue', () => {
  const prepared = prepareUserMessage('asdfgh qwerty zxcvb', { history: [] }, 'en');
  assert.equal(buildGeneralBrainAnswer(prepared, { history: [] }, 0), null);
});

test('profile-topic detection uses concept tokens', () => {
  const prepared = prepareUserMessage('konsa software aur experience?', { history: [] }, 'hi');
  const topics = detectProfileTopics(prepared.tokens);
  assert.ok(topics.includes('software'));
  assert.ok(topics.includes('experience'));
});
