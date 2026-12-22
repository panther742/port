/**
 * Jr.Panther — conversational brain (toolkit + conversation context).
 *
 * The offline engine (jrPantherEngine.ts) uses this for EVERY turn, even when a
 * live AI provider is connected:
 *  1. `prepareUserMessage` — typo correction, shorthand expansion, language
 *     detection, topic/entity extraction and follow-up rewriting using the
 *     conversation context.
 *  2. `detectEntities` / `detectTopics` — shared lexicon for fuzzy matching.
 *  3. `buildGeneralBrainAnswer` — the capable assistant side: math, date/time,
 *     general knowledge, design, AI, tech, coding, content, learning, planning
 *     and problem-solving playbooks.
 *  4. `buildContextualAnswer` — follow-ups like "aur uski salary?", "tell me
 *     more", "the second one", "iska price?" resolved from earlier turns.
 *
 * Never invents anything about Panther — his facts only come from the verified
 * knowledge base in jrPantherEngine.ts. Everything here is plain TypeScript and
 * unit-testable in Node.
 */

import {
  ACRONYMS,
  BRAIN_PLAYBOOKS,
  GENERAL_FACTS,
  QUICK_GLOSSARY,
  type BrainPlaybook,
} from '../data/jrPantherKnowledge';
import {
  buildClockAnswer,
  contentTokens,
  createTypoVocabulary,
  formatMathResult,
  isCommonWord,
  isStopword,
  normalizeMessage,
  stemToken,
  timeOfDayGreeting,
  trySolveMath,
  type JrPantherScript,
  type NormalizedMessage,
} from './jrPantherText';

export type JrPantherLanguage = 'en' | 'hi';

/** A text turn of the conversation (local — structurally same as JrPantherTurn). */
export interface BrainTurn {
  role: 'user' | 'assistant';
  content: string;
}

export interface BrainTopicInfo {
  id: string;
  /** Short human label used for "tell me more" follow-ups. */
  label: string;
}

export interface BrainContext {
  /** Conversation so far, oldest first. */
  history: BrainTurn[];
  /** WhatsApp number for pricing follow-ups. */
  whatsappUrl?: string;
  whatsappNumber?: string;
  /** Location fallback for coding/tech platform guidance. */
  platform?: 'windows' | 'android' | 'ios' | 'mac';
}

export interface PreparedMessage {
  original: string;
  normalized: NormalizedMessage;
  /** Message rewritten with context for follow-ups ("aur salary?" → full question). */
  effective: string;
  /** Normalised effective text (used for regex + playbook matching). */
  effectiveNorm: NormalizedMessage;
  /** Effective tokens corrected to canonical concept words. */
  tokens: string[];
  /** Content tokens (stopwords removed). */
  content: string[];
  /** 'gu' is detected via jrPantherEngine.detectJrPantherLanguage (not here). */
  script: JrPantherScript;
  /** Follow-up + context facts resolved for this message. */
  contextTopics: string[];
  contextBrief?: PrepContextBrief | null;
  /** True when the message needed context to make sense. */
  usedFollowUp: boolean;
  wantsMore: boolean;
  lang: JrPantherLanguage;
}

/* ------------------------------------------------------------------ */
/* Shared lexicon + typo vocabulary                                    */
/* ------------------------------------------------------------------ */

/** Concept → surface forms. First entry is the canonical token used for counts. */
const CONCEPT_WORDS: Record<string, string[]> = {
  jrpanther: ['jr panther', 'jrpanther', 'jr.panther', 'bot', 'chatbot', 'assistant', 'ai assistant', 'this assistant'],
  parth: ['parth', 'panther', 'pärth', 'paarth', 'parht', 'parth ahir', 'panther742'],
  age: ['age', 'umar', 'umr', 'years old', 'saal ka', 'kitne saal'],
  dob: ['dob', 'birthday', 'birthdate', 'born', 'janmdin', 'janamdin', 'birth'],
  father: ['father', 'papa', 'pita', 'pitaji', 'dad'],
  address: ['address', 'adress', 'residence', 'pata', 'ghar'],
  city: ['city', 'surat', 'gujarat', 'rehta', 'kahan', 'live', 'lives', 'from'],
  blood: ['blood', 'group'],
  married: ['married', 'unmarried', 'marital', 'shaadi', 'shadi', 'single', 'wife', 'biwi'],
  gender: ['gender', 'male', 'female', 'nationality', 'boy', 'ladka'],
  languages: ['languages', 'language', 'bhasha'],
  hobbies: ['hobbies', 'hobby', 'interests', 'shauk', 'pasand', 'gaming', 'music', 'travel'],
  name: ['name', 'naam', 'aliases', 'alias', 'handles', 'handle', 'username', 'nickname'],
  skills: ['skills', 'skill', 'specialization', 'speciality', 'expertise', 'strengths', 'skilled'],
  profession: ['profession', 'occupation', 'designation', 'kaam', 'work', 'job', 'role'],
  software: ['software', 'tools', 'tool', 'applications', 'apps'],
  coreldraw: ['coreldraw', 'corel draw', 'corel', 'cdr'],
  photoshop: ['photoshop', 'photo shop', 'adobe photoshop'],
  experience: ['experience', 'companies', 'company', 'studio', 'ajmera', 'vihaan', 'job', 'employment', 'worked', 'history', 'leader', 'joboffer'],
  education: ['education', 'schooling', 'ssc', '10th', 'tenth', 'board', 'gshseb', 'study', 'studied'],
  certification: ['certification', 'certificate', 'course', 'diploma', 'degree'],
  services: ['services', 'service', 'offer', 'offers', 'provide', 'provides', 'design work'],
  projects: ['projects', 'project', 'portfolio', 'featured', 'showcase', 'neonverse', 'aura', 'berry', 'jali', 'mandala'],
  pricing: ['price', 'pricing', 'cost', 'charges', 'charge', 'rates', 'rate', 'quote', 'quotation', 'budget', 'fees', 'paisa', 'paise'],
  turnaround: ['turnaround', 'delivery', 'duration', 'time'],
  contact: ['contact', 'reach', 'sampark', 'touch'],
  email: ['email', 'gmail', 'mail'],
  phone: ['phone', 'mobile', 'whatsapp', 'telephone', 'call', 'number'],
  instagram: ['instagram', 'insta', 'ig'],
  discord: ['discord'],
  guns: ['guns', 'guns.lol', 'gunslol'],
  resume: ['resume', 'cv'],
  who: ['who', 'about', 'intro', 'introduction', 'introduce', 'kaun', 'kon'],
  format: ['format', 'formats', 'extension', 'extensions', 'deliverable', 'deliverables'],
  skillslist: ['skills', 'skill', 'strip'],
  extra: ['extra', 'skills', 'knowledge', 'marketing', 'strategy', 'content', 'creator'],
  tech: ['technology', 'tech', 'computer', 'internet', 'software', 'ai', 'coding', 'programming'],
  design: ['design', 'designing', 'designer', 'graphic', 'graphics', 'logo', 'poster', 'packaging', 'typography', 'colour', 'color', 'vector', 'branding', 'mockup', 'flyer', 'brochure', 'banner', 'card', 'tshirt', 'merch', 'mockups'],
  pricingfollow: ['price', 'pricing', 'cost', 'charge', 'charges', 'rate', 'rates', 'quote', 'budget'],
  pricingsoft: ['pricingfollow'],
  ai: ['ai', 'artificial', 'intelligence', 'ml', 'llm', 'chatgpt', 'prompt', 'technology', 'tech', 'robot'],
  code: ['coding', 'code', 'programming', 'developer', 'development', 'app', 'website', 'html', 'css', 'javascript', 'python', 'json', 'api', 'database', 'sql', 'react', 'java'],
  content: ['content', 'instagram', 'youtube', 'reels', 'reel', 'captions', 'caption', 'hashtag', 'hashtags', 'seo', 'post', 'posts', 'social', 'media', 'branding'],
  learning: ['learn', 'learning', 'study', 'studying', 'practice', 'roadmap', 'course', 'courses', 'tutorial', 'seekh', 'sikh', 'sikhao', 'sikhao', 'sikhana', 'seekhana', 'sikhao'],
  career: ['career', 'job', 'salary', 'interview', 'resume', 'freelance', 'freelancing', 'clients', 'client', 'business'],
  productivity: ['productivity', 'productive', 'focus', 'concentration', 'procrastination', 'time', 'management', 'routine'],
  general: ['solar', 'planet', 'planets', 'sky', 'gravity', 'photosynthesis', 'india', 'capital', 'states', 'constitution', 'english', 'fluency', 'space', 'science', 'history', 'country', 'world'],
  joke: ['joke', 'jokes', 'funny', 'laugh', 'mazak', 'majaak'],
  greeting: ['hello', 'hi', 'hey', 'namaste', 'namaskar', 'hola', 'yo', 'sup', 'morning', 'afternoon', 'evening', 'khamma', 'kem'],
  thanks: ['thanks', 'thank', 'shukriya', 'dhanyavad', 'welcome'],
  bye: ['bye', 'goodbye', 'alvida', 'goodnight', 'night'],
  howareyou: ['how', 'kaise', 'kaisi', 'haal', 'howareyou'],
  capability: ['help', 'capability', 'capabilities'],
  scope: ['chatgpt', 'gemini', 'google', 'claude', 'siri', 'alexa', 'human', 'robot', 'real', 'ai', 'model', 'better', 'smarter'],
  date: ['date', 'today', 'aaj', 'tarikh', 'din'],
  time: ['time', 'samay', 'waqt', 'baje', 'clock'],
  math: ['calculate', 'math', 'plus', 'minus', 'multiply', 'divided', 'percent', 'percentage', 'square', 'root', 'total', 'sum'],
  more: ['more', 'detail', 'details', 'explain', 'elaborate', 'further'],
  tips: ['tip', 'tips', 'advice', 'suggestion', 'suggestions', 'guidance'],
  compare: ['difference', 'compare', 'versus', 'vs', 'better', 'which', 'ya', 'or'],
  meaning: ['meaning', 'means', 'define', 'definition', 'matlab'],
};

const CONCEPT_MAP: Array<[string, string]> = (() => {
  const pairs: Array<[string, string]> = [];
  for (const [concept, forms] of Object.entries(CONCEPT_WORDS)) {
    for (const form of forms) {
      for (const part of form.split(/\s+/)) if (part) pairs.push([part, concept]);
    }
  }
  // Longer phrases first so "corel draw" is not split.
  pairs.sort((a, b) => b[0].length - a[0].length);
  return pairs;
})();

const CONCEPT_SINGLE = new Map<string, string>();
for (const [surface, concept] of CONCEPT_MAP) {
  if (!CONCEPT_SINGLE.has(surface)) CONCEPT_SINGLE.set(surface, concept);
}

/** Multi-word surface phrases mapped to one concept. */
const CONCEPT_PHRASES: Array<[RegExp, string]> = [
  [/\bjr\.?\s*panther\b/g, 'jrpanther'],
  [/\bparth\s+ahir\b/g, 'parth'],
  [/\bdate\s+of\s+birth\b/g, 'dob'],
  [/\bcorel\s+draw\b/g, 'coreldraw'],
  [/\bphoto\s*shop\b/g, 'photoshop'],
  [/\bhow\s+are\s+you\b/g, 'howareyou'],
  [/\bhow\s+old\b/g, 'age'],
  [/\bhow\s+long\b/g, 'turnaround'],
  [/\bkitne\s+saal\b/g, 'age'],
  [/\bwhat\s+can\s+you\s+do\b/g, 'capability'],
  [/\bsquare\s+root\b/g, 'math'],
  [/\bpercent(?:age)?\s+of\b/g, 'math'],
  [/\bwhat\s+is\s+the\s+time\b/g, 'time'],
  [/\bwhat\s+is\s+the\s+date\b/g, 'date'],
  [/\bwhat\s+is\s+today\b/g, 'date'],
  [/\btell\s+me\s+more\b/g, 'more'],
  [/\bmore\s+details?\b/g, 'more'],
  [/\b(?:design\s+)?tips?\b/g, 'tips'],
  [/\b(?:seekhni|sikhni)\s+hai\b/g, 'learning'],
];

/** Words that some regex topics must not be blocked by. */
const ALWAYS_OK_TOPICS = new Set(['full', 'who', 'greeting', 'thanks', 'bye', 'howareyou', 'capability', 'contact_all', 'father', 'name', 'dob', 'age', 'blood', 'marital', 'gender', 'languages', 'hobbies', 'city', 'address', 'aliases', 'profession', 'skills', 'services', 'projects', 'pricing', 'phone', 'email', 'instagram', 'discord', 'guns', 'resume']);

/** Common everyday words (never typo-corrected) that are NOT part of the fuzzy lexicon. */
const EVERYDAY_FILLER = new Set(
  (
    'i you he she it we they me him her us them my your his our their this that these those am is are was were ' +
    'be been being have has had do does did will would can could should may might must shall not no yes ok okay ' +
    'and or but if then so because as of to in on at for with from by about into over under again more most ' +
    'some any all each every few many much very really just also only even still too quite rather here there ' +
    'what when where why how which who whom whose tell give show know want need like use using used make made ' +
    'get got take see look find ask work works working worked thing things something anything everything someone anyone ' +
    'good great best better new old big small long short high low easy hard fast slow right wrong true false ' +
    'please thanks thank sorry hello hi hey bye good morning evening night today tomorrow yesterday now later soon ' +
    'one two three first last next another other same different own such more less lot bit little ' +
    'give gave given find found keep kept let put say said go went gone come came get getting ' +
    'help helpful hope hoping need needs wanted wanted feel feels feeling think thinking know knowing ' +
    'suppose guess maybe probably actually basically simply totally absolutely definitely surely exactly ' +
    'understand understood mean means meaning explain explained clear clearly simple easily difficult ' +
    'available possible impossible important special general normal usually normally often sometimes never always ' +
    'because since while during before after until unless although though however therefore however ' +
    'kya kyaa hai hain ho hoon hu hun ka ki ke ko se mein mai aur ya to toh bhi na ek ye yeh wo woh is uska uski ' +
    'kuch sab koi mujhe muje hum aap tum tu main batao bata zara thoda abhi aaj kaise kese kaisa kaisi kab kahan ' +
    'kaun kitna kitne kitni hota hoti hote tha thi the liye bare baare matlab karo karte karta karti kar karna ' +
    'nahi nhi kyun kyu yaar bhai ji achha accha theek sahi haan hmm suno dekho chahiye raha rahi rahe wala wali wale ' +
    'par pe do de dena dijiye jara rha rhta rehta rehti rahta rahti rahte hota hai ' +
    'nam kaun kon kisne kisika kisko kaunse kaunsi kaunsa seekhu seekhun karu karun karunga banaunga banau banani banani ' +
    'shayari shayri kavita kahani gaana gana translate convert mausam weather news cricket football movie film ' +
    'motivate motivation inspire story poem quote quotes ghazal sapna dream goal target luck bhagya pyaar love ' +
    'khush dukh tension neend sleep health doctor yoga gym exercise family dosti friendship breakup dil ' +
    'bataoge batao na bata sakte sakta sakti ho hoon hu hun hai hain kya kyun kyu kaise kese kab kahan kitna kitne kitni ' +
    'bana banau banaye banaya banegi banega banane banana banti banta chahiye chahte chahta lagega lagta lagi laga ' +
    'milega milegi milta milte mila dena dega degi dungi dunga karunga karungi karenge hota hoti hote hua hui hue ' +
    'padh padha padhai padhna likh likha likhna likhna samajh samjha samjhao sikhao sikhana seekhana seekho ' +
    'dekhta dekhti dekhte sunta sunti sunte bolta bolti bolte jaanta jaanti jaante aata aati aate'
  ).split(/\s+/)
);

export const JR_PANTHER_TYPO_VOCAB = createTypoVocabulary(
  [
    ...Object.values(CONCEPT_WORDS).flat(),
    // Glossary terms + design/tech vocabulary so typos resolve and real words are never wrongly "corrected".
    ...Object.keys(QUICK_GLOSSARY),
    'kerning', 'leading', 'tracking', 'gradient', 'opacity', 'resolution', 'bleed', 'harmony', 'hierarchy', 'wordmark',
    'palette', 'mockup', 'moodboard', 'storyboard', 'thumbnail', 'carousel', 'hashtag', 'caption', 'algorithm',
    'programming', 'developer', 'frontend', 'backend', 'database', 'response', 'request', 'browser', 'keyboard',
    'shortcut', 'shortcuts', 'document', 'export', 'import', 'layer', 'layers', 'artboard', 'template', 'templates',
    // Important Panther-specific proper nouns (so typos like "coreldrw"/"neonvrse" resolve).
    'panther', 'parth', 'ahir', 'mansukhbhai', 'kachhad', 'ajmera', 'fashion', 'vihaan', 'art', 'studio', 'vesu',
    'surat', 'gujarat', 'india', 'godadara', 'ashirwad', 'bungalows', 'coreldraw', 'photoshop', 'adobe',
    'neonverse', 'aura', 'berry', 'boost', 'mandala', 'jali', 'laser', 'cutting', 'packaging', 'pouch', 'prepress',
    'typography', 'branding', 'identity', 'mockup', 'vector', 'raster', 'laser-cut', 'instagram', 'discord',
    'whatsapp', 'linkedin', 'guns', 'resume', 'gshseb', 'ssc', 'certificate', 'certification', 'course', 'diploma',
    'designer', 'design', 'graphic', 'portfolio', 'projects', 'services', 'experience', 'education', 'software',
    'skills', 'hobbies', 'languages', 'address', 'blood', 'married', 'unmarried', 'birthday', 'father', 'mother',
    'gaming', 'traveling', 'music', 'turnaround', 'delivery', 'pricing', 'price', 'charges', 'proficiency',
    'mastery', 'deliverable', 'formats', 'specialization', 'speciality', 'expertise', 'strengths', 'ai', 'artificial',
    'intelligence', 'technology', 'computer', 'internet', 'coding', 'programming', 'developer', 'website', 'website',
    'application', 'python', 'javascript', 'html', 'website', 'content', 'creator', 'marketing', 'strategy',
    'knowledge', 'youtube', 'reels', 'captions', 'hashtags', 'freelancing', 'freelance', 'clients', 'interview',
    'salary', 'career', 'productivity', 'procrastination', 'motivation', 'confidence', 'consultation', 'consult',
  ].filter((w) => /^[a-z]+$/.test(w))
);

/** Canonical concept words that must be matched exactly (never fuzzy-corrected). */
const CONCEPT_PROTECTED: TypoVocabularyProtected = new Set(
  Object.values(CONCEPT_WORDS)
    .flat()
    .filter((w) => !w.includes(' '))
    .concat(Object.keys(ACRONYMS).map((a) => a.toLowerCase()))
);

interface TypoVocabularyProtected extends Set<string> {}

/**
 * Corrects a token to its canonical concept form. Known everyday words and
 * concept words are left untouched; only unknown words that look like typos of
 * lexicon words are changed (bounded Damerau-Levenshtein inside jrPantherText).
 */
function toCanonicalToken(token: string): string {
  if (!/^[a-z]+$/.test(token)) return token;
  if (CONCEPT_SINGLE.has(token)) return token;
  if (CONCEPT_PROTECTED.has(token)) return token;
  if (EVERYDAY_FILLER.has(token) || isCommonWord(token)) return token;
  const stem = stemToken(token);
  if (CONCEPT_SINGLE.has(stem)) return token;
  // Unknown word: normalizeMessage already corrected it against the vocab when close enough.
  return token;
}

export function tokenizeToConcepts(text: string): string[] {
  let t = ` ${text.toLowerCase()} `;
  for (const [phrase, concept] of CONCEPT_PHRASES) t = t.replace(phrase, ` ${concept} `);
  const out: string[] = [];
  for (const rawTok of t.split(/\s+/)) {
    const tok = rawTok.replace(/[^a-z0-9\u0900-\u097F]/g, '');
    if (!tok) continue;
    const direct = CONCEPT_SINGLE.get(tok);
    if (direct) {
      out.push(direct);
      // Glossary terms keep their own token too ("vector", "logo", "kerning"...),
      // so topic playbooks and glossary lookups can match them precisely.
      if (direct !== tok && QUICK_GLOSSARY[tok]) out.push(tok);
      continue;
    }
    const stem = stemToken(tok);
    const stemmed = CONCEPT_SINGLE.get(stem);
    if (stemmed) {
      out.push(stemmed);
      if (stemmed !== stem && (QUICK_GLOSSARY[tok] || QUICK_GLOSSARY[stem])) out.push(QUICK_GLOSSARY[tok] ? tok : stem);
      continue;
    }
    out.push(tok);
    if (QUICK_GLOSSARY[tok] && tok !== stem) out.push(tok);
  }
  return out;
}

/** Canonical concept tokens that are not *words the user typed* — the question context. */
const TOPIC_SYNONYMS: Record<string, string[]> = {
  skills: ['aata', 'aati', 'jaanta', 'jaante', 'jaanti', 'sikha', 'sikh', 'seekh'],
  experience: ['company', 'worked', 'work', 'role', 'pad', 'leader'],
  education: ['padhai', 'padha', 'school', 'ssc', '10th'],
  pricing: ['paisa', 'paise', 'charge', 'rate', 'price', 'quote', 'lagta', 'lagega'],
  format: ['deliverable', 'deliverables', 'extension', 'extensions', 'format', 'formats'],
  contact: ['contact', 'phone', 'email', 'number', 'whatsapp', 'instagram', 'discord'],
  projects: ['project', 'projects', 'portfolio', 'kaam', 'work', 'design'],
  services: ['service', 'services', 'offer', 'kaam', 'work', 'provide'],
  hobbies: ['hobby', 'hobbies', 'shauk', 'pasand', 'likes', 'enjoy'],
  languages: ['language', 'bhasha', 'bolta', 'bolte', 'speak'],
};

/** The surface words that gave a concept token (so we can rebuild natural follow-ups). */
export function topicSynonymWords(topicId: string, tokens: string[], lang: 'en' | 'hi'): string[] {
  const syns = TOPIC_SYNONYMS[topicId] ?? [];
  const found = tokens.filter((t) => t === topicId || syns.includes(t) || topicId.endsWith(t) || t.endsWith(topicId));
  return [...new Set(found)];
}

/** True when the message is just a keyword phrase (1–3 content tokens, no question wrapper). */
export function isBareKeywordSurface(corrected: string): boolean {
  const words = corrected.split(/\s+/).filter(Boolean);
  if (words.length === 0 || words.length > 4) return false;
  const questionWords = /\b(?:what|who|how|why|when|where|which|is|are|does|do|did|can|will|kya|kaun|kaise|kab|kahan|kitna|kitne|batao|tell|give|show|explain|define)\b/;
  if (questionWords.test(corrected)) return false;
  // Only words, no sentence punctuation left after normalisation.
  return true;
}

/* ------------------------------------------------------------------ */
/* Jr.Panther engine topics (ids + metadata only — answers stay in engine) */
/* ------------------------------------------------------------------ */

export type EngineTopicId =
  | 'full' | 'father' | 'name' | 'aliases' | 'dob' | 'age' | 'blood' | 'marital' | 'gender' | 'languages'
  | 'hobbies' | 'address' | 'city' | 'skills' | 'profession' | 'coreldraw' | 'photoshop' | 'software'
  | 'formats' | 'experience' | 'education' | 'certification' | 'services' | 'projects' | 'turnaround'
  | 'pricing' | 'who' | 'greeting' | 'thanks' | 'bye' | 'howareyou' | 'capability' | 'contact_all'
  | 'phone' | 'email' | 'instagram' | 'discord' | 'guns' | 'resume';

export interface EngineTopicMeta {
  id: EngineTopicId;
  /** Concept tokens that must be present (after stemming) for this topic. */
  tokens: string[];
  /** If true, the topic needs one of its tokens; if false, it also needs a question context. */
  always?: boolean;
  /** Short label for "tell me more" follow-ups. */
  label: string;
}

export const ENGINE_TOPIC_META: EngineTopicMeta[] = [
  { id: 'full', tokens: ['full', 'everything', 'sabkuch', 'poori', 'puri', 'saari', 'sari', 'entire', 'complete', 'whole', 'sab', 'jankari'], label: 'Panther\'s full profile' },
  { id: 'father', tokens: ['father', 'papa', 'pita', 'pitaji', 'dad'], label: 'Panther\'s father' },
  { id: 'name', tokens: ['name', 'naam', 'fullname'], label: 'Panther\'s name' },
  { id: 'aliases', tokens: ['alias', 'handle', 'username', 'nickname', 'panther742', 'parthz74'], label: 'Panther\'s handles' },
  { id: 'dob', tokens: ['dob', 'birthday', 'birthdate', 'born', 'janmdin', 'janamdin', 'birth'], label: 'Panther\'s date of birth' },
  { id: 'age', tokens: ['age', 'umar', 'umr'], label: 'Panther\'s age' },
  { id: 'blood', tokens: ['blood'], label: 'Panther\'s blood group' },
  { id: 'marital', tokens: ['married', 'unmarried', 'marital', 'shaadi', 'shadi', 'wife', 'biwi', 'single'], label: 'Panther\'s marital status' },
  { id: 'gender', tokens: ['gender', 'nationality', 'male', 'female', 'boy', 'ladka'], label: 'Panther\'s gender/nationality' },
  { id: 'languages', tokens: ['language', 'bhasha'], label: 'The languages Panther knows' },
  { id: 'hobbies', tokens: ['hobby', 'hobbies', 'interest', 'pastime', 'shauk', 'pasand'], label: 'Panther\'s hobbies' },
  { id: 'address', tokens: ['address', 'residence', 'pata'], label: 'Panther\'s address' },
  { id: 'city', tokens: ['city', 'rehta', 'rehti', 'rahta', 'rahti', 'live', 'lives', 'stay', 'reside', 'livein', 'ghar'], label: 'Where Panther lives' },
  { id: 'skills', tokens: ['skill', 'specialization', 'speciality', 'expertise', 'strength', 'strengths'], label: 'Panther\'s skills' },
  { id: 'profession', tokens: ['profession', 'occupation', 'designation', 'kaam'], label: 'Panther\'s profession' },
  { id: 'coreldraw', tokens: ['coreldraw', 'cdr'], label: 'Panther\'s CorelDRAW skills' },
  { id: 'photoshop', tokens: ['photoshop'], label: 'Panther\'s Photoshop skills' },
  { id: 'software', tokens: ['software', 'tool', 'tools', 'application', 'applications', 'apps', 'program'], label: 'Panther\'s software' },
  { id: 'formats', tokens: ['format', 'formats', 'deliverable', 'deliverables', 'extension', 'extensions'], label: 'Panther\'s deliverable file formats' },
  { id: 'experience', tokens: ['experience', 'company', 'companies', 'employment', 'studio', 'vihaan', 'ajmera', 'worked', 'job'], label: 'Panther\'s work experience' },
  { id: 'education', tokens: ['education', 'school', 'schooling', 'ssc', '10th', 'tenth', 'board', 'gshseb', 'study', 'studied'], label: 'Panther\'s education' },
  { id: 'certification', tokens: ['certification', 'certificate', 'course', 'diploma', 'degree', 'graduation'], label: 'Panther\'s certification' },
  { id: 'services', tokens: ['service', 'services', 'offer', 'offers', 'provide', 'provides'], label: 'Panther\'s services' },
  { id: 'projects', tokens: ['project', 'projects', 'portfolio', 'featured', 'showcase', 'neonverse', 'aura', 'berry', 'jali', 'mandala'], label: 'Panther\'s projects' },
  { id: 'turnaround', tokens: ['turnaround', 'delivery', 'duration'], label: 'Turnaround time' },
  { id: 'pricing', tokens: ['price', 'pricing', 'cost', 'charge', 'charges', 'rate', 'rates', 'quote', 'quotation', 'budget', 'fee', 'fees', 'paisa', 'paise'], label: 'Pricing' },
  { id: 'who', tokens: ['who', 'intro', 'introduction', 'introduce', 'about', 'kaun'], label: 'Who Panther is' },
  { id: 'greeting', tokens: ['hello', 'hi', 'hey', 'namaste', 'namaskar', 'hola', 'yo', 'sup', 'morning', 'afternoon', 'evening'], label: 'Greeting' },
  { id: 'thanks', tokens: ['thanks', 'thank', 'shukriya', 'dhanyavad'], label: 'Thanks' },
  { id: 'bye', tokens: ['bye', 'goodbye', 'alvida', 'goodnight'], label: 'Bye' },
  { id: 'howareyou', tokens: ['howareyou', 'kaise', 'kaisi', 'haal'], label: 'How are you' },
  { id: 'capability', tokens: ['capability', 'capabilities'], label: 'What Jr.Panther can do' },
  { id: 'contact_all', tokens: ['contact', 'sampark', 'touch', 'reach'], label: 'Contact details' },
  { id: 'phone', tokens: ['phone', 'mobile', 'whatsapp', 'telephone', 'call'], label: 'Phone / WhatsApp' },
  { id: 'email', tokens: ['email', 'gmail', 'mail'], label: 'Email' },
  { id: 'instagram', tokens: ['instagram', 'insta', 'ig'], label: 'Instagram' },
  { id: 'discord', tokens: ['discord'], label: 'Discord' },
  { id: 'guns', tokens: ['guns', 'gunslol'], label: 'guns.lol profile' },
  { id: 'resume', tokens: ['resume', 'cv'], label: 'Resume' },
];

/** Engine topics that are "profile topics" eligible for follow-up inheritance. */
export const PROFILE_TOPIC_IDS: EngineTopicId[] = [
  'full', 'father', 'name', 'aliases', 'dob', 'age', 'blood', 'marital', 'gender', 'languages', 'hobbies',
  'address', 'city', 'skills', 'profession', 'coreldraw', 'photoshop', 'software', 'formats', 'experience',
  'education', 'certification', 'services', 'projects', 'turnaround', 'pricing', 'who', 'contact_all', 'phone',
  'email', 'instagram', 'discord', 'guns', 'resume',
];

/** Multi-token profile topics: require >= 2 concept hits when the message is a bare keyword. */
const PROFILE_TOPIC_MIN_HITS: Record<string, number> = {
  father: 1, name: 1, aliases: 1, dob: 1, age: 1, blood: 1, marital: 1, gender: 1, languages: 1, hobbies: 1,
  address: 1, skills: 1, profession: 1, formats: 1, pricing: 1, resume: 1, phone: 1, email: 1, instagram: 1,
  discord: 1, guns: 1, software: 1, services: 1, projects: 1, experience: 1, education: 1, certification: 1,
  coreldraw: 1, photoshop: 1, turnaround: 1, city: 1, who: 1, contact_all: 1,
};

/** Detect which Panther-profile topics a concept-token list refers to. */
export function detectProfileTopics(concepts: string[]): EngineTopicId[] {
  const set = new Set(concepts);
  const matched: EngineTopicId[] = [];
  for (const meta of ENGINE_TOPIC_META) {
    if (!PROFILE_TOPIC_IDS.includes(meta.id)) continue;
    const hits = meta.tokens.filter((t) => set.has(t)).length;
    const need = PROFILE_TOPIC_MIN_HITS[meta.id] ?? 1;
    if (hits >= need) matched.push(meta.id);
  }
  return matched;
}

export function labelForTopic(id: string): string {
  const meta = ENGINE_TOPIC_META.find((m) => m.id === id);
  if (meta) return meta.label;
  const playbook = BRAIN_PLAYBOOKS.find((p) => p.id === id);
  if (playbook) return playbook.id.replace(/-/g, ' ');
  return id;
}

/* ------------------------------------------------------------------ */
/* Prepare a message (typo correction + context resolution)            */
/* ------------------------------------------------------------------ */

const MORE_RE = /\b(?:tell me more|more (?:details?|info(?:rmation)?|about (?:it|this|that)|explain)|explain (?:more|further|in detail)|elaborate|go (?:deeper|on)|aur (?:batao|detail|samjhao)|thoda aur (?:batao|detail|samjhao)|aur bataye|detail me (?:batao|samjhao)|aage (?:batao|bata)|why(?:\?|$)|kaise(?:\?|$)|kyun(?:\?|$)|\?)+\s*(?:more|aur)?\b/i;

function isExplicitMore(text: string): boolean {
  return /\b(?:tell me more|more details?|more info(?:rmation)?|explain more|explain further|explain in detail|elaborate|go deeper|go more|aur batao|aur detail|aur samjhao|aur bataye|thoda aur batao|thoda aur detail|thoda aur samjhao|detail me batao|detail me samjhao|aage batao|aur sunao|continue)\b/i.test(text);
}

/** Bare follow-up phrases whose meaning depends on the previous turn. */
function isBareFollowUp(text: string): boolean {
  const t = text.trim();
  if (!t) return true;
  return /^(?:aur|or|and|then|so|phir|fir|to|toh|also)?\s*(?:batao|bata do|bolo|tell(?: me)?|show(?: me)?|samjhao|explain|more|else|anything else|what else|aur kuch|kuch aur|details?|info|information|example|examples?|why|how|kaise|kyun|kyu|kaisa|matlab|means?|meaning)?[\s!.?]*$/i.test(t);
}

/** "the second one" / "dusra wala" / "wo wala" style references. */
function resolveOrderReference(text: string): number | null {
  const t = text.toLowerCase();
  if (/\b(?:second|2nd|dosra|doosra|dusra|dusri|dusre|duja|biju)\b/.test(t)) return 2;
  if (/\b(?:third|3rd|teesra|tisra|tesra)\b/.test(t)) return 3;
  if (/\b(?:fourth|4th|chautha|choutha)\b/.test(t)) return 4;
  if (/\b(?:last|akhri|aakhri|last one|final wala)\b/.test(t)) return -1;
  if (/\b(?:first|1st|pehla|pahla|pehli|pahle)\s*(?:one|wala|wali)?\b/.test(t) && /\b(?:one|wala|wali|project|service|photo|card|option|software|company)\b/.test(t)) return 1;
  return null;
}

function findLastAssistant(history: BrainTurn[]): BrainTurn | undefined {
  for (let i = history.length - 1; i >= 0; i -= 1) {
    if (history[i].role === 'assistant' && history[i].content.trim()) return history[i];
  }
  return undefined;
}

function findLastUser(history: BrainTurn[]): BrainTurn | undefined {
  for (let i = history.length - 1; i >= 0; i -= 1) {
    if (history[i].role === 'user' && history[i].content.trim()) return history[i];
  }
  return undefined;
}

/** Concept-set snapshot for one text. */
function conceptsOf(text: string): { concepts: string[]; contentCount: number } {
  const norm = normalizeMessage(text, JR_PANTHER_TYPO_VOCAB);
  const concepts = tokenizeToConcepts(norm.corrected);
  const content = concepts.filter((c) => !isStopword(c));
  return { concepts, contentCount: content.length };
}

export interface PreviousIntents {
  topicIds: string[];
  playbookIds: string[];
  searchTerm?: string;
  designType?: string;
}

/** Resolves what is being talked about from the most recent assistant reply. */
export function inferPreviousIntents(previousAnswer: string): PreviousIntents {
  const head = previousAnswer.slice(0, 900);
  const { concepts } = conceptsOf(head);
  const set = new Set(concepts);
  const profile = detectProfileTopics(concepts);
  const answerHead = head.trim().slice(0, 90);
  const playbooks = BRAIN_PLAYBOOKS.filter((pb) => {
    // 1) Exact answer text match (the previous reply came from this playbook).
    if (answerHead.length > 20 && (pb.answer.en.startsWith(answerHead) || pb.answer.hi.startsWith(answerHead))) {
      return true;
    }
    // 2) Answer contains a distinctive opening of the playbook answer.
    if (pb.answer.en.includes(head.trim().slice(0, 45)) || pb.answer.hi.includes(head.trim().slice(0, 45))) {
      return true;
    }
    // 3) Glossary-style single-word answers ("Kerning is ...", "AI (Artificial ...").
    if (/^[A-Z][A-Za-z0-9 .-]{1,28} (?:is |are |stands |means )/.test(head.trim())) {
      for (const fact of [...BRAIN_PLAYBOOKS]) {
        void fact;
      }
    }
    // 4) Token-gated playbooks.
    if (pb.tokensAll && pb.tokensAll.length > 0) {
      return pb.tokensAll.every((t) => set.has(t) || set.has(stemToken(t)));
    }
    return false;
  }).map((pb) => pb.id);

  // Design-type detection for "it" references.
  let designType: string | undefined;
  const text = previousAnswer.toLowerCase();
  if (/logo\b/.test(text)) designType = 'logo';
  else if (/packaging|pouch|box|label/.test(text)) designType = 'packaging';
  else if (/poster|banner/.test(text)) designType = 'poster';
  else if (/social media|instagram post|reel/.test(text)) designType = 'social media post';
  else if (/business card|visiting card|stationery/.test(text)) designType = 'business card';
  else if (/flyer|brochure/.test(text)) designType = 'flyer';
  else if (/laser|cnc|jali|mandala/.test(text)) designType = 'laser-cut design';
  else if (/t-shirt|tshirt|merch/.test(text)) designType = 't-shirt design';
  else if (/brand(?:ing)?\s*(?:kit|identity|guideline)/.test(text)) designType = 'brand identity';

  // Leading subject of the last answer (e.g. "Kerning is ..." → "kerning").
  let subjectHead: string | undefined;
  const headTrim = head.trim();
  const firstSentence = headTrim.split(/[.!?\n]/)[0] ?? '';
  const leadMatch = /^([A-Za-z][A-Za-z0-9 .-]{1,28}?)\s+(?:is|are|means|stands|refers)\b/.exec(firstSentence);
  if (leadMatch) subjectHead = leadMatch[1].trim().toLowerCase();

  return { topicIds: profile, playbookIds: playbooks, designType, searchTerm: subjectHead };
}

/**
 * Rewrites follow-up questions so they are complete on their own:
 *  "what about his salary?" (after "he is a graphic designer") → "... salary ..."
 *  "iska price?" (after logo tips) → "what does a logo cost?"
 *  "the second one?" → resolved against a list in the previous answer.
 */
export function rewriteFollowUp(
  rawNorm: NormalizedMessage,
  concepts: string[],
  history: BrainTurn[],
  opts: { whatsappUrl?: string; whatsappNumber?: string } = {}
): { effective: string; usedFollowUp: boolean; contextBrief?: PrepContextBrief } {
  void opts;
  const text = rawNorm.corrected;
  const lastUser = findLastUser(history);
  const lastAssistant = findLastAssistant(history);
  const prevUserConcepts = lastUser ? conceptsOf(lastUser.content) : { concepts: [], contentCount: 0 };
  const prevAnswerConcepts = lastAssistant ? conceptsOf(lastAssistant.content.slice(0, 900)) : { concepts: [], contentCount: 0 };

  let effective = text;
  let usedFollowUp = false;
  let contextBrief: PrepContextBrief | undefined;

  // 1) Ordinal references ("the second one") — resolved by the caller against the previous answer.
  const orderIndex = resolveOrderReference(text);
  if (orderIndex !== null && lastAssistant) {
    return { effective, usedFollowUp: true, contextBrief: { orderIndex, previousAnswer: lastAssistant.content } };
  }

  // 2) Referential pronouns / shorthand follow-ups: "iska price", "uske bare me", "it", "this", "that", "wo".
  const leadingAur = /^(?:aur|and|also|plus|or|phir|fir|then|what else|anything else|kuch aur|aur kuch)\b/i.test(text);
  const referential =
    /\b(?:iska|uska|uski|iske|uske|inki|unke|it|this|that|wo|woh|ye|yeh|its?|them|those|these|one)\b/.test(text) ||
    (leadingAur && lastAssistant !== undefined);
  const coreContent = concepts.filter((c) => !isStopword(c) && !['it', 'this', 'that', 'wo', 'woh', 'ye', 'yeh', 'iska', 'uska', 'uski', 'iske', 'uske', 'one', 'them', 'those', 'these', 'its'].includes(c));
  const prevConceptsAll = [...prevAnswerConcepts.concepts, ...prevUserConcepts.concepts];
  const intro = inferPreviousIntents(lastAssistant?.content ?? '');

  // 2a) "iska price?" / "uska kitna time lagega?" — inherit the design type / topic.
  const asksPrice = /\b(?:price|pricing|cost|charge|charges|rate|rates|quote|kitna|kitne|paisa|paise|lagega|lagta)\b/.test(text);
  const asksTurnaround = /\b(?:time|turnaround|delivery|din|days?|kitna time|kitne din|duration)\b/.test(text);
  if (referential && (asksPrice || asksTurnaround) && lastAssistant) {
    if (intro.designType) {
      effective = asksPrice ? `what does ${intro.designType} design cost` : `how long does ${intro.designType} design take`;
      usedFollowUp = true;
      contextBrief = { designType: intro.designType, ask: asksPrice ? 'price' : 'turnaround' };
    } else {
      const prevProfile = detectProfileTopics(prevConceptsAll).filter((t) => t !== 'full');
      const prevPb = BRAIN_PLAYBOOKS.find((pb) => pb.patterns.some((p) => p.test('' + prevUserConcepts.concepts.join(' '))));
      if (prevProfile.includes('services') || prevProfile.includes('pricing') || prevProfile.includes('projects')) {
        effective = asksPrice ? 'pricing' : 'turnaround';
        usedFollowUp = true;
        contextBrief = { topicId: prevProfile.includes('projects') ? 'projects' : 'services', ask: asksPrice ? 'price' : 'turnaround' };
      } else if (prevPb) {
        effective = `${prevPb.id.replace(/-/g, ' ')} ${asksPrice ? 'cost price' : 'time'}`;
        usedFollowUp = true;
        contextBrief = { playbookId: prevPb.id, ask: asksPrice ? 'price' : 'turnaround' };
      } else {
        // Referential price/time question with no clear prior subject → general pricing/turnaround.
        usedFollowUp = true;
        contextBrief = { topicId: 'services', ask: asksPrice ? 'price' : 'turnaround' };
      }
    }
  }

  // 2a2) "aur uske baad?" / "after that?" after an experience/education/timeline answer.
  if (!usedFollowUp && /\b(?:uske baad|iske baad|after that|after this|what next|uske baad kya|baad me kya|aage kya)\b/.test(text) && lastAssistant) {
    const prevProfileAll = detectProfileTopics(prevConceptsAll);
    if (prevProfileAll.includes('experience')) {
      usedFollowUp = true;
      contextBrief = { ask: 'after', topicId: 'experience', previousAnswer: lastAssistant.content };
    } else if (prevProfileAll.includes('education')) {
      usedFollowUp = true;
      contextBrief = { ask: 'after', topicId: 'education', previousAnswer: lastAssistant.content };
    }
  }

  // 2b) "uske baare me batao" / "tell me more about it" — answer about previous topic.
  if (!usedFollowUp && (referential || isBareFollowUp(text)) && lastAssistant && coreContent.length === 0) {
    const prevProfile = detectProfileTopics(prevConceptsAll);
    if (prevProfile.length > 0) {
      return {
        effective,
        usedFollowUp: true,
        contextBrief: { topicIds: prevProfile.filter((t) => t !== 'full'), previousAnswer: lastAssistant.content },
      };
    }
    // "tell me more" about a playbook: handled by caller through contextBrief.playbookId.
    if (intro.playbookIds.length > 0) {
      return { effective, usedFollowUp: true, contextBrief: { playbookIds: intro.playbookIds, previousAnswer: lastAssistant.content } };
    }
    // Otherwise repeat the previous question topic (e.g. greeting → no; handled later).
  }

  // 2c) "what about X?" / "aur X?" — short question about the previous subject.
  if (!usedFollowUp && leadingAur && coreContent.length > 0 && lastAssistant) {
    usedFollowUp = true;
    const prevProfile = detectProfileTopics(prevConceptsAll).filter((t) => t !== 'full');
    if (intro.playbookIds.length > 0) {
      contextBrief = { playbookIds: intro.playbookIds, previousAnswer: lastAssistant.content };
    } else if (prevProfile.length > 0) {
      contextBrief = { topicIds: prevProfile, previousAnswer: lastAssistant.content };
    }
  }

  // 2d) "he/she" pronoun questions inside a conversation ("is he married?" after "who is parth").
  if (!usedFollowUp && /\b(?:he|she|him|his|her|they|their)\b/.test(text) && lastUser && coreContent.length > 0) {
    const prevHasPanther = detectProfileTopics(prevUserConcepts.concepts).some((t) => t !== 'greeting');
    if (prevHasPanther) {
      usedFollowUp = true;
      effective = `${text} parth`;
    }
  }

  return { effective, usedFollowUp, contextBrief };
}

export interface PrepContextBrief {
  orderIndex?: number;
  previousAnswer?: string;
  designType?: string;
  ask?: 'price' | 'turnaround' | 'after';
  topicId?: string;
  topicIds?: string[];
  playbookId?: string;
  playbookIds?: string[];
}

/** Full preparation for a user message. */
export function prepareUserMessage(raw: string, ctx: BrainContext, lang: JrPantherLanguage): PreparedMessage {
  const normalized = normalizeMessage(raw, JR_PANTHER_TYPO_VOCAB);
  const baseConcepts = tokenizeToConcepts(normalized.corrected);
  const rewrite = rewriteFollowUp(normalized, baseConcepts, ctx.history);
  const effective = rewrite.effective;
  const effectiveNorm = effective === normalized.corrected ? normalized : normalizeMessage(effective, JR_PANTHER_TYPO_VOCAB);
  const tokens = effective === normalized.corrected ? baseConcepts : tokenizeToConcepts(effectiveNorm.corrected);
  const content = tokens.filter((c) => !isStopword(c));

  // Context topics from earlier turns (used for follow-ups that inherit the previous subject).
  const lastAssistant = findLastAssistant(ctx.history);
  const lastUser = findLastUser(ctx.history);
  const contextTopics = [...new Set([
    ...(lastUser ? detectProfileTopics(conceptsOf(lastUser.content).concepts) : []),
    ...(lastAssistant ? detectProfileTopics(conceptsOf(lastAssistant.content.slice(0, 900)).concepts) : []),
  ])];

  return {
    original: raw,
    normalized,
    effective,
    effectiveNorm,
    tokens,
    content,
    script: normalized.hasDevanagari ? 'deva' : 'latin',
    contextTopics,
    contextBrief: rewrite.contextBrief ?? null,
    usedFollowUp: rewrite.usedFollowUp,
    wantsMore: isExplicitMore(normalized.corrected),
    lang,
  };
}

/* ------------------------------------------------------------------ */
/* Generic utilities for answers                                       */
/* ------------------------------------------------------------------ */

export function pickVariant<T>(pool: T[], seed: number): T {
  return pool[Math.abs(Math.floor(seed)) % pool.length];
}

/** Extracts a numbered/bulleted list from an answer (used for "the second one"). */
export function extractListItems(answer: string): string[] {
  const items: string[] = [];
  for (const line of answer.split('\n')) {
    const m = /^\s*(?:\d+[.)]|[•▪*-])\s+(.*)$/.exec(line);
    if (m && m[1].trim()) {
      // Strip trailing explanation after an em-dash/colon/hyphen for cleaner references.
      items.push(m[1].trim());
    }
  }
  return items;
}

/** A compact "related next step" nudge appended to playbook answers. */
export function nextStepNudge(lang: JrPantherLanguage, topic: 'design' | 'ai' | 'coding' | 'content' | 'learning' | 'general'): string | null {
  const nudges: Record<string, { en: string; hi: string }> = {
    design: {
      en: 'Want a checklist for a specific design or help planning your own? Just ask.',
      hi: 'Kisi specific design ki checklist chahiye ya apna plan banane me help chahiye? Bas poochh lo.',
    },
    ai: {
      en: 'Want a simple example or a deeper explanation on any part of this?',
      hi: 'Kisi bhi hisse ka simple example ya aur gehra explanation chahiye?',
    },
    coding: {
      en: 'Tell me what you want to build and your current level — I can suggest the next step.',
      hi: 'Batao kya banana hai aur aapka current level kya hai — main next step suggest kar dunga.',
    },
    content: {
      en: 'Tell me your niche and I can suggest a weekly content plan.',
      hi: 'Apna niche batao, main weekly content plan suggest kar dunga.',
    },
    learning: {
      en: 'Tell me how many hours a day you can give and I will make a simple plan.',
      hi: 'Batao roz kitne ghante de sakte ho, main simple plan bana dunga.',
    },
    general: {
      en: 'Ask me a follow-up if you want it explained more simply.',
      hi: 'Aur aasan me samajhna ho to follow-up poochh lo.',
    },
  };
  const n = nudges[topic];
  if (!n) return null;
  return lang === 'hi' ? n.hi : n.en;
}

/* ------------------------------------------------------------------ */
/* General "capable assistant" brain                                   */
/* ------------------------------------------------------------------ */

export interface BrainResult {
  answer: string;
  topicId: string;
}

const GREETING_WORDS = /^(?:hi+|hey+|hello+|namaste|namaskar|hola|yo|sup|good\s+(?:morning|afternoon|evening|day)|kem\s+cho|khamma\s+ghad|salaam|ram\s+ram|jai\s+shree)[\s!.,?]*$/i;

function resolveClockLanguage(script: JrPantherScript, lang: JrPantherLanguage): 'en' | 'hi' | 'deva' {
  if (script === 'deva') return 'deva';
  return lang === 'hi' ? 'hi' : 'en';
}

/** Acronym lookup for messages like "what is API" / "api kya hai" (case preserved in raw). */
function tryAcronym(raw: string, lang: JrPantherLanguage): BrainResult | null {
  const m = /\b(?:what\s+is|what's|whats|define|meaning\s+of|full\s+form\s+of|stands?\s+for)?\s*(?:an?\s+)?([A-Z]{2,6})\b/.exec(raw.trim());
  if (!m) return null;
  const key = m[1].toUpperCase();
  // Only when it really looks like an acronym question (all-caps token + a "what is" style frame).
  const asksDefinition = /\b(?:what\s+is|what's|whats|define|meaning|full\s+form|stands?\s+for|kya\s+(?:hai|hota|hoti)|matlab)\b/i.test(raw);
  if (!asksDefinition) return null;
  const entry = ACRONYMS[key];
  if (!entry) return null;
  return { answer: entry[lang === 'hi' ? 'hi' : 'en'], topicId: `acronym-${key.toLowerCase()}` };
}

const WHAT_IS_RE = /^(?:what\s+is|what's|whats|what\s+are|define|explain|meaning\s+of|tell\s+me\s+about|what\s+does|kya\s+(?:hai|hota\s+hai|hoti\s+hai|h)|matlab\s+kya|kaise\s+kaam\s+karta)\s+(?:an?\s+|the\s+)?(.+?)[?.!]*$/i;

function tryGlossary(normalized: NormalizedMessage, lang: JrPantherLanguage): BrainResult | null {
  const text = normalized.corrected;
  // a) Whole message is a single glossary word ("what is instagram", "logo", "photo kya hai").
  const m = WHAT_IS_RE.exec(text);
  const candidateRaw = m ? m[1].trim() : text;
  const candidate = candidateRaw
    .split(/\s+/)
    .filter((t) => !isStopword(t) && t !== 'kya' && t !== 'ka' && t !== 'ki' && t !== 'hai')
    .map((t) => (t === 'insta' ? 'instagram' : t === 'ps' ? 'photoshop' : t === 'corel' ? 'coreldraw' : t))
    .join(' ');
  if (!candidate) return null;
  const key = candidate.replace(/\s+/g, ' ').trim();
  const entry = QUICK_GLOSSARY[key] ?? QUICK_GLOSSARY[key.replace(/s$/, '')];
  if (entry && (m || normalized.tokens.length <= 2)) {
    return { answer: lang === 'hi' ? hindiizeGlossary(key) : entry, topicId: `glossary-${key.split(' ')[0]}` };
  }
  return null;
}

/**
 * A light Hinglish rendering for glossary words: we do not translate the whole
 * glossary (it is large) — instead we answer in the same language register by
 * prefixing a short Hinglish lead and keeping the clear explanation.
 */
function hindiizeGlossary(key: string): string {
  const entry = QUICK_GLOSSARY[key];
  return `Simple Hinglish me: ${entry}`;
}

/** Playbook matching against the normalised effective message. */
export function matchPlaybook(normalized: NormalizedMessage, tokens: string[]): BrainPlaybook | null {
  const text = normalized.corrected;
  const set = new Set(tokens);

  // Pass 1: pattern matches (with structural token guards).
  for (const pb of BRAIN_PLAYBOOKS) {
    const patternHit = pb.patterns.some((p) => p.test(text));
    if (!patternHit) continue;

    // Guard: long messages that merely mention a topical word inside a completely
    // different question (e.g. "is parth a tech savvy graphic designer?").
    if (pb.tokensAny && pb.tokensAny.length > 0) continue; // token-checked in pass 2
    if (pb.tokensAll && pb.tokensAll.length > 0) {
      if (!pb.tokensAll.every((t) => set.has(t) || set.has(stemToken(t)))) continue;
    } else if (text.split(/\s+/).length > 7 && pb.patterns.every((p) => p.source.indexOf('\\b') < 0)) {
      continue; // huge, pattern-less matches are too loose
    }
    return pb;
  }

  // Pass 2: token-gated playbooks (tokensAny / tokensAll).
  for (const pb of BRAIN_PLAYBOOKS) {
    if (!pb.tokensAny || pb.tokensAny.length === 0) continue;
    const anyHit = pb.tokensAny.some((t) => set.has(t) || set.has(stemToken(t)));
    if (!anyHit) continue;
    const allOk = !pb.tokensAll || pb.tokensAll.every((t) => set.has(t) || set.has(stemToken(t)));
    if (!allOk) continue;
    // Pattern must also match somewhere in the message (cheap guard against random words).
    const patternHit = pb.patterns.some((p) => p.test(text));
    if (!patternHit) continue;
    // A bare single token (e.g. just "logo") is too vague for some playbooks — those need pattern words.
    return pb;
  }

  return null;
}

/**
 * Natural conversational follow-ups for "tell me more" / "why?" / "aur samjhao"
 * about the previous topic.
 */
export function buildMoreAnswer(
  ctx: BrainContext,
  previousIntents: PreviousIntents,
  prepared: PreparedMessage,
  lang: JrPantherLanguage
): BrainResult | null {
  const langKey: 'en' | 'hi' = lang === 'hi' ? 'hi' : 'en';

  // 1) More on a playbook from the last reply (prefer the first matched).
  for (const playbookId of previousIntents.playbookIds) {
    const pb = BRAIN_PLAYBOOKS.find((p) => p.id === playbookId);
    if (!pb) continue;
    const base = langKey === 'hi' ? pb.answer.hi : pb.answer.en;
    const extras: Record<string, { en: string; hi: string }> = {
      'logo-design-tips': {
        en: 'More detail: a logo is made of 3 parts — the mark/symbol, the wordmark and the lockup where they sit together. Keep the mark simple enough to sketch from memory. Choose fonts with the business personality in mind (geometric sans = modern, serif = trustworthy, script = personal). Avoid gradients and thin hairlines for small sizes or laser cutting. Deliver .CDR + export PDF (vector), PNG (transparent) and SVG for web. And always check the design at 16 px favicon size before approving it.',
        hi: 'Aur detail: logo ke 3 hisse hote hain — mark/symbol, wordmark aur lockup jahan dono saath aate hain. Mark itna simple rakho ki yaad se sketch ho sake. Fonts business ki personality ke hisaab se chuno (geometric sans = modern, serif = bharosemand, script = personal). Chhote size aur laser cutting ke liye gradients aur patli hairlines avoid karo. Deliver .CDR + PDF (vector), PNG (transparent) aur web ke liye SVG. Aur approve karne se pehle 16 px favicon size par test karo.',
      },
      'colour-theory': {
        en: 'Practical tool: build a palette of 5 colours — one primary, one secondary, one accent and two neutrals (light and dark). Use a colour wheel or a tool like Coolors/Adobe Color to find harmonies (complementary = opposite, analogous = neighbours, triadic = three evenly spaced). Check contrast ratios for text (WCAG AA needs 4.5:1 for normal text) and test the palette in greyscale so the design still reads without colour. Convert to CMYK and print a small test if it is going to print.',
        hi: 'Practical tool: 5 colours ka palette banao — ek primary, ek secondary, ek accent aur do neutral (light aur dark). Colour wheel ya Coolors/Adobe Color jaise tool se harmonies dhoondo (complementary = opposite, analogous = paas-paas, triadic = teen barabar door). Text ka contrast ratio check karo (WCAG AA normal text ke liye 4.5:1) aur palette ko greyscale me test karo taaki colour ke bina bhi design padha jaye. CMYK me convert karo aur print karna hai to chhota test print karo.',
      },
      typography: {
        en: 'More on fonts: measure your body text — 14–16 px on screen is comfortable, line height 1.4–1.6, letter spacing slightly open for caps. Use at most 2 weights of a heading font. Avoid centered text for long paragraphs (left-aligned is easier to read). For Hindi/Gujarati, test every ligature (ksha, jna, matras) in your final font — some fonts have broken conjuncts; Noto Sans Gujarati/Devanagari render these reliably.',
        hi: 'Fonts par aur: body text measure karo — screen par 14–16 px comfortable hai, line height 1.4–1.6, caps ke liye letter spacing thoda khula. Heading font ke max 2 weights use karo. Lambe paragraphs center mat karo (left-aligned padhna aasan hai). Hindi/Gujarati ke liye final font me har ligature (ksha, gya, matras) test karo — kuch fonts ke conjuncts toot jaate hain; Noto Sans Gujarati/Devanagari inhe theek dikhate hain.',
      },
      'print-prep': {
        en: 'Extra print checks: set the document to 300 DPI before placing photos, convert all text to curves in the PDF copy, keep the total ink coverage under ~300% for coated paper, check that black text is 100K only (not rich black), and export separate PDFs for print and for client approval. Ask the printer for their spec sheet — page size, bleed, colour profile (ISO Coated v2 / FOGRA39 is common in India) — and match it.',
        hi: 'Extra print checks: photos place karne se pehle document 300 DPI set karo, PDF copy me saara text curves me convert karo, coated paper par total ink coverage ~300% se kam rakho, black text sirf 100K ho (rich black nahi), aur print aur client approval ke liye alag PDFs export karo. Printer se unka spec sheet maango — page size, bleed, colour profile (ISO Coated v2 / FOGRA39 India me common hai) — aur usi ke hisaab se kaam karo.',
      },
      'laser-cutting-prep': {
        en: 'Laser detail: check the material + thickness with the machine operator first — MDF, acrylic, metal jali and wood need different power/speed, and the kerf width changes with it. Keep inside corners curved (radius) instead of sharp 90° so the laser does not burn the corner. Make sure small letter cutouts are not thinner than the kerf. Nest the shapes close but not touching to save material, and put a 1 mm test square somewhere on the sheet to check scale after cutting.',
        hi: 'Laser detail: material + thickness pehle machine operator se confirm karo — MDF, acrylic, metal jali aur wood ki power/speed alag hoti hai, aur kerf width uske saath badalta hai. Andar ke corners sharp 90° ke bajaye curved (radius) rakho taaki laser corner na jala de. Chhote letter cutouts kerf se patle na hon. Material bachane ke liye shapes paas-paas nest karo par touch na karein, aur sheet par ek 1 mm test square rakho cut ke baad scale check karne ke liye.',
      },
      'social-media-sizes': {
        en: 'More sizes: profile pictures 320 × 320 px (Instagram) and 400 × 400 px (LinkedIn); Instagram Story safe zone — keep text inside the middle 1080 × 1420 px; Facebook post 1200 × 630 px; X/Twitter post 1600 × 900 px; Pinterest pin 1000 × 1500 px; print poster A4 = 2480 × 3508 px at 300 DPI. Always design a little extra at the edges because apps crop differently on different phones.',
        hi: 'Aur sizes: profile pictures 320 × 320 px (Instagram) aur 400 × 400 px (LinkedIn); Instagram Story safe zone — text ko beech ke 1080 × 1420 px me rakho; Facebook post 1200 × 630 px; X/Twitter post 1600 × 900 px; Pinterest pin 1000 × 1500 px; print poster A4 = 2480 × 3508 px at 300 DPI. Edges par thoda extra design karo kyunki alag phones par apps alag tarah crop karte hain.',
      },
      'learn-graphic-design': {
        en: 'A 90-day starter plan: Days 1–20 — fundamentals (layout, typography, colour) + daily one 30-minute recreated poster. Days 21–50 — CorelDRAW/Illustrator basics: pen tool, shapes, alignment, text on path; make 10 practice logos. Days 51–70 — Photoshop: masks, adjustment layers, mockups; turn 3 designs into mockups. Days 71–90 — build a 6-project portfolio page and take 1–2 small real projects (free or low-cost). Show your work weekly on Instagram — feedback speeds up learning.',
        hi: '90-din ka starter plan: Din 1–20 — fundamentals (layout, typography, colour) + roz ek 30-minute me recreate kiya poster. Din 21–50 — CorelDRAW/Illustrator basics: pen tool, shapes, alignment, text on path; 10 practice logos banao. Din 51–70 — Photoshop: masks, adjustment layers, mockups; 3 designs ko mockup me badlo. Din 71–90 — 6-project ka portfolio page banao aur 1–2 chhote real projects lo (free ya low-cost). Har hafte apna kaam Instagram par dikhao — feedback se learning tez hoti hai.',
      },
      'start-instagram': {
        en: 'Extra tips: post times matter less than consistency — pick 3 days and stick to them. Reply to every comment in the first hour (it helps reach). Keep a saved library of 10 hooks. And make a small "link in bio" page (or WhatsApp link) so interested people can reach you quickly.',
        hi: 'Extra tips: post time se zyada consistency matter karti hai — 3 din chuno aur unhi par tike raho. Pehle ghante me har comment ka jawab do (isse reach badhti hai). 10 hooks ki ek saved library rakho. Aur ek chhota "link in bio" page (ya WhatsApp link) banao taaki interested log jaldi pahunch sakein.',
      },
    };
    const extra = extras[playbookId];
    if (extra) {
      return {
        answer: `${extra[langKey]}`,
        topicId: `more-${playbookId}`,
      };
    }
    const lead = langKey === 'hi' ? 'Aur ek baat: ' : 'One more thing: ';
    return { answer: `${lead}${base}`, topicId: `more-${playbookId}` };
  }

  // 2) More on the previous Panther topic (e.g. "tell me more" after services).
  for (const topicId of previousIntents.topicIds) {
    if (topicId === 'full' || topicId === 'who') continue;
    return null; // Engine handles profile topics itself when called again.
  }

  // 3) Last resort: ask what to expand on.
  return {
    answer:
      langKey === 'hi'
        ? 'Bilkul — kis point par aur detail chahiye: koi step, koi example ya koi tool?'
        : 'Sure — which part should I expand: a step, an example, or a tool?',
    topicId: 'more-generic',
  };
}


/* ------------------------------------------------------------------ */
/* Contextual follow-up facets ("aur uske fayde?", "is it safe?")      */
/* ------------------------------------------------------------------ */

const FOLLOW_UP_FACET_RE: Record<string, RegExp> = {
  benefits: /\b(?:benefits?|fayde|faide|fayda|advantage|advantages|upside|upsides|usse kya faida|kya fayda|why (?:use|should))\b/,
  risks: /\b(?:risk|risks|safe|safety|surakshit|nuksan|nuksaan|disadvantage|disadvantages|downside|downsides|problem|problems|danger|galat|issue|issues)\b/,
  examples: /\b(?:example|examples?|udaharan|udahran|sample|demo|real life)\b/,
  start: /\b(?:start|begin|shuru|kaise shuru|first step|pehla step|where to start|kaha se)\b/,
  tools: /\b(?:tools?|software|apps?|platform|platforms|website|websites|courses?|resource|resources|book|books|kaha se seekh)\b/,
};

const PLAYBOOK_CATEGORY: Record<string, 'design' | 'ai' | 'coding' | 'content' | 'learning' | 'general'> = {
  'what-is-graphic-design': 'design', 'logo-design-tips': 'design', 'colour-theory': 'design', typography: 'design',
  'social-media-sizes': 'design', 'print-prep': 'design', 'laser-cutting-prep': 'design', 'vector-vs-raster': 'design',
  'coreldraw-tips': 'design', 'photoshop-tips': 'design', 'portfolio-building': 'design', 'design-process': 'design',
  'design-revisions': 'design', 'mockup-tips': 'design', 'brand-identity': 'design', 'poster-design': 'design',
  'packaging-design': 'design', 'mockup-portfolio-short': 'design', 'learn-graphic-design': 'learning', 'design-career': 'learning',
  'what-is-ai': 'ai', 'ai-vs-ml': 'ai', 'what-is-llm-prompt': 'ai', 'ai-for-design': 'ai', 'how-ai-learns': 'ai',
  'ai-coding': 'ai', 'how-jrpanther-works': 'ai', 'are-you-human': 'ai', 'who-made-you': 'ai', 'chatgpt-vs': 'ai',
  'what-is-internet': 'general', 'what-is-computer': 'general', 'what-is-software': 'general', 'cyber-safety': 'general',
  'what-is-coding': 'coding', 'coding-for-designers': 'coding', 'html-css-js': 'coding', python: 'coding',
  'learn-coding': 'learning', 'web-dev-roadmap': 'learning', 'app-dev': 'learning', 'what-is-api': 'coding', 'what-is-json': 'coding',
  'start-instagram': 'content', 'content-ideas': 'content', 'hashtags-captions': 'content', youtube: 'content',
  'freelancing': 'learning', 'study-plan': 'learning', 'time-management': 'learning', 'interview-resume': 'learning',
  'improve-english': 'learning', 'solar-system': 'general', 'why-sky-blue': 'general', 'india-gk': 'general',
};

const FACET_ANSWERS: Record<string, Record<string, { en: string; hi: string }>> = {
  ai: {
    benefits: {
      en: 'Main benefits of AI: it saves time on repetitive work (drafts, edits, research), helps you brainstorm ideas and variations, explains tough topics in simple language, and makes tools like assistants, search and design helpers more useful. The key is to treat it as an assistant — verify facts and keep your own judgement.',
      hi: 'AI ke main fayde: repetitive kaam (drafts, edits, research) me time bachata hai, ideas aur variations brainstorm karne me help karta hai, mushkil topics simple language me samjhata hai, aur assistants, search aur design tools ko zyada useful banata hai. Isse assistant ki tarah use karo — facts verify karo aur apna judgement rakho.',
    },
    risks: {
      en: 'It is safe for everyday use if you are careful: never paste passwords, OTPs, bank or private personal data into any AI chat, double-check facts because AI can be confidently wrong, and treat AI output as a draft (especially legal, medical or money matters). Use official apps and enable two-factor authentication on your accounts.',
      hi: 'Rozmarra ke use me safe hai agar dhyan rakho: kisi bhi AI chat me password, OTP, bank ya private personal data mat daalo, facts double-check karo kyunki AI kabhi confidently galat bhi ho sakta hai, aur AI output ko draft samjho (khaas kar legal, medical ya paise se jude mamle). Official apps use karo aur accounts par two-factor authentication on rakho.',
    },
    examples: {
      en: 'A simple real-life example: you want a poster for a bakery. You ask AI for 5 tagline ideas and a layout checklist, pick the best one, design it yourself in CorelDRAW, then use AI to check grammar in the caption. AI helped at the thinking stage — the final creative work is still yours.',
      hi: 'Simple real-life example: bakery ke liye poster banana hai. AI se 5 tagline ideas aur ek layout checklist maango, best chuno, khud CorelDRAW me design karo, phir caption ki grammar AI se check karwao. AI ne thinking stage me help kiya — final creative kaam ab bhi aapka hai.',
    },
    start: {
      en: 'To start with AI: pick one tool, learn to write clear prompts (role + task + context + format), then use it for one real task daily — summaries, captions, explaining a topic. Keep a small list of prompts that worked for you.',
      hi: 'AI ke saath shuru karna easy hai: ek tool chuno, clear prompts likhna seekho (role + task + context + format), phir roz ek real kaam me use karo — summary, captions, kisi topic ko samajhna. Jo prompts kaam karein unki chhoti list bana lo.',
    },
  },
  design: {
    benefits: {
      en: 'Why design matters: good design makes a business look trustworthy, guides the eye to what is important, and makes the message easy to remember. In real terms — consistent colours/fonts and clean layout build brand recognition, and print/laser-ready files save money by avoiding rework.',
      hi: 'Design kyun matter karta hai: accha design business ko bharosemand dikhata hai, aankh ko important cheez tak le jaata hai, aur message yaad rakhna aasan banata hai. Real me — consistent colours/fonts aur clean layout brand recognition banate hain, aur print/laser-ready files rework bacha ke paisa bachate hain.',
    },
    risks: {
      en: 'Common design mistakes to avoid: too many fonts or colours, low contrast text, stretched logos, tiny text, no safe margin for cutting/bleed, using a low-resolution image for print, and forgetting to test at real size and in greyscale. Fix these first — they cause most of the rework.',
      hi: 'Common design galtiyan jo avoid karni chahiye: bahut zyada fonts ya colours, low contrast text, stretched logo, bahut chhota text, cutting/bleed ke liye safe margin na hona, print me low-resolution image, aur real size aur greyscale me test na karna. Pehle yahi theek karo — zyada tar rework inhi se hota hai.',
    },
    examples: {
      en: 'Example: for a tea stall logo — a simple cup/leaf mark, bold curved wordmark in one colour, flat version for a stamp, and a white-on-dark version for signage. Test it at 16 px, on a signboard at 4 feet, and in one colour for printing.',
      hi: 'Example: chai stall ke logo ke liye — simple cup/leaf mark, ek colour me bold curved wordmark, stamp ke liye flat version, aur signage ke liye white-on-dark version. 16 px par, 4 feet ke signboard par, aur print ke liye ek colour me test karo.',
    },
    start: {
      en: 'Start simple: 1) understand the brief, 2) sketch rough ideas on paper, 3) build the best 2–3 in vector, 4) test at small and large size, 5) deliver clean final files. Ask what the client really wants before opening the software — that one step saves hours.',
      hi: 'Simple start: 1) brief samjho, 2) paper par rough ideas sketch karo, 3) best 2–3 ko vector me banao, 4) chhote aur bade size par test karo, 5) clean final files deliver karo. Software kholne se pehle client se poochho wo kya chahta hai — ye ek step ghante bachata hai.',
    },
  },
  coding: {
    benefits: {
      en: 'Benefits of coding: you can build your own tools, websites, automations and portfolios, understand how apps work, and even make small AI helpers. For designers it means you can customise templates, handle web assets properly and stand out in the job market.',
      hi: 'Coding ke fayde: apne tools, websites, automations aur portfolio bana sakte ho, apps kaise kaam karte hain samajh aata hai, aur chhote AI helpers bhi bana sakte ho. Designers ke liye iska matlab — templates customise karo, web assets theek handle karo, aur job market me alag dikho.',
    },
    risks: {
      en: 'Common coding mistakes: copying code without understanding it, not using version control (git) or backups, exposing API keys in the front-end, skipping error handling, and trying to learn many languages at once. Learn one language, build small real projects, and read error messages carefully.',
      hi: 'Common coding galtiyan: code samjhe bina copy karna, version control (git) ya backup na use karna, API keys front-end me expose karna, error handling skip karna, aur ek saath bahut languages seekhne ki koshish. Ek language seekho, chhote real projects banao, aur error messages dhyan se padho.',
    },
    examples: {
      en: 'Beginner-friendly examples: a personal portfolio page (HTML/CSS), a to-do list (JavaScript), a simple calculator (any language), a button that opens WhatsApp with a prefilled message, or a script that renames 100 files. Each one teaches a core idea and looks good in a portfolio.',
      hi: 'Beginner examples: personal portfolio page (HTML/CSS), to-do list (JavaScript), simple calculator (koi bhi language), WhatsApp prefilled message wala button, ya 100 files rename karne wali script. Har ek ek core idea sikhata hai aur portfolio me accha lagta hai.',
    },
    start: {
      en: 'Start path: HTML + CSS (2–3 weeks) → JavaScript basics (3–4 weeks) → build 2 small projects → then pick either React/front-end or Python. Practise 30–45 minutes daily and build something small every week; consistency beats long weekend sessions.',
      hi: 'Start path: HTML + CSS (2–3 hafte) → JavaScript basics (3–4 hafte) → 2 chhote projects banao → phir React/front-end ya Python me se ek chuno. Roz 30–45 minute practice karo aur har hafte kuch chhota banao; consistency weekend ke lambe sessions se better hai.',
    },
  },
  content: {
    benefits: {
      en: 'Benefits of content: regular posts build trust and reach, so clients start coming to you instead of you chasing them. It also gives you a public portfolio — your work is the proof, and consistency makes your page look active and professional.',
      hi: 'Content ke fayde: regular posts trust aur reach banate hain, taaki client aapke paas aaye — aap unke peeche na bhaago. Ye public portfolio bhi hai — aapka kaam hi proof hai, aur consistency se page active aur professional dikhta hai.',
    },
    risks: {
      en: 'Mistakes to avoid: posting inconsistently, too much text on one slide, copying trends without adding your own style, ignoring comments/DMs, and never showing the process. Also avoid buying fake followers — they hurt your reach in the long run.',
      hi: 'In galtiyon se bacho: inconsistent posting, ek slide par bahut zyada text, apna style add kiye bina trend copy karna, comments/DMs ignore karna, aur process kabhi na dikhana. Fake followers bhi mat kharido — lambe time me reach kharab karte hain.',
    },
    examples: {
      en: 'A simple 4-post weekly format: 1) finished design, 2) before/after or breakdown, 3) a useful design tip, 4) behind-the-scenes or a client result. Each post gets a hook in the first line, a clear caption and 5–8 relevant hashtags.',
      hi: 'Simple weekly 4-post format: 1) final design, 2) before/after ya breakdown, 3) ek useful design tip, 4) behind-the-scenes ya client result. Har post ki pehli line hook ho, caption clear ho aur 5–8 relevant hashtags ho.',
    },
    start: {
      en: 'Start plan: pick one topic you can talk about (e.g. CorelDRAW tips for small shops), post 3 times a week for 6 weeks — 1 reel, 1 carousel, 1 single post — and reply to every comment. Review what got the most saves and repeat that format.',
      hi: 'Start plan: ek topic chuno jispar aap bol sakte ho (jaise chhoti dukaanon ke liye CorelDRAW tips), 6 hafte tak hafte me 3 baar post karo — 1 reel, 1 carousel, 1 single post — aur har comment ka reply do. Jo format sabse zyada saves laye, use repeat karo.',
    },
  },
  learning: {
    benefits: {
      en: 'Why a plan helps: small daily progress beats random effort, and a clear roadmap tells you what to skip and what to master first. It also makes it easy to track and stay motivated on bad days.',
      hi: 'Plan kyun helpful hai: roz thoda progress random mehnat se better hai, aur clear roadmap batata hai kya skip karna hai aur pehle kya master karna hai. Isse track karna aur bure dinon par motivated rehna easy ho jaata hai.',
    },
    risks: {
      en: 'Common learning mistakes: watching tutorials without practising, starting 3 courses at once, waiting for the perfect time, and trying to memorise everything instead of building small real things. Pick one skill for 30 days and finish one small project.',
      hi: 'Common learning galtiyan: practice ke bina tutorials dekhna, ek saath 3 courses shuru karna, perfect time ka wait karna, aur chhoti real cheezein banane ke bajaye sab kuch ratta lagana. Ek skill 30 din ke liye chuno aur ek chhota project finish karo.',
    },
    examples: {
      en: 'Example plan for one week: 30 minutes practice on weekdays, 1 small output by Friday (a logo, a poster, a short script or a solved problem set), 20 minutes on Sunday to review mistakes and plan next week.',
      hi: 'Ek hafte ka example plan: weekdays me 30 minute practice, Friday tak ek chhota output (ek logo, ek poster, ek chhoti script ya solved problems), Sunday 20 minute galtiyan review karne aur next week plan karne ke liye.',
    },
    start: {
      en: 'How to start: write your goal in one line, pick the single next action you can do in 20 minutes, do it today, and keep a simple tracker. Share your work weekly — feedback speeds up learning more than anything else.',
      hi: 'Kaise shuru karo: apna goal ek line me likho, ek aisa next action chuno jo 20 minute me ho sake, aaj hi karo, aur ek simple tracker rakho. Har hafte apna kaam share karo — feedback se learning sabse tez hoti hai.',
    },
  },
  general: {
    benefits: {
      en: 'Quick take: the main benefit is understanding how it works in daily life, so you can use it better and avoid common mistakes.',
      hi: 'Quick baat: main fayda ye samajhna hai ki ye daily life me kaise kaam karta hai, taaki aap ise behtar use karo aur common galtiyon se bacho.',
    },
    risks: {
      en: 'Quick take: most problems come from misuse or over-reliance without checking facts. Always verify important information from a trusted source.',
      hi: 'Quick baat: zyada tar problems galat use ya facts check kiye bina bharose se aati hain. Zaroori information hamesha trusted source se verify karo.',
    },
    examples: {
      en: 'Quick example: think of one situation from your day where this applies, then try it once by yourself — that makes the concept stick.',
      hi: 'Quick example: apne din ki ek situation socho jahan ye lagta hai, phir khud ek baar try karo — isse concept yaad reh jaata hai.',
    },
    start: {
      en: 'Ask me a more specific question about one part and I will walk you through it step by step.',
      hi: 'Ek hisse ke baare me thoda specific poochho, main step by step samjha dunga.',
    },
  },
};

function playbookCategory(pb: BrainPlaybook | undefined): 'design' | 'ai' | 'coding' | 'content' | 'learning' | 'general' {
  if (!pb) return 'general';
  const direct = PLAYBOOK_CATEGORY[pb.id];
  if (direct) return direct;
  if (pb.id.includes('ai') || pb.id.includes('llm') || pb.id.includes('jrpanther') || pb.id.includes('human') || pb.id.includes('made-you')) return 'ai';
  if (pb.id.includes('design') || pb.id.includes('logo') || pb.id.includes('color') || pb.id.includes('typograph') || pb.id.includes('brand') || pb.id.includes('print') || pb.id.includes('laser') || pb.id.includes('vector') || pb.id.includes('mockup')) return 'design';
  if (pb.id.includes('code') || pb.id.includes('python') || pb.id.includes('html') || pb.id.includes('api') || pb.id.includes('json')) return 'coding';
  if (pb.id.includes('instagram') || pb.id.includes('content') || pb.id.includes('hashtag') || pb.id.includes('youtube')) return 'content';
  if (pb.id.includes('learn') || pb.id.includes('study') || pb.id.includes('freelanc') || pb.id.includes('career') || pb.id.includes('resume') || pb.id.includes('time') || pb.id.includes('english') || pb.id.includes('roadmap') || pb.id.includes('app-dev')) return 'learning';
  return 'general';
}

/**
 * Answers a follow-up whose meaning depends on the previous reply:
 *  - \"aur uske fayde?\" / \"what are its benefits?\" (after an AI/design answer)
 *  - \"is it safe?\" / \"what are the risks?\" / \"give an example\" / \"how do I start?\"
 * Uses the previous playbook / topic inferred from the conversation.
 */
export function buildContextualFollowUp(
  prepared: PreparedMessage,
  ctx: BrainContext,
  lang: JrPantherLanguage
): BrainResult | null {
  const langKey: 'en' | 'hi' = lang === 'hi' ? 'hi' : 'en';
  const text = prepared.effectiveNorm.corrected;
  const brief = prepared.contextBrief;
  const lastAssistant = findLastAssistant(ctx.history);
  if (!lastAssistant) return null;

  // Identify the subject: explicit brief playbooks first, else infer from last answer.
  const intents = inferPreviousIntents(lastAssistant.content);
  const playbookIds = [...new Set([...(brief?.playbookIds ?? []), ...intents.playbookIds])];
  const topicIds = [...new Set([...(brief?.topicIds ?? []), ...intents.topicIds])];
  let pb = BRAIN_PLAYBOOKS.find((p) => playbookIds.includes(p.id));
  // Glossary/fact follow-ups ("what is kerning" → "give me an example").
  const subjectHead = intents.searchTerm ?? '';
  if (!pb && subjectHead && /\b(?:kerning|leading|tracking|gradient|opacity|bleed|cmyk|rgb|dpi|vector|raster|mockup|branding|typography|logo|canvas|grid)\b/.test(subjectHead)) {
    pb = BRAIN_PLAYBOOKS.find((p) => p.id === 'logo-design-tips');
  }
  if (!pb) {
    // Fall back to keyword cues in the previous answer so follow-ups still resolve.
    const prevLower = lastAssistant.content.toLowerCase().slice(0, 600);
    if (/\b(?:ai|artificial intelligence|machine learning|chatgpt|llm|prompt)\b/.test(prevLower)) {
      pb = BRAIN_PLAYBOOKS.find((p) => p.id === 'what-is-ai');
    } else if (/\b(?:logo|vector|raster|typography|colour|color|cmyk|bleed|mockup|design)\b/.test(prevLower)) {
      pb = BRAIN_PLAYBOOKS.find((p) => p.id === 'logo-design-tips');
    } else if (/\b(?:coding|programming|python|javascript|html|css|api)\b/.test(prevLower)) {
      pb = BRAIN_PLAYBOOKS.find((p) => p.id === 'learn-coding');
    } else if (/\b(?:instagram|content|reels?|caption|hashtag|youtube)\b/.test(prevLower)) {
      pb = BRAIN_PLAYBOOKS.find((p) => p.id === 'start-instagram');
    } else if (/\b(?:study|learn|practice|roadmap|plan|time management|resume)\b/.test(prevLower)) {
      pb = BRAIN_PLAYBOOKS.find((p) => p.id === 'study-plan');
    }
  }

  let facet: string | null = null;
  for (const [name, re] of Object.entries(FOLLOW_UP_FACET_RE)) {
    if (re.test(text)) {
      facet = name;
      break;
    }
  }

  // Study/plan follow-ups after a Panther profile answer keep Panther context: skip.
  if (!pb && topicIds.length > 0 && topicIds.includes('experience') && brief?.ask === 'after') {
    return {
      answer:
        langKey === 'hi'
          ? 'Timeline ke hisaab se: Vihaan Art Studio (Vesu, Surat) me Graphics Designer (Leader of the team) ke roop me 2 saal 6 mahine kaam kiya, aur abhi Ajmera Fashion me Graphics Designer ke roop me kaam kar rahe hain. Iske alawa 2023 me certification aur 2022 me SSC (46.50 PR) complete kiya hai.'
          : "Timeline so far: he worked at Vihaan Art Studio (Vesu, Surat) as Graphics Designer (Leader of the team) for 2 years 6 months, and he is currently a Graphics Designer at Ajmera Fashion. Besides that, he completed his certification in 2023 and SSC in 2022 (46.50 PR).",
      topicId: 'after-experience',
    };
  }

  if (!facet) return null;
  // A facet needs a subject: the previous playbook, or a design-type topic from the last answer.
  if (!pb) return null;
  const category = playbookCategory(pb);
  const answer = FACET_ANSWERS[category]?.[facet];
  if (!answer) return null;
  return { answer: answer[langKey], topicId: `facet-${category}-${facet}` };
}

/**
 * General brain: math, clock/date, acronyms, glossary, playbooks, jokes and
 * light conversation. Returns null when the message is not covered — the caller
 * then falls through to the Panther profile engine / fallback.
 */
export function buildGeneralBrainAnswer(
  prepared: PreparedMessage,
  ctx: BrainContext,
  seed: number
): BrainResult | null {
  const lang = prepared.lang;
  const langKey: 'en' | 'hi' = lang === 'hi' ? 'hi' : 'en';
  const text = prepared.effectiveNorm.corrected;
  const raw = prepared.original.trim();

  // --- Time & date ---
  const asksTime = /\b(?:what(?:'s| is)? (?:the )?time|what time is it|time kya(?: hai)?|kitne baje(?: hain| hai| ho)?|abhi (?:time|kitne baje)|samay kya|current time|time batao|waqt kya|clock kya|kya time hua|is it (?:am|pm))\b/.test(text);
  const asksDate = /\b(?:what(?:'s| is)? (?:the )?date|today'?s date|date kya|aaj (?:ki )?(?:date|tarikh)|aaj ka din|which day|konsa din|what day is (?:it|today)|aaj kya (?:din|date)|today date)\b/.test(text);
  const businessTimeContext = /\b(?:delivery|turnaround|kitne din|kitna time lagega|lagta|takes?|project|design|price|pricing|cost|charge|charges|rate|quote|budget|service|services|logo|poster|management|manage|productivity|routine|schedule|planning|plan|waste|save)\b/.test(text);
  if ((asksTime || asksDate) && prepared.content.length <= 5 && !businessTimeContext) {
    const kind = asksTime && asksDate ? 'both' : asksTime ? 'time' : 'date';
    return {
      answer: buildClockAnswer(kind, resolveClockLanguage(prepared.script, lang)),
      topicId: `clock-${kind}`,
    };
  }

  // --- Math ---
  const math = trySolveMath(raw);
  if (math) {
    const result = formatMathResult(math);
    const answer =
      lang === 'hi'
        ? `${math.expression} = ${result}`
        : `${math.expression} = ${result}`;
    return { answer, topicId: 'math' };
  }

  // --- "who are you" style handled by the engine (capability), skip here ---

  // --- Acronyms (only for all-caps words in the raw message) ---
  const acronym = tryAcronym(raw, lang);
  if (acronym) return acronym;

  // --- Glossary single-word / "what is X" ---
  const glossary = tryGlossary(prepared.effectiveNorm, lang);
  if (glossary) return glossary;

  // --- General knowledge quick facts ---
  for (const fact of GENERAL_FACTS) {
    if (fact.pattern.test(text)) {
      return { answer: langKey === 'hi' ? fact.answer.hi : fact.answer.en, topicId: fact.id };
    }
  }

  // --- Playbooks ---
  const pb = matchPlaybook(prepared.effectiveNorm, prepared.tokens);
  if (pb) {
    const answer = langKey === 'hi' ? pb.answer.hi : pb.answer.en;
    return { answer, topicId: pb.id };
  }

  // --- Greetings with extra context: "good morning, how are you?" ---
  if (/\bhow are you\b|\bkaise ho\b|\bkaisi ho\b|\bhow'?s it going\b|\bwhat'?s up\b|\bkya haal\b|\bsab badhiya\b/.test(text) && prepared.content.length === 0) {
    const tod = timeOfDayGreeting();
    const prefixEn = tod === 'morning' ? 'Good morning! ' : tod === 'afternoon' ? 'Good afternoon! ' : tod === 'evening' ? 'Good evening! ' : '';
    return {
      answer:
        langKey === 'hi'
          ? pickVariant(
              [
                'Main bilkul badhiya hoon, poochhne ke liye thanks! Aap kaise ho? Panther ke kaam me ya kisi aur cheez me help chahiye?',
                'Badhiya hoon bhai, aap batao? Main Jr.Panther — Panther ke design work ke baare me poochh sakte ho ya design/AI/tech me kuch bhi.',
              ],
              seed
            )
          : pickVariant(
              [
                `${prefixEn}I'm doing well, thanks for asking! How can I help you today — Panther's work, or something about design or tech?`,
                `${prefixEn}All good here! What would you like to know — about Panther's design work, or anything else?`,
              ],
              seed
            ),
      topicId: 'howareyou-general',
    };
  }

  // --- Greeting with nothing else ---
  if (GREETING_WORDS.test(raw.trim()) || (/^(?:hi|hey|hello|namaste|namaskar|kem cho|khamma ghad)\b/i.test(text) && prepared.content.length === 0)) {
    const tod = timeOfDayGreeting();
    const prefixEn = tod === 'morning' ? 'Good morning! ' : tod === 'afternoon' ? 'Good afternoon! ' : tod === 'evening' ? 'Good evening! ' : '';
    return {
      answer:
        langKey === 'hi'
          ? pickVariant(
              [
                'Namaste! Main Jr.Panther hoon. Panther ke design work ke baare me kuch bhi poochho, ya design, AI aur tech me help chahiye to batao.',
                'Hey! Kaise help kar sakta hoon? Panther ke portfolio, services ya kisi bhi design/AI/tech sawaal ke saath main hoon.',
              ],
              seed
            )
          : pickVariant(
              [
                `${prefixEn}I'm Jr.Panther — ask me about Panther's design work, or anything about design, AI and tech.`,
                `${prefixEn}Hey! How can I help? You can ask about Panther's portfolio and services, or any design, AI or tech question.`,
              ],
              seed
            ),
      topicId: 'greeting-general',
    };
  }

  // --- Thanks / bye ---
  if (/^(?:ok(?:ay)?\s+)?(?:thanks?(?:\s+a\s+lot|\s+so\s+much|\s+buddy|\s+bro)?|thank\s+you(?:\s+so\s+much|\s+very\s+much)?|thnx|shukriya|dhanyavad|dhanyawad)[\s!.,?]*$/i.test(text) || (/\b(?:thanks|thank you|shukriya|dhanyavad)\b/.test(text) && prepared.content.length <= 1)) {
    return {
      answer:
        langKey === 'hi'
          ? pickVariant(
              [
                'Koi baat nahi! Kuch aur chahiye to batao — Panther ke kaam ke baare me ya design/AI me.',
                'Khushi hui! Aur koi sawaal ho to main yahin hoon.',
                'Welcome! Jab chaho poochh lo.',
              ],
              seed
            )
          : pickVariant(
              [
                "You're welcome! Anything else I can help with — Panther's work, or design and tech questions?",
                'Happy to help! Ask me anytime.',
                "You're welcome! Happy to help — anything else you need, just ask.",
              ],
              seed
            ),
      topicId: 'thanks-general',
    };
  }
  if (/^(?:ok(?:ay)?\s+)?(?:bye+|goodbye|see\s*(?:you|ya)|good\s*night|take\s*care|alvida|phir\s*milte|chalta\s*hoon|gotta\s*go)[\s!.,?]*$/i.test(text)) {
    return {
      answer:
        langKey === 'hi'
          ? pickVariant(
              ['Bye! Jab bhi zaroorat ho, wapas aa jana.', 'Phir milte hain! Apna dhyan rakhna.', 'Alvida! Accha din ho aapka.'],
              seed
            )
          : pickVariant(
              ['Goodbye! Feel free to come back anytime.', 'See you soon! Take care.', 'Bye! Have a great day.'],
              seed
            ),
      topicId: 'bye-general',
    };
  }

  // --- Short acknowledgements ("ok", "hmm", "acha", "nice", "cool") ---
  if (/^(?:ok(?:ay)?|k|kk|hmm+|aha+|achha|accha|theek(?:\s+hai)?|thik(?:\s+hai)?|nice|cool|great|good|awesome|got\s+it|samajh\s+gaya|samajh\s+gayi|haan(?:\s+ji)?|ji|yes|yep|yeah|no|nope|nahi)[\s!.,?]*$/i.test(text)) {
    const positive = /^(?:ok|k|kk|hmm|aha|achha|accha|theek|thik|nice|cool|great|good|awesome|got|samajh|haan|ji|yes|yep|yeah)/i.test(text);
    return {
      answer: positive
        ? langKey === 'hi'
          ? pickVariant(['Achha, badhiya! Aage kya karna hai?', 'Cool! Kuch aur poochhna ho to batao.'], seed)
          : pickVariant(['Great! What would you like to do next?', 'Cool — let me know if there is anything else.'], seed)
        : langKey === 'hi'
          ? pickVariant(['Theek hai. Koi aur sawaal ho to batao.', 'Koi baat nahi — aur kuch chahiye to poochh lo.'], seed)
          : pickVariant(['No problem! Let me know if anything comes up.', 'That is fine — ask me anything else if needed.'], seed),
      topicId: 'ack',
    };
  }

  return null;
}

/** Is the language hint for Devanagari input?</summary */
export function scriptHint(normalized: NormalizedMessage): JrPantherScript {
  return normalized.hasDevanagari ? 'deva' : 'latin';
}
