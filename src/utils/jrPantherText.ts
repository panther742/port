/**
 * Jr.Panther — text understanding utilities for the offline brain.
 *
 * Used by the built-in (no-API-key) answer engine so it can understand:
 *  - English, Hinglish and Hindi (Devanagari) input
 *  - common chat shorthand ("wat", "hw r u", "btao", "konsa", "krta")
 *  - small spelling mistakes via bounded Levenshtein fuzzy correction
 *  - simple arithmetic and date/time questions
 *
 * Nothing here touches the DOM or the network — it is plain TypeScript so it
 * can be unit-tested in Node.
 */

export type JrPantherScript = 'latin' | 'deva';

export interface NormalizedMessage {
  /** Original message, trimmed. */
  raw: string;
  /** Lowercased text with contractions + shorthand expanded and punctuation removed. */
  text: string;
  /** Tokens after shorthand expansion, repeat-collapsing and typo correction. */
  tokens: string[];
  /** Typos-corrected tokens joined with single spaces (used for matching). */
  corrected: string;
  /** True when the message contains Devanagari (Hindi) characters. */
  hasDevanagari: boolean;
}

const DEVANAGARI_RE = /[\u0900-\u097F]/;

export function containsDevanagari(text: string): boolean {
  return DEVANAGARI_RE.test(text);
}

/** Common English contractions → expanded forms (applied before punctuation cleanup). */
const CONTRACTIONS: Array<[RegExp, string]> = [
  [/\bcan'?t\b/g, 'cannot'],
  [/\bwon'?t\b/g, 'will not'],
  [/\b(?:don'?t|dont)\b/g, 'do not'],
  [/\b(?:doesn'?t|doesnt|dosent|dosen'?t)\b/g, 'does not'],
  [/\b(?:didn'?t|didnt)\b/g, 'did not'],
  [/\b(?:isn'?t|isnt)\b/g, 'is not'],
  [/\b(?:aren'?t|arent)\b/g, 'are not'],
  [/\b(?:wasn'?t|wasnt)\b/g, 'was not'],
  [/\b(?:weren'?t|werent)\b/g, 'were not'],
  [/\b(?:wouldn'?t|wouldnt)\b/g, 'would not'],
  [/\b(?:couldn'?t|couldnt)\b/g, 'could not'],
  [/\b(?:shouldn'?t|shouldnt)\b/g, 'should not'],
  [/\b(?:haven'?t|havent)\b/g, 'have not'],
  [/\b(?:hasn'?t|hasnt)\b/g, 'has not'],
  [/\b(?:i'?m|im)\b/g, 'i am'],
  [/\b(?:i'?ve|ive)\b/g, 'i have'],
  [/\b(?:i'?ll|ill)\b/g, 'i will'],
  [/\bhow'?s\b/g, 'how is'],
  [/\bwho'?s\b/g, 'who is'],
  [/\bwhere'?s\b/g, 'where is'],
  [/\bwhat'?s\b/g, 'what is'],
  [/\bthat'?s\b/g, 'that is'],
  [/\bthere'?s\b/g, 'there is'],
  [/\bit'?s\b/g, 'it is'],
  [/\bhe'?s\b/g, 'he is'],
  [/\bshe'?s\b/g, 'she is'],
  [/\blet'?s\b/g, 'let us'],
];

/**
 * Chat shorthand + very common Hinglish spelling variants → canonical form.
 * Single-word values only. Kept conservative so normal English is not changed.
 */
const SHORTHAND: Record<string, string> = {
  // Common short words that must never be fuzzy-"corrected" into another word
  nam: 'nam', nm: 'name', num: 'number', nambar: 'number', shayari: 'shayari', shayri: 'shayari', kavita: 'kavita',
  gaana: 'gaana', gana: 'gaana', kahani: 'kahani', kissa: 'kissa', translate: 'translate', translation: 'translate',
  anuvaad: 'translate', convert: 'convert', mood: 'mood', weather: 'weather', mausam: 'mausam', news: 'news',
  cricket: 'cricket', football: 'football', movie: 'movie', film: 'film', song: 'song', music: 'music', match: 'match',
  biryani: 'biryani', samosa: 'samosa', chai: 'chai', coffee: 'coffee', food: 'food', khana: 'khana', recipe: 'recipe',
  travel: 'travel', ghumna: 'ghumna', trip: 'trip', hotel: 'hotel', flight: 'flight', train: 'train', bus: 'bus',
  doctor: 'doctor', health: 'health', exercise: 'exercise', gym: 'gym', yoga: 'yoga', sleep: 'sleep', neend: 'neend',
  love: 'love', pyaar: 'pyaar', friendship: 'friendship', dosti: 'dosti', family: 'family', gharwalon: 'gharwalon',
  shadi: 'shaadi', shaadi: 'shaadi', breakup: 'breakup', dil: 'dil', khush: 'khush', dukh: 'dukh', tension: 'tension',
  future: 'future', bhavishya: 'future', dream: 'dream', sapna: 'sapna', goal: 'goal', target: 'target',
  karma: 'karma', destiny: 'destiny', luck: 'luck', bhagya: 'bhagya', timepass: 'timepass', bore: 'bore',
  story: 'story', poem: 'poem', quote: 'quote', quotes: 'quotes', shayariya: 'shayari', gazal: 'ghazal', ghazal: 'ghazal',
    // English chat shorthand
  wat: 'what', wats: 'what', wht: 'what', wt: 'what', wot: 'what',
  hw: 'how', hwo: 'how', wbu: 'what about you',
  u: 'you', ur: 'your', urs: 'yours', r: 'are', y: 'why',
  plz: 'please', pls: 'please', plis: 'please', plzz: 'please',
  thx: 'thanks', thanx: 'thanks', tnx: 'thanks', tks: 'thanks', ty: 'thanks',
  bcoz: 'because', bcz: 'because', coz: 'because', cuz: 'because', becoz: 'because',
  abt: 'about', abwt: 'about', thru: 'through', msg: 'message', info: 'information',
  wd: 'would', shud: 'should', cud: 'could', wud: 'would',
  gud: 'good', gd: 'good', btr: 'better', before4: 'before', '2day': 'today', '2nite': 'tonight', '2moro': 'tomorrow', '2morrow': 'tomorrow',
  im: 'i am', ive: 'i have', dont: 'do not', cant: 'cannot', doesnt: 'does not',
  isnt: 'is not', arent: 'are not', didnt: 'did not', wont: 'will not',
  ryt: 'right', rit: 'right', k: 'ok', kk: 'ok', oky: 'okay', oka: 'okay',
  iz: 'is', dat: 'that', dis: 'this', dey: 'they', dem: 'them', dere: 'there', wich: 'which', wid: 'with',
  wen: 'when', wer: 'where', wanna: 'want to', gonna: 'going to', gotta: 'have to', smth: 'something',
  sumthng: 'something', bt: 'but', nd: 'and', tl: 'tell', tll: 'tell', tel: 'tell',
  maam: 'madam', thnx: 'thanks', thanku: 'thank you', thnku: 'thank you',
  // Hinglish spellings
  btao: 'batao', bta: 'batao', btaa: 'batao', btaao: 'batao', bataao: 'batao',
  batao: 'batao', batado: 'batao', batade: 'batao', bataiye: 'batao',
  bataye: 'batao', bataoo: 'batao', bata: 'batao', bato: 'batao', bataou: 'batao',
  krna: 'karna', krne: 'karne', krta: 'karta', krte: 'karte', krti: 'karti',
  kro: 'karo', krdo: 'karo', krlo: 'karo', kr: 'kar', karna: 'karna',
  nhi: 'nahi', nai: 'nahi', ni: 'nahi', nae: 'nahi', nhe: 'nahi', nahin: 'nahi',
  haa: 'haan', ha: 'haan', hn: 'haan', han: 'haan', hnn: 'haan', haan: 'haan',
  kyaa: 'kya', kya: 'kya', ky: 'kya', kiu: 'kyun', kyun: 'kyun',
  konsa: 'kaunsa', konsi: 'kaunsi', konse: 'kaunse', kosa: 'kaunsa', kausa: 'kaunsa',
  kahn: 'kahan', kaha: 'kahan',
  kese: 'kaise', kase: 'kaise', kaisay: 'kaise', kiasa: 'kaisa',
  kitne: 'kitne', kitna: 'kitna', kitni: 'kitni', kitn: 'kitna',
  mujhe: 'mujhe', muje: 'mujhe', mujhko: 'mujhe', mjhe: 'mujhe',
  tujhe: 'tumhe', tmhe: 'tumhe',
  aapko: 'aapko', apko: 'aapko', aapka: 'aapka', apka: 'aapka', aapki: 'aapki', apki: 'aapki',
  tumhara: 'tumhara', tumhari: 'tumhari', tumhra: 'tumhara', tmhara: 'tumhara',
  rhta: 'rahta', rehta: 'rehta', rhti: 'rahti', rehti: 'rehti', rhte: 'rahte',
  rahti: 'rahti', rahte: 'rahte',
  hota: 'hota', hoti: 'hoti', hote: 'hote', h: 'hai', hain: 'hain',
  hoon: 'hoon', hu: 'hoon', hun: 'hoon', huu: 'hoon',
  mai: 'mein', mein: 'mein',
  aur: 'aur', or: 'aur', ya: 'ya', toh: 'to', to: 'to',
  kuchh: 'kuch', kuch: 'kuch', kux: 'kuch',
  accha: 'achha', acha: 'achha',
  thik: 'theek', thk: 'theek', theek: 'theek',
  kyu: 'kyun', q: 'kya',
  // Domain words people often mistype
  softwere: 'software', softwar: 'software', softwre: 'software',
  photosop: 'photoshop', photshop: 'photoshop', photoshp: 'photoshop', phoshop: 'photoshop',
  coreldrw: 'coreldraw', coraldraw: 'coreldraw', coreldarw: 'coreldraw', corel: 'coreldraw',
  instgram: 'instagram', instagrm: 'instagram', insta: 'instagram', instagram: 'instagram',
  whatsap: 'whatsapp', whatsup: 'whatsapp', whatsapp: 'whatsapp', whatapp: 'whatsapp',
  experiance: 'experience', expirence: 'experience', experince: 'experience', experiece: 'experience',
  eduaction: 'education', eduction: 'education', certificat: 'certificate', certficate: 'certificate',
  servise: 'service', servis: 'service', servcie: 'service', servies: 'services',
  projct: 'project', projet: 'project', projec: 'project', proejct: 'project',
  contct: 'contact', conatct: 'contact', caontact: 'contact', kontact: 'contact',
  adress: 'address', adres: 'address', adrees: 'address',
  desgin: 'design', desing: 'design', disign: 'design', degine: 'design',
  grafic: 'graphic', graphc: 'graphic', grafics: 'graphics',
  portfolo: 'portfolio', portfoli: 'portfolio', portfoilo: 'portfolio',
  calender: 'calendar', enviroment: 'environment', recieve: 'receive', seperate: 'separate',
  wala: 'wala', wali: 'wali', wale: 'wale', waley: 'wale',
};

/**
 * Expanded English + Hinglish words that should never be "corrected" as typos.
 * Single words only — multi-word shorthand values are added as separate tokens below.
 */
const RAW_COMMON_WORDS = [
  'a', 'about', 'above', 'after', 'again', 'against', 'ago', 'all', 'also', 'am', 'an', 'and', 'another',
  'answer', 'any', 'anything', 'are', 'around', 'as', 'ask', 'at', 'available', 'away', 'back', 'bad', 'be',
  'because', 'been', 'before', 'behind', 'being', 'below', 'best', 'better', 'between', 'big', 'bit', 'both',
  'but', 'by', 'call', 'came', 'can', 'cannot', 'change', 'check', 'come', 'could', 'day', 'days', 'did', 'do',
  'does', 'doing', 'done', 'down', 'during', 'each', 'early', 'easy', 'either', 'else', 'end', 'enough', 'even',
  'ever', 'every', 'everyone', 'everything', 'example', 'examples', 'few', 'find', 'first', 'for', 'found', 'from',
  'full', 'get', 'gets', 'getting', 'give', 'go', 'going', 'good', 'got', 'great', 'had', 'has', 'have', 'having',
  'he', 'hello', 'help', 'her', 'here', 'hey', 'hi', 'high', 'him', 'his', 'how', 'however', 'i', 'if', 'in',
  'into', 'is', 'it', 'its', 'just', 'keep', 'know', 'known', 'large', 'last', 'late', 'later', 'learn', 'least',
  'less', 'let', 'life', 'like', 'line', 'little', 'long', 'look', 'looking', 'lot', 'love', 'low', 'made', 'make',
  'makes', 'making', 'many', 'may', 'me', 'mean', 'means', 'might', 'mind', 'mine', 'more', 'most', 'much', 'must',
  'my', 'name', 'near', 'need', 'needs', 'never', 'new', 'next', 'nice', 'no', 'none', 'nor', 'not', 'nothing',
  'now', 'number', 'of', 'off', 'often', 'ok', 'okay', 'old', 'on', 'once', 'one', 'only', 'open', 'or', 'other',
  'our', 'out', 'over', 'own', 'part', 'partner', 'people', 'per', 'perhaps', 'person', 'place', 'please', 'point',
  'possible', 'put', 'question', 'quick', 'quite', 'rather', 'read', 'ready', 'real', 'really', 'reason', 'right',
  'run', 'said', 'same', 'saw', 'say', 'says', 'see', 'seem', 'seen', 'send', 'set', 'several', 'shall', 'she',
  'short', 'should', 'show', 'side', 'since', 'small', 'so', 'some', 'someone', 'something', 'sometimes', 'soon',
  'sort', 'still', 'such', 'sure', 'take', 'talk', 'tell', 'than', 'thank', 'thanks', 'that', 'the', 'their', 'them',
  'then', 'there', 'these', 'they', 'thing', 'things', 'think', 'this', 'those', 'though', 'thought', 'three',
  'through', 'time', 'times', 'to', 'today', 'together', 'too', 'took', 'top', 'toward', 'try', 'turn', 'two',
  'under', 'until', 'up', 'upon', 'us', 'use', 'used', 'useful', 'uses', 'using', 'usually', 'very', 'via', 'want',
  'wants', 'was', 'way', 'ways', 'we', 'well', 'went', 'were', 'what', 'when', 'where', 'whether', 'which', 'while',
  'who', 'whole', 'whom', 'why', 'will', 'with', 'within', 'without', 'word', 'words', 'work', 'working', 'works',
  'world', 'would', 'write', 'written', 'writing', 'year', 'years', 'yes', 'yet', 'you', 'young', 'your', 'yours',
  'yourself', 'area', 'boast', 'plain', 'plan', 'plans', 'plant', 'plate', 'play', 'place', 'printer', 'print',
  'prints', 'brand', 'brands', 'board', 'boards', 'photo', 'photos', 'drawn', 'draw', 'drawing', 'sign', 'signs',
  'designer', 'designers', 'designing', 'designed', 'client', 'clients', 'colour', 'colours', 'color', 'colors',
  'image', 'images', 'picture', 'pictures', 'post', 'posts', 'story', 'stories', 'video', 'videos', 'page', 'pages',
  'game', 'games', 'team', 'teams', 'price', 'prices', 'pricing', 'cost', 'costs', 'charge', 'charges', 'rate',
  'rates', 'budget', 'money', 'paid', 'pay', 'buy', 'sell', 'sale', 'free', 'job', 'jobs', 'role', 'field', 'study',
  'student', 'school', 'college', 'course', 'courses', 'class', 'classes', 'teacher', 'learning', 'lesson',
  'lessons', 'skill', 'skills', 'practice', 'project', 'projects', 'create', 'created', 'creating', 'creative',
  'creativity', 'content', 'idea', 'ideas', 'tip', 'tips', 'step', 'steps', 'guide', 'beginner', 'beginners',
  'start', 'starting', 'finish', 'career', 'business', 'market', 'marketing', 'customer', 'customers', 'social',
  'media', 'online', 'offline', 'internet', 'website', 'websites', 'computer', 'laptop', 'phone', 'mobile', 'mail',
  'message', 'messages', 'chat', 'reply', 'answers', 'questions', 'doubt', 'doubts', 'problem', 'problems',
  'solution', 'solutions', 'solve', 'issue', 'issues', 'stuck', 'confused', 'decision', 'dilemma', 'option',
  'options', 'choice', 'choose', 'pick', 'compare', 'difference', 'versus', 'meaning', 'define', 'definition',
  'explain', 'explanation', 'understand', 'simple', 'simply', 'basics', 'basic', 'advanced', 'future', 'present',
  'past', 'india', 'indian', 'english', 'hindi', 'gujarati', 'language', 'languages', 'speak', 'fast', 'slow',
  'hard', 'soft', 'size', 'sizes', 'shape', 'shapes', 'lines', 'text', 'font', 'fonts', 'style', 'styles', 'looks',
  'feel', 'clean', 'modern', 'minimal', 'dark', 'light', 'bright', 'gold', 'black', 'white', 'red', 'blue',
  'green', 'yellow', 'orange', 'pink', 'purple', 'grey', 'gray', 'brown', 'happy', 'sad', 'angry', 'tired',
  'busy', 'difficult', 'important', 'favourite', 'favorite', 'hobby', 'hobbies', 'gaming', 'music', 'travel',
  'traveling', 'travelling', 'movie', 'movies', 'food', 'morning', 'evening', 'night', 'afternoon', 'week',
  'month', 'months', 'hour', 'hours', 'minute', 'minutes', 'second', 'seconds', 'date', 'tomorrow', 'yesterday',
  'weather', 'news', 'match', 'matches', 'score', 'scores', 'won', 'win', 'winner', 'lost', 'player', 'stock',
  'stocks', 'share', 'bitcoin', 'crypto', 'dollar', 'rupee', 'silver', 'current', 'latest', 'live', 'search',
  'google', 'sorry', 'welcome', 'congrats', 'congratulations', 'birthday', 'awesome', 'amazing', 'wonderful',
  'perfect', 'beautiful', 'cool', 'funny', 'joke', 'jokes', 'motivate', 'motivation', 'quote', 'quotes',
  'inspire', 'inspired', 'inspiration', 'sleep', 'eat', 'water', 'home', 'house', 'city', 'country', 'human',
  'robot', 'machine', 'fake', 'true', 'false', 'model', 'company', 'owner', 'boss', 'friend', 'friends',
  'family', 'father', 'mother', 'brother', 'sister', 'wife', 'husband', 'son', 'daughter', 'baby', 'kid', 'child',
  'children', 'boy', 'girl', 'man', 'woman', 'men', 'women', 'sir', 'madam', 'bro', 'dude', 'buddy', 'mate',
  'kya', 'kyaa', 'hai', 'hain', 'ho', 'hoon', 'hu', 'hun', 'ka', 'ki', 'ke', 'ko', 'se', 'mein', 'me', 'mai',
  'aur', 'ya', 'to', 'toh', 'bhi', 'hi', 'na', 'ek', 'ye', 'yeh', 'wo', 'woh', 'is', 'iska', 'iski', 'iske',
  'uska', 'uski', 'uske', 'inka', 'inki', 'inke', 'unka', 'unki', 'unke', 'unhe', 'usse', 'isse', 'kuch',
  'kuchh', 'sab', 'sabkuch', 'koi', 'mujhe', 'muje', 'hume', 'hum', 'aap', 'tum', 'tu', 'tera', 'teri', 'tumhara',
  'tumhari', 'aapka', 'aapki', 'apna', 'apni', 'apne', 'main', 'batao', 'bata', 'bataiye', 'bataye', 'batado',
  'bataao', 'btao', 'bta', 'zara', 'thoda', 'abhi', 'aaj', 'kaise', 'kese', 'kaisa', 'kaisi', 'kab', 'kahan',
  'kaha', 'kaun', 'konsa', 'kaunsa', 'konsi', 'kaunsi', 'konse', 'kaunse', 'kitna', 'kitne', 'kitni', 'hota',
  'hoti', 'hote', 'tha', 'thi', 'the', 'liye', 'bare', 'baare', 'matlab', 'samjhao', 'samjha', 'do', 'de', 'dena',
  'dijiye', 'chahiye', 'raha', 'rahi', 'rahe', 'gaya', 'gayi', 'wala', 'wali', 'wale', 'par', 'pe', 'kar', 'karna',
  'karo', 'karte', 'karta', 'karti', 'krna', 'krta', 'krte', 'krti', 'kro', 'jara', 'achha', 'accha', 'theek',
  'thik', 'sahi', 'haan', 'ha', 'hn', 'hmm', 'nahi', 'nhi', 'nai', 'kyun', 'kyu', 'sun', 'suno', 'dekho', 'dekh',
  'dikhao', 'dikha', 'bhai', 'yaar', 'dost', 'ji', 'shukriya', 'dhanyavad', 'namaste', 'namaskar', 'alvida',
  'phir', 'fir', 'milte', 'kaam', 'saal', 'umar', 'umr', 'naam', 'pata', 'ghar', 'din', 'samay', 'bhasha',
  'padhai', 'padha', 'shauk', 'paisa', 'paise', 'lagega', 'milega', 'hoga', 'hogi', 'waqt', 'aata', 'aati',
  'jaanta', 'jaante', 'jaanti', 'rehta', 'rehti', 'rahta', 'rahti', 'rahte', 'padhte', 'padhta', 'sikha', 'sikhna',
  'seekhna', 'banna', 'banau', 'banana', 'banao', 'banwana', 'karwana', 'krwana', 'milegi', 'lagta', 'lagti',
  'achhi', 'acchi', 'badhiya', 'mast', 'jhakaas', 'zabardast', 'sach', 'jhooth', 'sawal', 'jawab', 'sawaal',
];

/** Single words that must never be typo-corrected: raw list + every shorthand key/value token. */
export const COMMON_WORDS: string[] = (() => {
  const words = new Set<string>(RAW_COMMON_WORDS);
  for (const [key, value] of Object.entries(SHORTHAND)) {
    words.add(key);
    for (const part of value.split(/\s+/)) if (part) words.add(part);
  }
  return [...words];
})();
const COMMON_SET = new Set(COMMON_WORDS);

/** True when a token is a known plain English/Hinglish word (never typo-corrected). */
export function isCommonWord(token: string): boolean {
  return COMMON_SET.has(token.toLowerCase());
}

/** Common request/glue words that should not count as "content" tokens. */
export const STOPWORDS: string[] = [
  'a', 'an', 'the', 'is', 'are', 'am', 'was', 'were', 'be', 'been', 'being', 'do', 'does', 'did', 'of', 'to',
  'in', 'on', 'at', 'for', 'and', 'or', 'but', 'with', 'about', 'from', 'by', 'as', 'if', 'then', 'than', 'so',
  'this', 'that', 'these', 'those', 'there', 'here', 'it', 'its', 'i', 'me', 'my', 'we', 'our', 'you', 'your',
  'he', 'she', 'him', 'her', 'his', 'they', 'them', 'their', 'what', 'which', 'who', 'whom', 'how', 'why', 'when',
  'where', 'can', 'could', 'will', 'would', 'should', 'shall', 'may', 'might', 'must', 'have', 'has', 'had', 'not',
  'no', 'yes', 'please', 'tell', 'give', 'show', 'know', 'want', 'need', 'like', 'more', 'just', 'also', 'some',
  'any', 'all', 'very', 'really', 'much', 'many', 'ok', 'okay', 'hi', 'hello', 'hey', 'thanks', 'thank', 'bye',
  'good', 'great', 'best', 'get', 'got', 'make', 'made', 'take', 'see', 'look', 'find', 'ask', 'use', 'using',
  'used', 'work', 'works', 'working', 'thing', 'things', 'something', 'anything', 'everything', 'someone', 'anyone',
  'us', 'let', 's', 't', 'd', 'll', 've', 're', 'm', 'if', 'into', 'out', 'up', 'down', 'off', 'over', 'again',
  'kya', 'kyaa', 'hai', 'hain', 'ho', 'hoon', 'hu', 'hun', 'ka', 'ki', 'ke', 'ko', 'se', 'mein', 'me', 'mai',
  'aur', 'ya', 'to', 'toh', 'bhi', 'hi', 'na', 'ek', 'ye', 'yeh', 'wo', 'woh', 'iska', 'iski', 'iske', 'uska',
  'uski', 'uske', 'inka', 'inki', 'inke', 'unka', 'unki', 'unke', 'unhe', 'usse', 'isse', 'kuch', 'sab', 'koi',
  'mujhe', 'muje', 'hume', 'hum', 'aap', 'tum', 'tu', 'tera', 'teri', 'tumhara', 'tumhari', 'aapka', 'aapki',
  'main', 'batao', 'bata', 'bataiye', 'bataye', 'batado', 'btao', 'zara', 'thoda', 'abhi', 'aaj', 'kaise', 'kese',
  'kaisa', 'kaisi', 'kab', 'kahan', 'kaha', 'kaun', 'konsa', 'kaunsa', 'konsi', 'kaunsi', 'hota', 'hoti', 'hote',
  'tha', 'thi', 'the', 'liye', 'bare', 'baare', 'matlab', 'samjhao', 'do', 'de', 'dena', 'dijiye', 'raha', 'rahi',
  'rahe', 'wala', 'wali', 'wale', 'par', 'pe', 'kar', 'karna', 'karo', 'karte', 'karta', 'karti', 'achha', 'accha',
  'theek', 'ok', 'haan', 'ha', 'hn', 'hmm', 'nahi', 'nhi', 'kyun', 'kyu', 'yaar', 'bhai', 'ji', 'please', 'na',
  'one', 'two', 'also', 'suno', 'dekho', 'batao', 'jara', 'zara', 'kisi', 'kuch', 'hota', 'hain', 'chahiye',
];

const STOPWORD_SET = new Set(STOPWORDS);

export function isStopword(token: string): boolean {
  return STOPWORD_SET.has(token);
}

/** Very light singularisation used only for keyword comparison (never for regex topics). */
export function stemToken(token: string): string {
  if (token.length > 4 && token.endsWith('ies')) return `${token.slice(0, -3)}y`;
  if (token.length > 4 && /(ches|shes|sses|xes|zes)$/.test(token)) return token.slice(0, -2);
  if (token.length > 3 && token.endsWith('s') && !/(ss|us|is)$/.test(token)) return token.slice(0, -1);
  return token;
}

/**
 * Bounded optimal-string-alignment (Damerau-Levenshtein) distance — insertion,
 * deletion, substitution and adjacent transposition each cost 1. Returns
 * maxDist + 1 early when the limit is exceeded. Catches typos like "parht" → "parth".
 */
export function boundedLevenshtein(a: string, b: string, maxDist: number): number {
  if (a === b) return 0;
  if (Math.abs(a.length - b.length) > maxDist) return maxDist + 1;
  if (a.length === 0) return b.length;
  if (b.length === 0) return a.length;

  let prevPrev = new Array<number>(b.length + 1).fill(maxDist + 1);
  let prev = new Array<number>(b.length + 1);
  let curr = new Array<number>(b.length + 1);
  for (let j = 0; j <= b.length; j += 1) prev[j] = j;

  for (let i = 1; i <= a.length; i += 1) {
    curr[0] = i;
    let rowMin = curr[0];
    for (let j = 1; j <= b.length; j += 1) {
      const cost = a[i - 1] === b[j - 1] ? 0 : 1;
      let best = Math.min(prev[j] + 1, curr[j - 1] + 1, prev[j - 1] + cost);
      if (i > 1 && j > 1 && a[i - 1] === b[j - 2] && a[i - 2] === b[j - 1]) {
        best = Math.min(best, prevPrev[j - 2] + 1);
      }
      curr[j] = best;
      if (best < rowMin) rowMin = best;
    }
    if (rowMin > maxDist) return maxDist + 1;
    const tmp = prevPrev;
    prevPrev = prev;
    prev = curr;
    curr = tmp;
  }
  return prev[b.length];
}

const LATIN_WORD_RE = /^[a-z]+$/;

/** Max edit distance allowed for a word of a given length. */
function maxDistanceFor(length: number): number {
  if (length <= 3) return 0;
  if (length <= 5) return 1;
  return 2;
}

export interface TypoVocabulary {
  /** Canonical words that should be matched exactly or fuzzily. */
  list: string[];
  set: Set<string>;
}

export function createTypoVocabulary(words: Iterable<string>): TypoVocabulary {
  const cleaned = new Set<string>();
  for (const word of words) {
    const w = word.toLowerCase().trim();
    if (LATIN_WORD_RE.test(w) && w.length >= 2) cleaned.add(w);
  }
  const list = [...cleaned];
  return { list, set: cleaned };
}

/** Fuzzy candidates are searchable words only (>= 4 chars, to avoid short-word noise). */
let cachedFuzzySource: { vocab: TypoVocabulary; words: string[] } | null = null;
function fuzzySource(vocab: TypoVocabulary): string[] {
  if (cachedFuzzySource && cachedFuzzySource.vocab === vocab) return cachedFuzzySource.words;
  const words = vocab.list.filter((w) => w.length >= 4);
  cachedFuzzySource = { vocab, words };
  return words;
}

/**
 * Corrects a single latin token against the vocabulary when it is not already a
 * known word. Returns the original token when nothing close enough is found.
 */
export function correctToken(token: string, vocab: TypoVocabulary): string {
  if (!LATIN_WORD_RE.test(token)) return token;
  if (SHORTHAND[token]) return SHORTHAND[token];
  if (vocab.set.has(token)) return token;
  if (COMMON_SET.has(token)) return token;
  // Plural / inflected form of a known vocabulary word — leave as is.
  const stem = stemToken(token);
  if (vocab.set.has(stem) || COMMON_SET.has(stem)) return token;

  const maxDist = maxDistanceFor(token.length);
  if (maxDist === 0) return token;

  let best: string | null = null;
  let bestDist = maxDist + 1;
  for (const candidate of fuzzySource(vocab)) {
    // First letter may itself be mistyped in short words; allow any start, rely on distance.
    if (Math.abs(candidate.length - token.length) > maxDist) continue;
    const d = boundedLevenshtein(token, candidate, maxDist);
    if (d < bestDist) {
      bestDist = d;
      best = candidate;
      if (d === 1) break;
    }
  }
  // Prefer a candidate with the same starting letter when distances tie.
  if (best && bestDist > 1) {
    for (const candidate of fuzzySource(vocab)) {
      if (candidate[0] !== token[0]) continue;
      if (boundedLevenshtein(token, candidate, bestDist - 1) < bestDist) {
        best = candidate;
        break;
      }
    }
  }
  return best ?? token;
}

/**
 * Devanagari → Latin (Hinglish) word map for matching Hindi messages against the
 * same lexicon. Covers the vocabulary people use when asking about Panther, the
 * portfolio and common design/AI/tech topics. Unknown words are kept out of the
 * matching string (but the reply language is still detected as Hindi).
 */
const DEVANAGARI_WORDS: Record<string, string> = {
  'पर्थ': 'parth', 'पार्थ': 'parth', 'पैंथर': 'panther', 'पैन्थर': 'panther', 'अहीर': 'ahir',
  'क्या': 'kya', 'कया': 'kya', 'कौन': 'kaun', 'कौनसा': 'kaunsa', 'कौनसी': 'kaunsi', 'कौनसे': 'kaunse',
  'कहाँ': 'kahan', 'कहां': 'kahan', 'कैसे': 'kaise', 'कैसा': 'kaisa', 'कैसी': 'kaisi', 'कब': 'kab',
  'कितना': 'kitna', 'कितने': 'kitne', 'कितनी': 'kitni', 'क्यों': 'kyun', 'क्यूं': 'kyun', 'क्या है': 'kya hai',
  'मेरा': 'mera', 'मेरी': 'meri', 'मुझे': 'mujhe', 'मुझको': 'mujhe', 'हम': 'hum', 'हमें': 'hume', 'आप': 'aap',
  'आपका': 'aapka', 'आपकी': 'aapki', 'आपके': 'aapke', 'तुम': 'tum', 'तुम्हारा': 'tumhara', 'तुम्हारी': 'tumhari',
  'उसका': 'uska', 'उसकी': 'uski', 'उसके': 'uske', 'उनका': 'unka', 'उनकी': 'unki', 'उनके': 'unke', 'इसका': 'iska',
  'यह': 'ye', 'ये': 'ye', 'वह': 'wo', 'वो': 'wo', 'इस': 'is', 'उस': 'us', 'और': 'aur', 'या': 'ya', 'भी': 'bhi',
  'तो': 'to', 'ना': 'na', 'एक': 'ek', 'सब': 'sab', 'सबकुछ': 'sabkuch', 'कुछ': 'kuch', 'कोई': 'koi',
  'है': 'hai', 'हैं': 'hain', 'हो': 'ho', 'हूँ': 'hoon', 'हूं': 'hoon', 'था': 'tha', 'थी': 'thi', 'थे': 'the',
  'का': 'ka', 'की': 'ki', 'के': 'ke', 'को': 'ko', 'से': 'se', 'में': 'mein', 'मे': 'mein', 'पर': 'par',
  'बताओ': 'batao', 'बताइए': 'bataiye', 'बताएं': 'bataye', 'बता': 'bata', 'बतादो': 'batado', 'बताओगे': 'batao',
  'बताये': 'bataye', 'बताए': 'bataye', 'जरा': 'zara', 'थोड़ा': 'thoda', 'थोडा': 'thoda', 'अभी': 'abhi',
  'आज': 'aaj', 'करता': 'karta', 'करती': 'karti', 'करते': 'karte', 'करना': 'karna', 'करो': 'karo', 'कर': 'kar',
  'किया': 'kiya', 'किए': 'kiye', 'रहा': 'raha', 'रही': 'rahi', 'रहे': 'rahe', 'रहता': 'rehta', 'रहती': 'rehti',
  'होता': 'hota', 'होती': 'hoti', 'होते': 'hote', 'चाहिए': 'chahiye', 'चहिये': 'chahiye', 'मिलेगा': 'milega',
  'मिलेगी': 'milegi', 'लगेगा': 'lagega', 'लगता': 'lagta', 'लगती': 'lagti', 'सकता': 'sakta', 'सकते': 'sakte',
  'सकती': 'sakti', 'सीखना': 'sikhna', 'सीखने': 'sikhne', 'सीखा': 'sikha', 'सिखाना': 'sikhana',
  'करूं': 'karun', 'करूँ': 'karun', 'करें': 'karein', 'बनाना': 'banana', 'बनाने': 'banane', 'बनाओ': 'banao',
  'बनाऊं': 'banau', 'बनाऊँ': 'banau', 'बनाया': 'banaya', 'बनती': 'banti', 'बनता': 'banta', 'बनेगा': 'banega',
  'चाहते': 'chahte', 'चाहता': 'chahta', 'दीजिए': 'dijiye', 'दो': 'do', 'दे': 'de', 'दें': 'dein', 'जानना': 'jaanna',
  'जानते': 'jaante', 'जानता': 'jaanta', 'आता': 'aata', 'आती': 'aati', 'पता': 'pata', 'पसंद': 'pasand',
  'नाम': 'naam', 'उम्र': 'umar', 'आयु': 'umar', 'जन्म': 'janm', 'जन्मदिन': 'birthday',
  'पिता': 'pita', 'पापा': 'papa', 'डैड': 'dad', 'शहर': 'city', 'गुजरात': 'gujarat',
  'सूरत': 'surat', 'भारत': 'india', 'खून': 'blood', 'ब्लड': 'blood', 'ग्रुप': 'group', 'शादी': 'shaadi',
  'शादीशुदा': 'married', 'कुंवारा': 'unmarried', 'अविवाहित': 'unmarried', 'लिंग': 'gender', 'राष्ट्रीयता': 'nationality',
  'भाषा': 'bhasha', 'भाषाएं': 'languages', 'भाषाएँ': 'languages', 'शौक': 'shauk', 'हॉबी': 'hobby', 'हॉबीज़': 'hobbies',
  'पेशा': 'profession', 'व्यवसाय': 'profession', 'काम': 'kaam', 'कामकाज': 'kaam', 'नौकरी': 'job',
  'कंपनी': 'company', 'स्टूडियो': 'studio', 'अनुभव': 'experience', 'अनुभवी': 'experience', 'अजमेरा': 'ajmera', 'फैशन': 'fashion',
  'विहान': 'vihaan', 'वेसू': 'vesu', 'शिक्षा': 'education', 'पढ़ाई': 'padhai', 'पढाई': 'padhai', 'स्कूल': 'school',
  'बोर्ड': 'board', 'कोर्स': 'course', 'सर्टिफिकेट': 'certificate', 'प्रमाणपत्र': 'certificate',
  'डिग्री': 'degree', 'डिप्लोमा': 'diploma', 'सेवा': 'services', 'सेवाएं': 'services', 'सेवाएँ': 'services',
  'प्रोजेक्ट': 'projects', 'प्रोजेक्ट्स': 'projects', 'पोर्टफोलियो': 'portfolio', 'डिजाइन': 'design',
  'डिज़ाइन': 'design', 'डिजाइनर': 'designer', 'ग्राफिक': 'graphic', 'ग्राफ़िक': 'graphic', 'लोगो': 'logo',
  'पोस्टर': 'poster', 'पैकेजिंग': 'packaging', 'ब्रांडिंग': 'branding', 'ब्रांड': 'brand', 'टाइपोग्राफी': 'typography',
  'कलर': 'color', 'रंग': 'color', 'रंगों': 'colors', 'वेक्टर': 'vector', 'मॉकअप': 'mockup', 'सोशल': 'social',
  'मीडिया': 'media', 'प्रिंट': 'print', 'लोकप्रिय': 'popular', 'फोटो': 'photo', 'तस्वीर': 'photo',
  'सॉफ्टवेयर': 'software', 'सॉफ्टवेअर': 'software', 'टूल्स': 'tools', 'टूल': 'tool', 'कोरलड्रॉ': 'coreldraw',
  'कोरलड्रा': 'coreldraw', 'कोरल': 'corel', 'फोटोशॉप': 'photoshop', 'फोटोशाप': 'photoshop', 'एडोबी': 'adobe',
  'फाइल': 'file', 'फाइलें': 'files', 'फॉर्मेट': 'format', 'फॉर्मेट्स': 'formats', 'एक्सटेंशन': 'extension',
  'कीमत': 'price', 'क़ीमत': 'price', 'दाम': 'price', 'प्राइस': 'price', 'चार्ज': 'charge', 'चार्जेस': 'charges',
  'रेट': 'rate', 'बजट': 'budget', 'पैसा': 'paisa', 'पैसे': 'paise', 'कोट': 'quote',
  'समय': 'samay', 'टाइम': 'time', 'देरी': 'delay', 'दिन': 'din', 'घंटे': 'ghante', 'महीने': 'mahine',
  'संपर्क': 'contact', 'कॉन्टैक्ट': 'contact', 'नंबर': 'number', 'फोन': 'phone', 'फ़ोन': 'phone',
  'मोबाइल': 'mobile', 'व्हाट्सएप': 'whatsapp', 'वाट्सएप': 'whatsapp', 'ईमेल': 'email', 'मेल': 'mail',
  'इंस्टाग्राम': 'instagram', 'इंस्टा': 'instagram', 'डिस्कॉर्ड': 'discord', 'रिज्यूमे': 'resume', 'बायोडाटा': 'resume',
  'एड्रेस': 'address', 'पत्ता': 'address', 'जानकारी': 'information', 'डिटेल्स': 'details',
  'डिटेल': 'detail', 'पूरी': 'poori', 'पूरा': 'pura', 'सारी': 'saari', 'सारा': 'saara',
  'नमस्ते': 'namaste', 'नमस्कार': 'namaskar', 'हैलो': 'hello', 'हेलो': 'hello', 'हाय': 'hi',
  'हैप्पी': 'happy', 'गुड': 'good', 'मॉर्निंग': 'morning', 'सुबह': 'morning', 'शाम': 'evening', 'रात': 'night',
  'धन्यवाद': 'thanks', 'शुक्रिया': 'shukriya', 'थैंक्स': 'thanks', 'थैंक': 'thank', 'अलविदा': 'alvida',
  'बाय': 'bye', 'फिर': 'phir', 'मिलते': 'milte',
  'ठीक': 'theek', 'अच्छा': 'achha', 'अच्छे': 'achhe', 'हाँ': 'haan', 'हां': 'haan', 'जी': 'ji', 'नहीं': 'nahi',
  'नही': 'nahi', 'मतलब': 'matlab', 'मदद': 'help', 'सहायता': 'help', 'कृपया': 'please',
  'एआई': 'ai', 'आर्टिफिशियल': 'artificial', 'इंटेलिजेंस': 'intelligence',
  'मशीन': 'machine', 'लर्निंग': 'learning', 'टेक्नोलॉजी': 'technology', 'तकनीक': 'technology', 'टेक': 'tech',
  'कंप्यूटर': 'computer', 'इंटरनेट': 'internet', 'वेबसाइट': 'website', 'ऐप': 'app',
  'कोडिंग': 'coding', 'कोड': 'code', 'प्रोग्रामिंग': 'programming', 'डेवलपर': 'developer', 'पाइथन': 'python',
  'जावास्क्रिप्ट': 'javascript', 'एपीआई': 'api', 'डेटाबेस': 'database', 'सर्वर': 'server',
  'टिप्स': 'tips', 'टिप': 'tip', 'गाइड': 'guide', 'चेकलिस्ट': 'checklist', 'प्रोसेस': 'process', 'आइडिया': 'idea',
  'आइडियाज': 'ideas', 'ट्रेंड': 'trend', 'ट्रेंड्स': 'trends', 'कंटेंट': 'content', 'क्रिएटर': 'creator',
  'यूट्यूब': 'youtube', 'रील्स': 'reels', 'रील': 'reel', 'कैप्शन': 'caption', 'कैप्शन्स': 'captions',
  'हैशटैग': 'hashtag', 'स्टोरी': 'story', 'स्टोरीज़': 'stories', 'पोस्ट': 'post', 'पोस्ट्स': 'posts',
  'मार्केटिंग': 'marketing', 'रणनीति': 'strategy', 'फ्रीलांसिंग': 'freelancing', 'फ्रीलांस': 'freelance',
  'क्लाइंट': 'client', 'क्लाइंट्स': 'clients', 'सैलरी': 'salary', 'इंटरव्यू': 'interview', 'करियर': 'career',
  'पढ़ने': 'study', 'स्टडी': 'study', 'किताब': 'book', 'किताबें': 'books',
  'प्रोडक्टिविटी': 'productivity', 'फोकस': 'focus', 'मोटिवेशन': 'motivation', 'कॉन्फिडेंस': 'confidence',
  'चुटकुला': 'joke', 'जोक': 'joke', 'मजेदार': 'funny', 'हंसाओ': 'funny', 'गणित': 'math', 'जोड़': 'plus',
  'घटा': 'minus', 'गुणा': 'multiply', 'भाग': 'divide', 'प्रतिशत': 'percent', 'दिनांक': 'date', 'तारीख': 'date',
  'बजे': 'baje', 'कितने बजे': 'kitne baje', 'धरती': 'earth',
  'सूरज': 'sun', 'चांद': 'moon', 'आसमान': 'sky', 'नीला': 'blue', 'पानी': 'water',
  'राजधानी': 'capital', 'देश': 'country', 'दुनिया': 'world', 'इतिहास': 'history', 'विज्ञान': 'science',
  'अंग्रेजी': 'english', 'हिंदी': 'hindi', 'गुजराती': 'gujarati', 'ज्ञान': 'knowledge', 'टेक्निक': 'technique',
  'फ्री': 'free', 'बेस्ट': 'best', 'नया': 'new', 'नई': 'new', 'बड़ा': 'big', 'छोटा': 'small',
  'सस्ता': 'cheap', 'महंगा': 'expensive', 'जल्दी': 'fast', 'धीमा': 'slow', 'आसान': 'easy', 'मुश्किल': 'difficult',
};

/**
 * Transliterates Devanagari tokens into their Latin (Hinglish) equivalents so
 * Hindi messages can be matched by the same lexicon. Unknown Devanagari words
 * are dropped from the matching string (the reply language is still Hindi).
 */
export function transliterateDevanagari(text: string): string {
  const out: string[] = [];
  for (const token of text.split(/\s+/)) {
    if (!token) continue;
    if (!DEVANAGARI_RE.test(token)) {
      out.push(token);
      continue;
    }
    const clean = token.replace(/[।!?,.;:"'()\-–—]/g, '');
    const mapped = DEVANAGARI_WORDS[clean] ?? DEVANAGARI_WORDS[token];
    if (mapped) out.push(mapped);
  }
  return out.join(' ');
}

/**
 * Normalises a raw user message: lowercase, contractions, punctuation, chat
 * shorthand, repeated letters and small typos (against the given vocabulary).
 */
export function normalizeMessage(raw: string, vocab: TypoVocabulary): NormalizedMessage {
  const original = raw.trim();
  const hasDevanagari = containsDevanagari(original);

  let text = original
    .normalize('NFKC')
    .toLowerCase()
    .replace(/[\u2018\u2019\u02bc`´]/g, "'")
    .replace(/[\u201c\u201d]/g, '"')
    .replace(/[\u2013\u2014]/g, '-');
  if (hasDevanagari) text = transliterateDevanagari(text);

  for (const [pattern, replacement] of CONTRACTIONS) {
    text = text.replace(pattern, replacement);
  }
  // Remaining possessive 's → drop the suffix ("parth's name" → "parth name").
  text = text.replace(/([a-z])'s\b/g, '$1');
  // Any leftover apostrophes / punctuation → spaces (Devanagari is preserved).
  text = text.replace(/[^a-z0-9\u0900-\u097F]+/gi, ' ');

  const rawTokens = text.split(/\s+/).filter((t) => t.length > 0);
  const expanded = rawTokens.map((token) => {
    if (!LATIN_WORD_RE.test(token)) return token;
    const collapsed = token.replace(/([a-z])\1{2,}/g, '$1');
    return SHORTHAND[collapsed] ?? collapsed;
  });

  const tokens = expanded.map((token) => correctToken(token, vocab));

  return {
    raw: original,
    text: expanded.join(' '),
    tokens,
    corrected: tokens.join(' '),
    hasDevanagari,
  };
}

/** Content tokens (stopwords removed) for "bare keyword" checks. */
export function contentTokens(tokens: string[]): string[] {
  return tokens.filter((t) => t.length > 0 && !isStopword(t) && !/^\d+$/.test(t));
}

/* ------------------------------------------------------------------ */
/* Simple arithmetic                                                   */
/* ------------------------------------------------------------------ */

export interface MathResult {
  /** The human-readable expression, e.g. "12 × 8". */
  expression: string;
  value: number;
}

function formatNumber(value: number): string {
  if (!Number.isFinite(value)) return '';
  const clean = Math.round(value * 1e6) / 1e6;
  return String(clean);
}

class MathParser {
  private pos = 0;
  constructor(private readonly input: string) {}

  private peek(): string {
    while (this.pos < this.input.length && this.input[this.pos] === ' ') this.pos += 1;
    return this.input[this.pos] ?? '';
  }

  private consume(ch: string): void {
    if (this.peek() === ch) this.pos += 1;
  }

  parse(): number | null {
    const value = this.parseExpression();
    if (value === null) return null;
    this.skipSpaces();
    if (this.pos !== this.input.length) return null;
    return Number.isFinite(value) ? value : null;
  }

  private skipSpaces(): void {
    while (this.pos < this.input.length && this.input[this.pos] === ' ') this.pos += 1;
  }

  private parseExpression(): number | null {
    let left = this.parseTerm();
    if (left === null) return null;
    for (;;) {
      const ch = this.peek();
      if (ch !== '+' && ch !== '-') return left;
      this.consume(ch);
      const right = this.parseTerm();
      if (right === null) return null;
      left = ch === '+' ? left + right : left - right;
    }
  }

  private parseTerm(): number | null {
    let left = this.parsePower();
    if (left === null) return null;
    for (;;) {
      const ch = this.peek();
      if (ch !== '*' && ch !== '/' && ch !== '%') return left;
      this.consume(ch);
      const right = this.parsePower();
      if (right === null) return null;
      if (ch === '*') left *= right;
      else if (ch === '/') {
        if (right === 0) return null;
        left /= right;
      } else left %= right;
    }
  }

  private parsePower(): number | null {
    const base = this.parseUnary();
    if (base === null) return null;
    if (this.peek() === '^') {
      this.consume('^');
      const exponent = this.parsePower();
      if (exponent === null) return null;
      if (Math.abs(exponent) > 100) return null;
      const result = Math.pow(base, exponent);
      return Number.isFinite(result) ? result : null;
    }
    return base;
  }

  private parseUnary(): number | null {
    const ch = this.peek();
    if (ch === '-') {
      this.consume('-');
      const value = this.parseUnary();
      return value === null ? null : -value;
    }
    if (ch === '+') {
      this.consume('+');
      return this.parseUnary();
    }
    return this.parsePrimary();
  }

  private parsePrimary(): number | null {
    const ch = this.peek();
    if (ch === '(') {
      this.consume('(');
      const value = this.parseExpression();
      if (value === null) return null;
      if (this.peek() !== ')') return null;
      this.consume(')');
      return value;
    }
    const match = /^\d+(?:\.\d+)?/.exec(this.input.slice(this.pos));
    if (!match) return null;
    this.pos += match[0].length;
    return Number(match[0]);
  }
}

/** Evaluates a plain arithmetic expression (safe recursive-descent parser, no eval). */
export function evaluateMathExpression(expression: string): number | null {
  const cleaned = expression.replace(/[×xX]/g, '*').replace(/÷/g, '/').replace(/,/g, '').trim();
  if (!cleaned || !/^[\d\s+\-*/^().%]+$/.test(cleaned)) return null;
  if (!/\d/.test(cleaned)) return null;
  return new MathParser(cleaned).parse();
}

/**
 * Detects simple arithmetic questions like "what is 12*8", "25% of 400",
 * "125 + 75 kitna hota hai" or "square root of 144".
 */
export function trySolveMath(raw: string): MathResult | null {
  const text = raw
    .trim()
    .toLowerCase()
    .replace(/[\u2013\u2014]/g, '-')
    .replace(/[?=]/g, ' ')
    .replace(/\b(?:what\s+is|what's|whats|what\s+are|calculate|calc|solve|compute|evaluate|kitna\s+hota\s+(?:hai|h)\b|kitna\s+hai|kitne\s+hote\s+hain|batao|equals?)\b/g, ' ')
    .replace(/\b(?:percent|percentage)\s+(?:of|ka)\b/g, '% of')
    .replace(/(\d+(?:\.\d+)?)\s*%\s*(?:of|ka)\s*(\d+(?:\.\d+)?)/g, '$1%$2')
    .replace(/\b(?:square\s+root(?:\s+of)?|sqrt(?:\s+of)?|root\s+of)\s*(\d+(?:\.\d+)?)/g, 'sqrt($1)')
    .replace(/\bplus\b/g, '+')
    .replace(/\bminus\b/g, '-')
    .replace(/\b(?:multiplied\s+by|multiply\s+by|times|into)\b/g, '*')
    .replace(/\b(?:divided\s+by|divide\s+by)\b/g, '/')
    .replace(/\bx\b/g, '*')
    .replace(/\s+/g, ' ')
    .trim();

  if (!text) return null;

  // "25%400" from the percent rewrite above.
  const percentMatch = /^(\d+(?:\.\d+)?)%(\d+(?:\.\d+)?)$/.exec(text);
  if (percentMatch) {
    const pct = Number(percentMatch[1]);
    const base = Number(percentMatch[2]);
    if (Number.isFinite(pct) && Number.isFinite(base)) {
      return { expression: `${pct}% of ${base}`, value: (pct / 100) * base };
    }
  }

  const sqrtMatch = /^sqrt\((\d+(?:\.\d+)?)\)$/.exec(text);
  if (sqrtMatch) {
    const value = Math.sqrt(Number(sqrtMatch[1]));
    if (Number.isFinite(value)) return { expression: `√${sqrtMatch[1]}`, value };
    return null;
  }

  // A bare expression: digits and operators (allow spaces). Avoid treating dates like
  // "2023-2024" (no spaces around a minus) as sums.
  if (!/^[\d\s+\-*/^().]+$/.test(text)) return null;
  if (!/[+\-*/^]/.test(text)) return null;
  if (/\d-\d/.test(text) && !/\d\s+-\s+\d/.test(text)) return null;

  const value = evaluateMathExpression(text);
  if (value === null) return null;
  const readable = text.replace(/\*/g, '×').replace(/\//g, '÷').replace(/\s+/g, ' ').trim();
  return { expression: readable, value };
}

export function formatMathResult(result: MathResult): string {
  return formatNumber(result.value);
}

/* ------------------------------------------------------------------ */
/* Date / time formatting                                              */
/* ------------------------------------------------------------------ */

const HINDI_WEEKDAYS = ['रविवार', 'सोमवार', 'मंगलवार', 'बुधवार', 'गुरुवार', 'शुक्रवार', 'शनिवार'];
const HINDI_MONTHS = [
  'जनवरी', 'फ़रवरी', 'मार्च', 'अप्रैल', 'मई', 'जून',
  'जुलाई', 'अगस्त', 'सितंबर', 'अक्टूबर', 'नवंबर', 'दिसंबर',
];
const EN_WEEKDAYS = ['Sunday', 'Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday'];
const EN_MONTHS = [
  'January', 'February', 'March', 'April', 'May', 'June',
  'July', 'August', 'September', 'October', 'November', 'December',
];

export function formatClock(now: Date): string {
  let hours = now.getHours();
  const minutes = now.getMinutes();
  const suffix = hours >= 12 ? 'PM' : 'AM';
  hours = hours % 12;
  if (hours === 0) hours = 12;
  return `${hours}:${String(minutes).padStart(2, '0')} ${suffix}`;
}

export type ClockLanguage = 'en' | 'hi' | 'deva';

export function buildClockAnswer(kind: 'time' | 'date' | 'both', lang: ClockLanguage, now: Date = new Date()): string {
  const clock = formatClock(now);
  const day = now.getDay();
  const date = now.getDate();
  const month = now.getMonth();
  const year = now.getFullYear();

  if (lang === 'deva') {
    const dateStr = `${HINDI_WEEKDAYS[day]}, ${date} ${HINDI_MONTHS[month]} ${year}`;
    if (kind === 'time') return `अभी ${clock} बजे हैं।`;
    if (kind === 'date') return `आज ${dateStr} है।`;
    return `अभी ${clock} बजे हैं, और आज ${dateStr} है।`;
  }
  if (lang === 'hi') {
    const dateStr = `${EN_WEEKDAYS[day]}, ${date} ${EN_MONTHS[month]} ${year}`;
    if (kind === 'time') return `Abhi ${clock} baje hain.`;
    if (kind === 'date') return `Aaj ${dateStr} hai.`;
    return `Abhi ${clock} baje hain, aur aaj ${dateStr} hai.`;
  }
  const dateStr = `${EN_WEEKDAYS[day]}, ${date} ${EN_MONTHS[month]} ${year}`;
  if (kind === 'time') return `It's ${clock} right now.`;
  if (kind === 'date') return `Today is ${dateStr}.`;
  return `It's ${clock} right now, and today is ${dateStr}.`;
}

/** Time-of-day greeting word for the current clock (used to personalise greetings). */
export function timeOfDayGreeting(now: Date = new Date()): 'morning' | 'afternoon' | 'evening' | 'night' {
  const hour = now.getHours();
  if (hour >= 5 && hour < 12) return 'morning';
  if (hour >= 12 && hour < 17) return 'afternoon';
  if (hour >= 17 && hour < 21) return 'evening';
  return 'night';
}
