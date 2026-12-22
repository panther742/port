/**
 * Jr.Panther offline answer engine.
 *
 * Conversational, ChatGPT-style answers about Panther (Parth Ahir) with automatic
 * English / Hinglish matching. Used directly when no AI provider key is
 * configured, and as a safety net if the API call fails.
 *
 * 2025 upgrade — the engine is now context-aware and much more capable:
 *  - text understanding: typing shorthand, spelling mistakes (bounded Damerau-
 *    Levenshtein fuzzy correction), Hinglish and Hindi (Devanagari) input
 *  - conversation memory: follow-ups like "aur uski salary?", "iska price?",
 *    "tell me more", "the second one" resolve against earlier turns
 *  - general assistant brain: design, AI, technology, coding, content creation,
 *    learning, planning, problem-solving, math, date/time and general knowledge
 *    playbooks (src/data/jrPantherKnowledge.ts + src/utils/jrPantherBrain.ts)
 *  - never invents Panther facts: his details come only from the verified
 *    knowledge base in src/data/jrPantherData.ts and the TOPICS list below
 */

import { JR_PANTHER_SYSTEM_PROMPT } from '../data/jrPantherData';
import {
  buildContextualFollowUp,
  buildGeneralBrainAnswer,
  buildMoreAnswer,
  detectProfileTopics,
  extractListItems,
  ENGINE_TOPIC_META,
  inferPreviousIntents,
  isBareKeywordSurface,
  labelForTopic,
  pickVariant,
  prepareUserMessage,
  JR_PANTHER_TYPO_VOCAB,
  type BrainContext,
  type BrainTurn,
  type EngineTopicId,
  type PreparedMessage,
  type PrepContextBrief,
} from './jrPantherBrain';
import { normalizeMessage } from './jrPantherText';
import { BRAIN_PLAYBOOKS } from '../data/jrPantherKnowledge';

export type { JrPantherLanguage } from './jrPantherBrain';
import type { JrPantherLanguage } from './jrPantherBrain';
export { JR_PANTHER_SYSTEM_PROMPT };

export interface JrPantherTurn {
  role: 'user' | 'assistant';
  content: string;
}

interface TopicAnswer {
  en: string;
  hi: string;
}

interface Topic {
  id: string;
  pattern: RegExp;
  answer: TopicAnswer;
}

export const JR_PANTHER_FALLBACK: TopicAnswer = {
  en: "I'm Jr.Panther — I know everything about Panther's design work, skills, experience, services and contact details, and I can help with design, AI, tech, coding and learning questions too. Ask me anything, or just chat with me.",
  hi: 'Main Jr.Panther hoon — Panther ke design work, skills, experience, services aur contact details sab mujhe pata hai, aur design, AI, tech, coding aur learning ke sawaalon me bhi help kar sakta hoon. Kuch bhi poochho, ya normal chat bhi kar sakte ho.',
};

/** Alternate phrasings so repeated questions never get the exact same canned reply. */
export const JR_PANTHER_FALLBACK_VARIANTS: TopicAnswer[] = [
  {
    en: "Hmm, I'm not sure about that one. I can help with Panther's design work, services, pricing and contact details — or with design, AI, tech, coding and learning questions. What would you like to know?",
    hi: 'Hmm, is baare me mujhe pakka nahi pata. Main Panther ke design work, services, pricing aur contact details me help kar sakta hoon — ya design, AI, tech, coding aur learning ke sawaalon me. Aap kya jaanna chahte ho?',
  },
  {
    en: "I don't have reliable information on that. If it is about Panther, ask me about his work, software, experience, pricing or how to reach him — and for general topics I can help with design, AI, technology and coding. If it still matters, check a trusted source or ask Panther directly.",
    hi: 'Is baare me mere paas bharosemand information nahi hai. Agar Panther ke baare me hai to unke work, software, experience, pricing ya contact ke baare me poochho — aur general topics me main design, AI, technology aur coding me help kar sakta hoon. Zaroori ho to kisi trusted source se check karo ya Panther se directly poochho.',
  },
  {
    en: "That is outside what I can confirm. I am best at Panther's portfolio, plus practical design, AI, tech and coding help — want to try one of those?",
    hi: 'Ye main pakka confirm nahi kar sakta. Main Panther ke portfolio me aur practical design, AI, tech aur coding help me sabse accha hoon — inme se kuch poochhna chahoge?',
  },
];

/** Picks a safe, non-repetitive fallback for the given language. */
function fallbackAnswer(seq: number, lang: 'en' | 'hi', recentAssistantReplies: string[] = []): string {
  const pool = [JR_PANTHER_FALLBACK, ...JR_PANTHER_FALLBACK_VARIANTS].map((a) => a[lang]);
  const used = new Set(recentAssistantReplies.map((r) => r.trim()));
  for (let i = 0; i < pool.length; i += 1) {
    const candidate = pool[(Math.abs(seq) + i) % pool.length];
    if (!used.has(candidate.trim())) return candidate;
  }
  return pool[Math.abs(seq) % pool.length];
}

/** Short conversational reply pairs so the assistant feels like a normal chat. */
export const JR_PANTHER_CHAT_REPLIES: Record<string, TopicAnswer[]> = {
  greeting: [
    {
      en: "Hey! I'm Jr.Panther. How can I help you today?",
      hi: 'Hey! Main Jr.Panther hoon. Aaj kaise help kar sakta hoon?',
    },
    {
      en: 'Hello! Good to see you. What would you like to know?',
      hi: 'Namaste! Kya jaanna chahenge aap?',
    },
    {
      en: 'Hi there! Ask me anything about Panther or his design work.',
      hi: 'Hi! Panther ya unke design work ke baare me kuch bhi poochhiye.',
    },
  ],
  thanks: [
    {
      en: "You're welcome! Anything else I can help you with?",
      hi: 'Koi baat nahi! Kuch aur chahiye to batao.',
    },
    {
      en: 'Happy to help. Let me know if you need anything else.',
      hi: 'Khushi hui help karke. Aur kuch chahiye to batao.',
    },
  ],
  bye: [
    {
      en: 'Goodbye! Feel free to come back anytime.',
      hi: 'Bye! Jab bhi zaroorat ho, wapas aa jaana.',
    },
    {
      en: 'See you soon! Take care.',
      hi: 'Phir milte hain! Apna dhyan rakhna.',
    },
  ],
  howareyou: [
    {
      en: "I'm doing great, thanks for asking! How can I help you with Panther's work today?",
      hi: 'Main bilkul badhiya hoon, poochhne ke liye thanks! Panther ke work me aaj kaise help karun?',
    },
  ],
  capability: [
    {
      en: "I'm Jr.Panther, Panther's AI assistant. I can tell you about his graphic design services, CorelDRAW and Photoshop skills, work experience, education, projects, pricing, turnaround time and contact details — or just chat with you.",
      hi: 'Main Jr.Panther, Panther ka AI assistant hoon. Main unki graphic design services, CorelDRAW aur Photoshop skills, work experience, education, projects, pricing, turnaround time aur contact details bata sakta hoon — ya normal chat bhi kar sakta hoon.',
    },
    {
      en: "I'm Jr.Panther, Panther's AI assistant. I know his profile, services, projects and contact details, and I can also help with graphic design, AI, technology, coding, content creation, learning and planning questions.",
      hi: 'Main Jr.Panther, Panther ka AI assistant hoon. Mujhe unka profile, services, projects aur contact details pata hain, aur main graphic design, AI, technology, coding, content creation, learning aur planning ke sawaalon me bhi help kar sakta hoon.',
    },
    {
      en: "I'm Jr.Panther, Panther's AI assistant. Ask me about his design work, skills, experience, services, pricing or contact details — and I can guide you on design, AI, tech, coding and learning. I can't generate files like PDFs or images myself, but I can tell you exactly how to make them.",
      hi: 'Main Jr.Panther, Panther ka AI assistant hoon. Unke design work, skills, experience, services, pricing ya contact details poochho — aur design, AI, tech, coding aur learning par main guide kar sakta hoon. Main khud PDF ya images generate nahi kar sakta, par kaise bana sakte ho ye main step by step bata dunga.',
    },
  ],
};

/** Honest "I cannot do that live" replies for capability requests the assistant should not fake. */
const LIMIT_REPLIES: Array<{ test: RegExp; answer: TopicAnswer }> = [
  {
    test: /\b(?:translate|translation|anuvaad)\b/,
    answer: {
      en: "I can't run a full live translation engine here, but I can translate short phrases and help you word a message in Hindi, Gujarati or English — paste the line and tell me which language you want.",
      hi: 'Main yahan pura live translation engine nahi chala sakta, par chhote phrases translate kar sakta hoon aur Hindi, Gujarati ya English me message likhne me help kar sakta hoon — line paste karo aur batao kaunsi language chahiye.',
    },
  },
  {
    test: /\b(?:make|create|generate|bana|banado|banade|bana do|bana de)\b.*\b(?:pdf|image|photo|picture|video|audio|song|file|document)\b|\b(?:pdf|image|video|audio)\b.*\b(?:bana|banao|banado|generate|create|make)\b/,
    answer: {
      en: "I can't generate files or media directly in this chat, but I can tell you the exact steps to make it — for example a PDF in CorelDRAW/Photoshop (Export → PDF) or from Canva (Download → PDF Print). Tell me what the file is for and I'll guide you.",
      hi: 'Main is chat me directly files ya media generate nahi kar sakta, par exact steps bata sakta hoon — jaise CorelDRAW/Photoshop me PDF (Export → PDF) ya Canva se (Download → PDF Print). Batao file kis kaam ki hai, main guide kar dunga.',
    },
  },
  {
    test: /\b(?:shayari|shayri|poem|kavita|kahani|story|gaana|song|rap)\b/,
    answer: {
      en: "I'm better at design, AI and tech than writing full poems — but here's a short design-themed one: 'Har line ek soch, har rang ek kahani — design me chhupa hai, mehnat ka fasana.' Want a caption or slogan for a design instead?",
      hi: "Main poori shayari likhne se zyada design, AI aur tech me accha hoon — par ye chhoti si design wali line rakh lo: 'Har line ek soch, har rang ek kahani — design me chhupa hai, mehnat ka fasana.' Iske bajaye design ke liye caption ya slogan chahiye to batao.",
    },
  },
];

export const JR_PANTHER_FULL_PROFILE: TopicAnswer = {
  en: `Panther (Parth Ahir) — full profile:

• Name: Panther (Parth Ahir)
• Father: Mansukhbhai Kachhad
• Date of birth: 17 March 2007 (19 years old)
• Gender / Nationality: Male · Indian
• Blood group: B+
• Marital status: Unmarried (single)
• Languages: Gujarati, Hindi, English
• Hobbies: Gaming, Traveling, Music, Graphic Design
• Address: 10 Ashirwad Bungalows, Godadara, Surat – 395010, Gujarat, India
• Aliases / handles: Panther_742 · @parth_z74

Profession & skills:
• Graphic Designer & CorelDRAW Specialist
• CorelDRAW: 80% mastery
• Adobe Photoshop: 60% proficiency
• Deliverable formats: .CDR, .DXF, .SVG, .EPS, .PSD, .PDF, .PNG, .JPG

Experience:
• Ajmera Fashion — Graphics Designer (Currently Working)
• Vihaan Art Studio (Vesu, Surat) — Graphics Designer (Leader of the team) (2 Years 6 Months · Completed)

Education & certification:
• 3-Month Graphic Design & CorelDRAW Specialist Certificate (2023 · Passed)
• SSC (10th Board, GSHSEB) (2022 · 46.50 PR)

Services:
• Custom Logo Design & Brand Identity (Logos, Monograms, Visiting Cards, Stationery)
• CNC & Laser Cutting Vector Design (.CDR / .DXF / .SVG for MDF, Acrylic, Metal Jali & Mandalas)
• Vector Artwork & 2D/3D Studio Graphics
• Social Media Creatives, Festival Posts, Promotional Banners & Posters
• Print-Ready CMYK Packaging, Labels, Brochures, Flyers & Flex Layouts

Featured projects:
• Luxury Laser-Cut Jali & Mandala Art
• NEONVERSE — Brand & Vector Monogram
• Aura — Print-Ready Pouch Packaging
• Berry Boost — Social & Poster Campaign

Turnaround: 24–48 hours for social creatives, banners and vector/laser files; 3–5 business days for complete logo & branding kits.
Pricing: Depends on project scope and design complexity — share your requirements on WhatsApp (+91 70164 03539 · https://wa.me/917016403539) for an exact quote.

Contact:
• Phone / WhatsApp: +91 70164 03539 (https://wa.me/917016403539)
• Email: Parthahir3492@gmail.com
• Instagram: @parth_z74 (https://www.instagram.com/parth_z74/)
• Discord: Panther_742 (https://discord.com/users/1231856284018544721)
• guns.lol: https://guns.lol/parth742
• Resume PDF: assets/Parth_Ahir_Resume.pdf`,
  hi: `Panther (Parth Ahir) — full profile:

• Naam: Panther (Parth Ahir)
• Father: Mansukhbhai Kachhad
• Janm tithi: 17 March 2007 (umar 19 saal)
• Gender / Nationality: Male · Indian
• Blood group: B+
• Marital status: Unmarried (single)
• Languages: Gujarati, Hindi, English
• Hobbies: Gaming, Traveling, Music, Graphic Design
• Address: 10 Ashirwad Bungalows, Godadara, Surat – 395010, Gujarat, India
• Aliases / handles: Panther_742 · @parth_z74

Profession & skills:
• Graphic Designer & CorelDRAW Specialist
• CorelDRAW: 80% mastery
• Adobe Photoshop: 60% proficiency
• Deliverable formats: .CDR, .DXF, .SVG, .EPS, .PSD, .PDF, .PNG, .JPG

Experience:
• Ajmera Fashion — Graphics Designer (Currently Working)
• Vihaan Art Studio (Vesu, Surat) — Graphics Designer (Leader of the team) (2 Years 6 Months · Completed)

Education & certification:
• 3-Month Graphic Design & CorelDRAW Specialist Certificate (2023 · Passed)
• SSC (10th Board, GSHSEB) (2022 · 46.50 PR)

Services:
• Custom Logo Design & Brand Identity (Logos, Monograms, Visiting Cards, Stationery)
• CNC & Laser Cutting Vector Design (.CDR / .DXF / .SVG for MDF, Acrylic, Metal Jali & Mandalas)
• Vector Artwork & 2D/3D Studio Graphics
• Social Media Creatives, Festival Posts, Promotional Banners & Posters
• Print-Ready CMYK Packaging, Labels, Brochures, Flyers & Flex Layouts

Featured projects:
• Luxury Laser-Cut Jali & Mandala Art
• NEONVERSE — Brand & Vector Monogram
• Aura — Print-Ready Pouch Packaging
• Berry Boost — Social & Poster Campaign

Turnaround: Social creatives, banners aur vector/laser files 24–48 hours me; complete logo & branding kits 3–5 business days me.
Pricing: Project scope aur design complexity par depend karti hai — exact quote ke liye apni requirements WhatsApp (+91 70164 03539 · https://wa.me/917016403539) par bhejein.

Contact:
• Phone / WhatsApp: +91 70164 03539 (https://wa.me/917016403539)
• Email: Parthahir3492@gmail.com
• Instagram: @parth_z74 (https://www.instagram.com/parth_z74/)
• Discord: Panther_742 (https://discord.com/users/1231856284018544721)
• guns.lol: https://guns.lol/parth742
• Resume PDF: assets/Parth_Ahir_Resume.pdf`,
};

const TOPICS: Topic[] = [
  {
    id: 'full',
    pattern:
      /\b(?:everything|full details?|full profile|all details?|complete (?:details?|info|profile|bio)|entire profile|whole profile)\b|sab\s*kuch|pura\s*(?:profile|details?|bio|intro)|poori\s*jankari|puri\s*jankari|saari\s*jankari|sari\s*jankari/i,
    answer: JR_PANTHER_FULL_PROFILE,
  },
  {
    id: 'father',
    pattern: /\bfather(?:'s)?\b|\bpapa\b|\bpita\b|\bpitaji\b/i,
    answer: {
      en: "Panther's father's name is Mansukhbhai Kachhad.",
      hi: 'Panther ke father ka naam Mansukhbhai Kachhad hai.',
    },
  },
  {
    id: 'name',
    pattern: /\bfull name\b|\bnaam\b|\bnam\b|\bwhat(?:'s| is) (?:his|parth(?:'s)?) name\b|\bhis name\b/i,
    answer: {
      en: 'He goes by Panther — his name is Parth Ahir.',
      hi: 'Unhe Panther kehte hain — unka naam Parth Ahir hai.',
    },
  },
  {
    id: 'aliases',
    pattern: /\b(?:aliases?|handles?|username|nickname|panther_742|parth_z74)\b/i,
    answer: {
      en: "Parth's aliases / handles are Panther_742 and @parth_z74.",
      hi: 'Parth ke aliases / handles Panther_742 aur @parth_z74 hain.',
    },
  },
  {
    id: 'dob',
    pattern: /\b(?:dob|date of birth|birth\s?date|birth\s?day|born)\b|\bjanm(?:din)?\b/i,
    answer: {
      en: 'Parth was born on 17 March 2007.',
      hi: 'Parth ka janm 17 March 2007 ko hua tha.',
    },
  },
  {
    id: 'age',
    pattern: /\b(?:age|how old)\b|\bumar\b|\bumr\b|kitne\s*saal\s*(?:ka|ki|hai)\b(?!.*experience)|kitne\s*baras/i,
    answer: {
      en: 'Parth is 19 years old.',
      hi: 'Parth ki umar 19 saal hai.',
    },
  },
  {
    id: 'blood',
    pattern: /\bblood(?:\s*group)?\b/i,
    answer: {
      en: 'Parth has B+ blood group.',
      hi: 'Parth ka blood group B+ hai.',
    },
  },
  {
    id: 'marital',
    pattern: /\b(?:married|unmarried|marital(?:\s*status)?|single|shaadi|shadi|biwi|wife)\b/i,
    answer: {
      en: 'Parth is unmarried (single).',
      hi: 'Parth unmarried (single) hai.',
    },
  },
  {
    id: 'gender',
    pattern: /\b(?:gender|nationality|male|female|boy|ladka)\b/i,
    answer: {
      en: 'Parth is male and of Indian nationality.',
      hi: 'Parth male hain aur Indian nationality ke hain.',
    },
  },
  {
    id: 'languages',
    pattern: /\b(?:languages?|bhasha)\b|\bwhich languages?\b/i,
    answer: {
      en: 'Parth knows Gujarati, Hindi, and English.',
      hi: 'Parth Gujarati, Hindi aur English jaante hain.',
    },
  },
  {
    id: 'hobbies',
    pattern: /\b(?:hobbies|hobby|interests?|pass?times?|free time)\b|\bshauk\b|\bpasand\b/i,
    answer: {
      en: 'Parth enjoys gaming, traveling, music, and graphic design.',
      hi: 'Parth ki hobbies gaming, traveling, music aur graphic design hain.',
    },
  },
  {
    id: 'address',
    pattern: /\b(?:permanent address|full address|address|residence)\b|\bpata\b/i,
    answer: {
      en: 'Parth\'s permanent address is 10 Ashirwad Bungalows, Godadara, Surat – 395010, Gujarat, India.',
      hi: 'Parth ka permanent address hai: 10 Ashirwad Bungalows, Godadara, Surat – 395010, Gujarat, India.',
    },
  },
  {
    id: 'city',
    pattern: /\b(?:where (?:does )?(?:he|parth) (?:live|lives|stay|stays|reside)|which city|city|live in|lives in|from where|where is (?:he|parth) from|he is from|parth is from)\b|\b(?:kaha|kahan)\s*(?:rehta|rehti|rahta|rahti|rahata)|ghar\s*kaha|kaha\s*se\s*hai/i,
    answer: {
      en: 'Parth lives in Surat, Gujarat, India.',
      hi: 'Parth Surat, Gujarat (India) me rehta hai.',
    },
  },
  {
    id: 'skills',
    pattern: /\b(?:skills?|speciali[sz]ations?|expertise|strengths?|good at|known for)\b|\bskills?\s*kya|\bkya\s*aata/i,
    answer: {
      en: 'Parth specializes in CorelDRAW vector artwork (80%), Photoshop design (60%), logo design & brand identity, CNC & laser-cutting vector design, social media creatives, and print-ready CMYK layouts.',
      hi: 'Parth ki skills: CorelDRAW vector artwork (80%), Photoshop design (60%), logo design & brand identity, CNC & laser-cutting vector design, social media creatives aur print-ready CMYK layouts.',
    },
  },
  {
    id: 'profession',
    pattern: /\b(?:profession|occupation|designation|what does (?:he|parth) do|what is he|works? as)\b|\bkya\s*kaam|\bkaam\s*kya/i,
    answer: {
      en: 'Parth is a Graphic Designer & CorelDRAW Specialist.',
      hi: 'Parth ek Graphic Designer aur CorelDRAW Specialist hain.',
    },
  },
  {
    id: 'coreldraw',
    pattern: /\bcorel\s*draw\b|\bcdr\b/i,
    answer: {
      en: 'Parth has 80% mastery in CorelDRAW — precision vector artwork, branding, print-ready CMYK layouts, and CNC & laser-cutting designs.',
      hi: 'Parth ki CorelDRAW me 80% mastery hai — precision vector artwork, branding, print-ready CMYK layouts aur CNC & laser-cutting designs ke liye.',
    },
  },
  {
    id: 'photoshop',
    pattern: /\bphoto\s*shop\b|\bps\b/i,
    answer: {
      en: 'Parth has 60% proficiency in Adobe Photoshop — photo retouching, social media creatives, banners, and posters.',
      hi: 'Parth ko Adobe Photoshop me 60% proficiency hai — photo retouching, social media creatives, banners aur posters ke liye.',
    },
  },
  {
    id: 'software',
    pattern: /\b(?:software|tools?|applications?|apps?|programs?)\b|\bkaunsa\s*software|\bkonsa\s*software|\bwhich\s*software/i,
    answer: {
      en: 'Parth works with CorelDRAW (80% mastery) and Adobe Photoshop (60% proficiency).',
      hi: 'Parth CorelDRAW (80% mastery) aur Adobe Photoshop (60% proficiency) use karte hain.',
    },
  },
  {
    id: 'formats',
    pattern: /\b(?:file\s*formats?|formats?|deliverables?|extensions?|output\s*formats?)\b/i,
    answer: {
      en: 'Parth delivers files in .CDR, .DXF, .SVG, .EPS, .PSD, .PDF, .PNG, and .JPG formats.',
      hi: 'Parth .CDR, .DXF, .SVG, .EPS, .PSD, .PDF, .PNG aur .JPG formats me deliverables dete hain.',
    },
  },
  {
    id: 'experience',
    pattern: /\b(?:experience|work\s*history|employment|companies|company|studio|vihan|ramdev|worked|job)\b|\bwhere\s+(?:does\s+)?(?:he|parth)\s+work|\bwork\s+as\b|\b(?:kaha|kahan)\s*kaam|\bkitna\s*experience|\bexperience\s*kitna/i,
    answer: {
      en: 'Parth currently works at Ajmera Fashion as Graphics Designer. Earlier he worked at Vihaan Art Studio (Vesu, Surat) as Graphics Designer (Leader of the team) for 2 Years 6 Months.',
      hi: 'Parth abhi Ajmera Fashion me Graphics Designer ke roop me kaam kar rahe hain. Isse pehle unhone Vihaan Art Studio (Vesu, Surat) me Graphics Designer (Leader of the team) ke roop me 2 saal 6 mahine kaam kiya tha.',
    },
  },
  {
    id: 'education',
    pattern: /\b(?:education|school(?:ing)?|ssc|10th|tenth|board|gshseb|study|studied)\b|\bpadhai\b|\bpadha\b/i,
    answer: {
      en: 'Parth completed SSC (10th Board, GSHSEB) in 2022 with 46.50 PR.',
      hi: 'Parth ne SSC (10th Board, GSHSEB) 2022 me 46.50 PR ke saath complete kiya hai.',
    },
  },
  {
    id: 'certification',
    pattern: /\b(?:certification|certificate|course|diploma|degree|graduation)\b/i,
    answer: {
      en: 'Parth completed a 3-Month Graphic Design & CorelDRAW Specialist Certificate in 2023 (Passed).',
      hi: 'Parth ne 2023 me 3-Month Graphic Design & CorelDRAW Specialist Certificate pass kiya hai.',
    },
  },
  {
    id: 'services',
    pattern: /\b(?:services?|offer|offers|provide|provides)\b|\bkya\s*services|\bkonsi\s*services|\bkaunsi\s*services/i,
    answer: {
      en: 'Panther offers:\n• Custom Logo Design & Brand Identity (Logos, Monograms, Visiting Cards, Stationery)\n• CNC & Laser Cutting Vector Design (Closed-path .CDR / .DXF / .SVG for MDF, Acrylic, Metal Jali & Mandalas)\n• Vector Artwork & 2D/3D Studio Graphics\n• Social Media Creatives, Festival Posts, Promotional Banners & Posters\n• Print-Ready CMYK Packaging, Labels, Brochures, Flyers & Flex Layouts',
      hi: 'Panther ye services offer karte hain:\n• Custom Logo Design & Brand Identity (Logos, Monograms, Visiting Cards, Stationery)\n• CNC & Laser Cutting Vector Design (Closed-path .CDR / .DXF / .SVG for MDF, Acrylic, Metal Jali & Mandalas)\n• Vector Artwork & 2D/3D Studio Graphics\n• Social Media Creatives, Festival Posts, Promotional Banners & Posters\n• Print-Ready CMYK Packaging, Labels, Brochures, Flyers & Flex Layouts',
    },
  },
  {
    id: 'projects',
    pattern: /\b(?:projects?|portfolio|featured|neonverse|aura|berry\s*boost|jali|mandala|showcase)\b/i,
    answer: {
      en: 'Featured projects:\n• Luxury Laser-Cut Jali & Mandala Art — Multi-layer CorelDRAW CNC/laser vector art\n• NEONVERSE — Brand & Vector Monogram — Geometric logo & garment hangtag identity\n• Aura — Print-Ready Pouch Packaging — Stand-up pouch CMYK & gold-foil packaging layout\n• Berry Boost — Social & Poster Campaign — Product poster & Instagram campaign creatives',
      hi: 'Featured projects:\n• Luxury Laser-Cut Jali & Mandala Art — Multi-layer CorelDRAW CNC/laser vector art\n• NEONVERSE — Brand & Vector Monogram — Geometric logo & garment hangtag identity\n• Aura — Print-Ready Pouch Packaging — Stand-up pouch CMYK & gold-foil packaging layout\n• Berry Boost — Social & Poster Campaign — Product poster & Instagram campaign creatives',
    },
  },
  {
    id: 'turnaround',
    pattern: /\b(?:turnaround|delivery\s*time|how\s*long|time\s*taken|duration)\b|\bkitna\s*time|\bkitne\s*din|\bkitne\s*samay|\btime\s*lagta/i,
    answer: {
      en: 'Turnaround time: 24–48 hours for social creatives, banners, and vector/laser files; 3–5 business days for complete logo & branding kits.',
      hi: 'Turnaround time: Social creatives, banners aur vector/laser files 24–48 hours me; complete logo & branding kits 3–5 business days me ready hote hain.',
    },
  },
  {
    id: 'pricing',
    pattern: /\b(?:price|pricing|cost|charges?|rates?|quote|quotation|budget|fees?)\b|\bkitna\s*(?:paisa|lagega|paise)|\bkitne\s*ka/i,
    answer: {
      en: 'Pricing depends on project scope and design complexity. Share your requirements on WhatsApp (+91 70164 03539 · https://wa.me/917016403539) for an exact quote.',
      hi: 'Pricing project scope aur design complexity par depend karti hai. Exact quote ke liye apni requirements WhatsApp (+91 70164 03539 · https://wa.me/917016403539) par bhejein.',
    },
  },
  {
    id: 'who',
    pattern: /\bwho\s+is\s+(?:parth|he|panther)\b|\babout\s+parth\b|\bintro(?:duction)?\b|\bintroduce\b|\bparth\s+kaun\b|\bkaun\s+hai\b|\bparth\s+ke\s+bare\b|\bparth\s+ke\s+baare\b|\bkon\s+hai\b|\b(?:who|what)\s+is\s+(?:parth|panther|he)\b/i,
    answer: {
      en: 'Panther (Parth Ahir) is a Graphic Designer and CorelDRAW Specialist from Surat, Gujarat.',
      hi: 'Panther (Parth Ahir) Surat, Gujarat ke ek Graphic Designer aur CorelDRAW Specialist hain.',
    },
  },
  {
    id: 'greeting',
    pattern: /^(?:hi+|hey+|hello+|namaste|namaskar|hola|yo|sup|good\s+(?:morning|afternoon|evening|day)|kem\s+cho|salaam)[\s!.,?]*$/i,
    answer: {
      en: "Hey! I'm Jr.Panther. How can I help you today?",
      hi: 'Hey! Main Jr.Panther hoon. Aaj kaise help kar sakta hoon?',
    },
  },
  {
    id: 'thanks',
    pattern: /\b(?:thanks?|thank\s*you|thx|ty|shukriya|dhanyavad)\b|^thank u$/i,
    answer: {
      en: "You're welcome! Anything else I can help you with?",
      hi: 'Koi baat nahi! Kuch aur chahiye to batao.',
    },
  },
  {
    id: 'bye',
    pattern: /\b(?:bye+|goodbye|see\s*you|see\s*ya|good\s*night|take\s*care|alvida|phir\s*milte)\b/i,
    answer: {
      en: 'Goodbye! Feel free to come back anytime.',
      hi: 'Bye! Jab bhi zaroorat ho, wapas aa jaana.',
    },
  },
  {
    id: 'howareyou',
    pattern: /\b(?:how\s+are\s+you|how\s+r\s+u|how'?s\s+it\s+going|what'?s\s+up|kaise\s+ho|kaisi\s+ho|kya\s+haal)\b/i,
    answer: {
      en: "I'm doing great, thanks for asking! How can I help you with Panther's work today?",
      hi: 'Main bilkul badhiya hoon, poochhne ke liye thanks! Panther ke work me aaj kaise help karun?',
    },
  },
  {
    id: 'capability',
    pattern: /\b(?:what\s+can\s+you\s+do|who\s+are\s+you|what\s+are\s+you|help\s+me|tum\s+kya\s+kar\s+sakte|kya\s+kar\s+sakte)\b/i,
    answer: {
      en: "I'm Jr.Panther, Panther's AI assistant. I can tell you about his graphic design services, CorelDRAW and Photoshop skills, work experience, education, projects, pricing, turnaround time and contact details — or just chat with you.",
      hi: 'Main Jr.Panther, Panther ka AI assistant hoon. Main unki graphic design services, CorelDRAW aur Photoshop skills, work experience, education, projects, pricing, turnaround time aur contact details bata sakta hoon — ya normal chat bhi kar sakta hoon.',
    },
  },
  {
    id: 'contact_all',
    pattern: /\b(?:contact(?:\s*(?:details?|info(?:rmation)?))?|reach\s*out|get\s*in\s*touch|how\s*to\s*contact)\b(?!\s*(?:number|no\b|phone|whats\s?app|e-?mail|mail))|\bsampark\b/i,
    answer: {
      en: 'Contact Panther:\n• Phone / WhatsApp: +91 70164 03539 (https://wa.me/917016403539)\n• Email: Parthahir3492@gmail.com\n• Instagram: @parth_z74 (https://www.instagram.com/parth_z74/)\n• Discord: Panther_742 (https://discord.com/users/1231856284018544721)\n• guns.lol: https://guns.lol/parth742\n• Resume PDF: assets/Parth_Ahir_Resume.pdf',
      hi: 'Panther se contact karein:\n• Phone / WhatsApp: +91 70164 03539 (https://wa.me/917016403539)\n• Email: Parthahir3492@gmail.com\n• Instagram: @parth_z74 (https://www.instagram.com/parth_z74/)\n• Discord: Panther_742 (https://discord.com/users/1231856284018544721)\n• guns.lol: https://guns.lol/parth742\n• Resume PDF: assets/Parth_Ahir_Resume.pdf',
    },
  },
  {
    id: 'phone',
    pattern: /\b(?:phone|mobile|whats\s?app|telephone|call|number)\b|\bcontact\s*number\b/i,
    answer: {
      en: 'Phone / WhatsApp: +91 70164 03539 (https://wa.me/917016403539)',
      hi: 'Phone / WhatsApp: +91 70164 03539 (https://wa.me/917016403539)',
    },
  },
  {
    id: 'email',
    pattern: /\b(?:e-?mail|gmail|mail\s*id)\b|\bmail\b/i,
    answer: {
      en: 'Email: Parthahir3492@gmail.com',
      hi: 'Email: Parthahir3492@gmail.com',
    },
  },
  {
    id: 'instagram',
    pattern: /\b(?:instagram|insta|ig)\b/i,
    answer: {
      en: 'Instagram: @parth_z74 (https://www.instagram.com/parth_z74/)',
      hi: 'Instagram: @parth_z74 (https://www.instagram.com/parth_z74/)',
    },
  },
  {
    id: 'discord',
    pattern: /\bdiscord\b/i,
    answer: {
      en: 'Discord: Panther_742 (https://discord.com/users/1231856284018544721)',
      hi: 'Discord: Panther_742 (https://discord.com/users/1231856284018544721)',
    },
  },
  {
    id: 'guns',
    pattern: /\bguns(?:\.lol)?\b/i,
    answer: {
      en: 'guns.lol profile: https://guns.lol/parth742',
      hi: 'guns.lol profile: https://guns.lol/parth742',
    },
  },
  {
    id: 'resume',
    pattern: /\b(?:resume|cv|bio\s*data)\b/i,
    answer: {
      en: 'Resume PDF: assets/Parth_Ahir_Resume.pdf',
      hi: 'Resume PDF: assets/Parth_Ahir_Resume.pdf',
    },
  },
];




const HINGLISH_TOKENS = new Set<string>([
  'kya', 'kyaa', 'hai', 'hain', 'ka', 'ki', 'ke', 'ko', 'se', 'mein', 'mai',
  'kaha', 'kahan', 'konsa', 'kaunsa', 'konsi', 'kaunsi', 'kaisa', 'kaisi',
  'kitna', 'kitne', 'kitni', 'batao', 'bata', 'bataiye', 'bataye', 'rehta',
  'rehti', 'rahta', 'rahti', 'karta', 'karti', 'karte', 'kaam', 'saal', 'umar',
  'umr', 'naam', 'janm', 'janamdin', 'pata', 'kuch', 'sab', 'sabkuch', 'kyu',
  'kyun', 'kaise', 'aur', 'pura', 'poori', 'puri', 'sari', 'saari', 'haan',
  'nahi', 'wala', 'wali', 'hoga', 'chahiye', 'milega', 'lagega', 'paisa',
  'shauk', 'padhai', 'padha', 'bhasha', 'ghar', 'din', 'samay', 'kaunsa',
  'kitne', 'bhai', 'hoon', 'hu', 'tha', 'thi',
]);

const HINGLISH_EXTRA_TOKENS = new Set<string>([
  // Unambiguous Hinglish words only — words that are also common English
  // ("is", "me", "to", "hi", "the", "do", "par", "us"...) are NOT included so
  // English sentences are never mistaken for Hinglish.
  'namaste', 'namaskar', 'khamma', 'ghad', 'chho', 'bhai', 'yaar', 'dost', 'aap', 'tum', 'tu', 'mera', 'meri',
  'apna', 'apni', 'apne', 'wala', 'wali', 'wale', 'hoga', 'hogi', 'hoge', 'chalega', 'banega', 'milega', 'lagega',
  'chahiye', 'chaiye', 'chaahiye', 'batao', 'bataiye', 'batado', 'samjhao', 'samjha', 'dikhao', 'sunao', 'poochhna',
  'poochna', 'poochho', 'pucho', 'pooch', 'bolo', 'bata', 'karo', 'karna', 'karte', 'karta', 'karti', 'krna', 'krta',
  'krte', 'krti', 'kro', 'raha', 'rahi', 'rahe', 'rha', 'rhi', 'rhe', 'tha', 'thi', 'hain', 'hoon', 'hu', 'hun', 'kya',
  'kyaa', 'kaun', 'kaunsa', 'konsa', 'kaunsi', 'konsi', 'kaunse', 'konse', 'kahan', 'kaha', 'kaise', 'kese', 'kaisa',
  'kaisi', 'kab', 'kitna', 'kitne', 'kitni', 'kyun', 'kyu', 'kyon', 'nahi', 'nhi', 'nai', 'haan', 'han', 'haa', 'ji',
  'accha', 'achha', 'acha', 'theek', 'thik', 'sahi', 'matlab', 'kuch', 'kuchh', 'sab', 'sabkuch', 'koi', 'mujhe',
  'muje', 'mujhko', 'hume', 'hum', 'tera', 'teri', 'tere', 'tumhara', 'tumhari', 'aapka', 'aapki', 'aapke', 'tumhe',
  'tujhe', 'aapko', 'apko', 'unka', 'unki', 'unke', 'uska', 'uski', 'uske', 'iska', 'iski', 'iske', 'inka', 'inki',
  'inke', 'ye', 'yeh', 'wo', 'woh', 'ek', 'din', 'saal', 'umar', 'umr', 'naam', 'pata', 'ghar', 'kaam', 'paisa',
  'paise', 'samay', 'waqt', 'bhasha', 'padhai', 'shauk', 'rehta', 'rehti', 'rahta', 'rahti', 'jaanta', 'jaante',
  'aata', 'aati', 'sakte', 'sakta', 'sakti', 'seekh', 'sikh', 'sikha', 'seekhna', 'sikhna', 'banna', 'banau', 'banao',
  'banana', 'mile', 'milta', 'milte', 'bhej', 'bhejo', 'bhejte', 'dijiye', 'kijiye', 'kariye', 'chaliye', 'chal',
  'aao', 'jao', 'dekho', 'dekh', 'suno', 'sun', 'zara', 'jara', 'thoda', 'abhi', 'aaj', 'phir', 'fir', 'baad',
  'pehle', 'pahle', 'upar', 'neeche', 'andar', 'bahar', 'liye', 'bare', 'baare', 'baat', 'cheez', 'cheezein',
  'silsile', 'tarah', 'wajah', 'kyunki', 'lekin', 'aur', 'ya', 'toh', 'bhi', 'mein', 'mai', 'karo', 'padho', 'padha',
  'likho', 'likha', 'bolo', 'poochho', 'samjho', 'sikhao', 'dikhao', 'bataoge', 'batayiye', 'laga', 'lagi', 'lage',
  'chala', 'chali', 'nikla', 'nikli', 'gaya', 'gayi', 'gaye', 'diya', 'diya', 'liya', 'liye', 'dena', 'lena', 'rehna',
  'karna', 'karte', 'karta', 'karti', 'hote', 'hoti', 'hota', 'hain', 'hoon', 'hai', 'nahi', 'mat', 'bina', 'sath',
  'saath', 'wakt', 'vaqt', 'zyada', 'jyada', 'kam', 'bahut', 'bohot', 'thode', 'thodi', 'kafi', 'kaafi', 'bilkul',
  'sach', 'jhooth', 'sahi', 'galat', 'naya', 'nayi', 'naye', 'purana', 'purani', 'acche', 'achhe', 'badhiya', 'mast',
  'zabardast', 'jhakaas', 'shandar', 'lajawaab', 'waah', 'arre', 'arey', 'oye',
]);

export function detectJrPantherLanguage(text: string): JrPantherLanguage {
  if (/[\u0900-\u097F]/.test(text)) return 'hi';
  const tokens = text
    .toLowerCase()
    .replace(/[^a-z0-9\s]/g, ' ')
    .split(/\s+/)
    .filter(Boolean);
  let hits = 0;
  for (const token of tokens) {
    if (HINGLISH_TOKENS.has(token) || HINGLISH_EXTRA_TOKENS.has(token)) hits += 1;
  }
  return hits > 0 ? 'hi' : 'en';
}

const TOPIC_BY_ID = new Map<string, Topic>(TOPICS.map((t) => [t.id, t]));

function findTopics(text: string): Topic[] {
  return TOPICS.filter((topic) => topic.pattern.test(text));
}

function dedupeTopics(matched: Topic[]): Topic[] {
  const ids = new Set(matched.map((t) => t.id));
  return matched.filter((topic) => {
    if (topic.id === 'full' || topic.id === 'who' || topic.id === 'greeting') return true;
    if (ids.has('full')) return false;
    if (
      (topic.id === 'phone' ||
        topic.id === 'email' ||
        topic.id === 'instagram' ||
        topic.id === 'discord' ||
        topic.id === 'guns' ||
        topic.id === 'resume') &&
      ids.has('contact_all')
    ) {
      return false;
    }
    if ((topic.id === 'coreldraw' || topic.id === 'photoshop') && ids.has('software')) {
      return false;
    }
    if (topic.id === 'name' && ids.has('father')) {
      return false;
    }
    return true;
  });
}

/**
 * Splits a reply into display tokens (words with their trailing whitespace) for
 * smooth, word-by-word ChatGPT-style streaming.
 */
export function tokenizeForStreaming(text: string): string[] {
  return text.match(/\s+|\S+\s*/g) ?? (text ? [text] : []);
}


/** Rotating cursor so repeated questions get naturally varied wording. */
let variantCursor = 0;

function nextVariantIndex(bucket: number): number {
  variantCursor = (variantCursor + 1) % Math.max(1, bucket);
  return variantCursor;
}

/* ------------------------------------------------------------------ */
/* Topic answer rendering (single source of truth for profile replies)  */
/* ------------------------------------------------------------------ */

function renderTopicAnswer(topic: Topic, lang: JrPantherLanguage, seq: number): string {
  const pool = JR_PANTHER_CHAT_REPLIES[topic.id];
  if (pool && pool.length > 0) {
    return pickVariant(pool, seq)[lang];
  }
  if (topic.id === 'who') {
    const variants: TopicAnswer[] = [
      topic.answer,
      {
        en: "That's Panther — Parth Ahir, a graphic designer and CorelDRAW specialist from Surat, Gujarat.",
        hi: 'Ye Panther hain — Parth Ahir, Surat (Gujarat) ke ek graphic designer aur CorelDRAW specialist.',
      },
    ];
    return pickVariant(variants, seq)[lang];
  }
  if (topic.id === 'services' || topic.id === 'projects') {
    const prefix =
      lang === 'hi'
        ? ['Ye rahi details:', 'Bilkul, ye hain:', 'Sure — ye list dekh lo:'][seq % 3]
        : ['Here are the details:', 'Sure — here you go:', "Absolutely, here's the list:"][seq % 3];
    return `${prefix}\n${topic.answer[lang]}`;
  }
  if (topic.id === 'skills' || topic.id === 'software' || topic.id === 'experience' || topic.id === 'education' || topic.id === 'certification') {
    const prefix =
      lang === 'hi'
        ? ['Bilkul:', 'Haan, ye rahi info:', 'Sure:'][seq % 3]
        : ['Sure!', 'Absolutely:', 'Got it — here you go:'][seq % 3];
    return `${prefix} ${topic.answer[lang]}`;
  }
  return topic.answer[lang];
}

/* ------------------------------------------------------------------ */
/* Main entry: buildJrPantherAnswer (context-aware, upgraded brain)      */
/* ------------------------------------------------------------------ */

export interface JrPantherAnswerContext {
  /** Previous turns of this chat, oldest first. */
  history?: JrPantherTurn[];
  /** Current time (injectable for tests). */
  now?: Date;
}

function profileTopicsFromPrepared(pm: PreparedMessage): string[] {
  const set = new Set<string>(pm.tokens);
  const hits: string[] = [];
  for (const meta of ENGINE_TOPIC_META) {
    if (!['full', 'father', 'name', 'aliases', 'dob', 'age', 'blood', 'marital', 'gender', 'languages', 'hobbies', 'address', 'city', 'skills', 'profession', 'coreldraw', 'photoshop', 'software', 'formats', 'experience', 'education', 'certification', 'services', 'projects', 'turnaround', 'pricing', 'who', 'contact_all', 'phone', 'email', 'instagram', 'discord', 'guns', 'resume'].includes(meta.id)) {
      continue;
    }
    const hit = meta.tokens.some((t) => set.has(t) || set.has(t.replace(/s$/, '')));
    if (hit) hits.push(meta.id);
  }
  return hits;
}

function buildReply(
  userMessage: string,
  history: BrainTurn[],
  seq: number,
  recentAssistantReplies: string[]
): { reply: string; topicId: string } {
  const rawText = userMessage.trim();
  if (!rawText) return { reply: JR_PANTHER_FALLBACK.en, topicId: 'fallback' };

  const lang = detectJrPantherLanguage(rawText);
  const brainCtx: BrainContext = { history };

  let pm = prepareUserMessage(rawText, brainCtx, lang);
  const normalizedText = pm.normalized.corrected;

  /* ---------- 1) "tell me more" / "aur samjhao" follow-ups ---------- */
  const previousAssistant = [...history].reverse().find((h) => h.role === 'assistant' && h.content.trim());
  const previousIntents = inferPreviousIntents(previousAssistant?.content ?? '');
  if ((pm.wantsMore || isExplicitMoreRequest(normalizedText)) && history.length > 0) {
    const more = buildMoreAnswer(brainCtx, previousIntents, pm, lang);
    if (more) {
      // If the previous turn was a Panther profile topic and the user wants more,
      // return the full profile for a richer answer.
      if (more.topicId === 'more-generic' && previousIntents.topicIds.length > 0) {
        const topicId = previousIntents.topicIds.find((id) => id !== 'full' && id !== 'who');
        if (topicId) {
          const t = TOPIC_BY_ID.get(topicId);
          if (t) {
            return { reply: renderTopicAnswer(t, lang, seq), topicId };
          }
        }
        return { reply: JR_PANTHER_FULL_PROFILE[lang], topicId: 'full' };
      }
      if (more.topicId.startsWith('more-')) {
        const moreIdx = recentAssistantReplies.findIndex((r) => r.includes(more.answer.slice(0, 40)));
        if (moreIdx >= 0) {
          // same "more" answer was just given — give the full profile if it was a profile topic
          if (previousIntents.topicIds.length > 0) {
            return { reply: JR_PANTHER_FULL_PROFILE[lang], topicId: 'full' };
          }
          return { reply: more.answer, topicId: more.topicId };
        }
        return { reply: more.answer, topicId: more.topicId };
      }
      return { reply: more.answer, topicId: more.topicId };
    }
    const generic =
      lang === 'hi'
        ? 'Bilkul — kis point par aur detail chahiye: koi step, koi example ya koi tool? Main usi par aur bata dunga.'
        : 'Sure — which part should I expand: a step, an example, or a tool? I will go deeper on that.';
    return { reply: generic, topicId: 'more-generic' };
  }

  /* ---------- 2) order references ("the second one", "dusra wala") ---------- */
  if (pm.contextBrief?.orderIndex !== undefined && pm.contextBrief.previousAnswer) {
    const items = extractListItems(pm.contextBrief.previousAnswer);
    if (items.length > 0) {
      const ord = pm.contextBrief.orderIndex;
      const index = ord === -1 ? items.length - 1 : ord - 1;
      const picked = items[Math.max(0, Math.min(items.length - 1, index))];
      const lead =
        lang === 'hi'
          ? `Jo aapne poochha:`
          : `You mean this one:`;
      return { reply: `${lead} ${picked}`, topicId: 'order-ref' };
    }
  }

  /* ---------- 3) follow-up with inherited subject ---------- */
  const ctxBrief: PrepContextBrief | null = pm.contextBrief ?? null;
  if (ctxBrief?.ask === 'price' || ctxBrief?.ask === 'turnaround') {
    if (ctxBrief.topicId === 'projects' || ctxBrief.topicId === 'services' || ctxBrief.designType) {
      const wantsPriceToo = /\b(?:price|pricing|cost|charge|rate|quote|kitne paise|paisa|paise|kitna lagega)\b/.test(normalizedText);
      const wantsTimeToo = /\b(?:time|turnaround|delivery|din|days|duration|kitna time|kitne din)\b/.test(normalizedText);
      const parts: string[] = [];
      if (ctxBrief.ask === 'price' || wantsPriceToo) parts.push(renderTopicAnswer(TOPIC_BY_ID.get('pricing')!, lang, seq));
      if (ctxBrief.ask === 'turnaround' || (wantsTimeToo && !/^(?:-?\d)/.test(normalizedText))) {
        parts.push(renderTopicAnswer(TOPIC_BY_ID.get('turnaround')!, lang, seq));
      }
      if (parts.length > 0) {
        return { reply: parts.join('\n\n'), topicId: ctxBrief.ask === 'price' ? 'pricing' : 'turnaround' };
      }
    }
  }
  if (ctxBrief?.topicIds && ctxBrief.topicIds.length > 0 && pm.content.length === 0) {
    const t = TOPIC_BY_ID.get(ctxBrief.topicIds[0]);
    if (t) return { reply: renderTopicAnswer(t, lang, seq), topicId: t.id };
  }
  if (ctxBrief?.playbookIds && ctxBrief.playbookIds.length > 0 && pm.content.length === 0) {
    // Re-answer the previous playbook in a fresh phrasing.
    const pbId = ctxBrief.playbookIds[0];
    const prev = previousIntents.playbookIds.includes(pbId) ? pbId : prevIdSafe(ctxBrief.playbookIds);
    if (prev) {
      const re = repeatPlaybookAnswer(prev, lang, seq);
      if (re) return { reply: re, topicId: prev };
    }
  }

  /* ---------- 3b) contextual facet follow-ups ("aur uske fayde?", "is it safe?") ---------- */
  const contextual = buildContextualFollowUp(pm, brainCtx, lang);
  if (contextual) return { reply: contextual.answer, topicId: contextual.topicId };

  /* ---------- 3c) "aur tips?" after a design/learning answer → concrete extra tips ---------- */
  if (pm.usedFollowUp && /^(?:aur|and|also|more|any)?\s*(?:tips?|advice|suggestions?)\b/.test(normalizedText) && previousAssistant) {
    const prevText = previousAssistant.content.toLowerCase();
    const tipBlocks: Array<{ test: RegExp; answer: TopicAnswer }> = [
      {
        test: /logo|brand|wordmark/,
        answer: {
          en: 'A few logo tips: keep one concept (do not mix 3 ideas), make it work in one colour and in pure black/white, use max 2 fonts, give clear space around the mark, and test it at 16 px, on a signboard and as a stamp. Save a vector master (.CDR/.SVG) plus PNG/SVG exports.',
          hi: 'Kuch logo tips: ek hi concept rakho (3 ideas mix na karo), ek colour aur pure black/white me kaam kare, max 2 fonts use karo, mark ke aas-paas clear space do, aur 16 px, signboard aur stamp par test karo. Ek vector master (.CDR/.SVG) aur PNG/SVG exports save karo.',
        },
      },
      {
        test: /colour|color|palette|hue/,
        answer: {
          en: 'Quick colour tips: limit the palette to 2 main colours + 1 accent + neutrals, test contrast for readable text, and check the design in greyscale. For print convert to CMYK and ask for a small proof before the full run.',
          hi: 'Quick colour tips: palette ko 2 main colours + 1 accent + neutrals tak rakho, readable text ke liye contrast test karo, aur design greyscale me check karo. Print ke liye CMYK me convert karo aur full run se pehle chhota proof maango.',
        },
      },
      {
        test: /portfolio/,
        answer: {
          en: 'Portfolio tips: show 6–10 strong pieces (not everything), add one line of context per project (problem → idea → result), use clean mockups on a neutral background, and put your contact/WhatsApp link clearly at the top.',
          hi: 'Portfolio tips: 6–10 strong pieces dikhao (sab kuch nahi), har project ke saath ek line context likho (problem → idea → result), neutral background par clean mockups use karo, aur contact/WhatsApp link upar clearly rakho.',
        },
      },
      {
        test: /coding|program|code|python|javascript/,
        answer: {
          en: 'Coding tips: build a tiny project every week, type the code yourself instead of copy-pasting, learn to read error messages, use git from day one, and keep a notes file of new concepts with one example each.',
          hi: 'Coding tips: har hafte ek chhota project banao, copy-paste ke bajaye khud code type karo, error messages padhna seekho, pehle din se git use karo, aur naye concepts ke saath ek example ki notes file rakho.',
        },
      },
      {
        test: /study|learn|plan|routine|time/,
        answer: {
          en: 'Study tips: 25–45 minute focused blocks with a 5-minute break, phone in another room, one topic per session, and end each session by writing 3 lines of what you learned. Review those notes the next morning.',
          hi: 'Study tips: 25–45 minute ke focused blocks aur 5-minute break, phone dusre kamre me, ek session me ek topic, aur session ke end me 3 line likho jo seekha. Agli subah wahi notes review karo.',
        },
      },
    ];
    const block = tipBlocks.find((b) => b.test.test(prevText));
    if (block) return { reply: lang === 'hi' ? block.answer.hi : block.answer.en, topicId: 'more-tips' };
  }

  /* ---------- 3d) honest capability limits (translate / generate files / poems) ---------- */
  for (const limit of LIMIT_REPLIES) {
    if (limit.test.test(normalizedText)) {
      return { reply: lang === 'hi' ? limit.answer.hi : limit.answer.en, topicId: 'limit' };
    }
  }

  /* ---------- 4) website/site questions (the portfolio itself) ---------- */
  const site = answerWebsiteQuestion(normalizedText, lang, seq);
  if (site) return site;

  /* ---------- 4a) design/service enquiries ("mera logo banana hai", "i need a logo") ---------- */
  const designEnquiry = /\b(?:i\s+(?:need|want|wanna)|we\s+(?:need|want)|mujhe|muje|hume|hamein|mera|meri|hamara|hamari|ek|need|want)\b[\s\S]{0,40}\b(?:logo|poster|banner|packaging|pouch|label|visiting card|business card|flyer|brochure|tshirt|t-shirt|social media post|reel cover|invitation|design)\b[\s\S]{0,30}\b(?:banana|banwana|banwani|banane|banani|chahiye|chaiye|karna|karwana|karwani|hai|design|make|create|banado|banade)\b|\b(?:mujhe|muje|hume)\s+(?:ek\s+)?(?:logo|poster|banner|design)\s+(?:chahiye|banwana|banana)\b|\bi\s+(?:need|want)\s+(?:a\s+|an\s+)?(?:logo|poster|banner|packaging|flyer|brochure|visiting card|business card|design)\b[\s\S]{0,20}\b(?:made|designed|created|done)?\b/;
  if (designEnquiry.test(normalizedText)) {
    return {
      reply:
        lang === 'hi'
          ? 'Bilkul! Is kaam ke liye aap seedha Panther se WhatsApp par baat kar sakte ho: +91 70164 03539 (https://wa.me/917016403539) — apna idea, size aur deadline bhej do. Pricing project scope aur design complexity par depend karti hai, aur turnaround social creatives/vector files ke liye 24–48 hours, complete logo & branding kits ke liye 3–5 business days hota hai.'
          : 'Sure! For this kind of work, the fastest way is to message Panther directly on WhatsApp: +91 70164 03539 (https://wa.me/917016403539) — share your idea, size and deadline. Pricing depends on project scope and design complexity; turnaround is 24–48 hours for social creatives/vector files and 3–5 business days for complete logo & branding kits.',
      topicId: 'enquiry',
    };
  }

  /* ---------- 4b) explicit pricing / turnaround questions before generic playbooks ---------- */
  const wantsPrice = /\b(?:price|pricing|cost|charges?|rates?|quote|quotation|budget|fees?|kitne (?:ka|paise|paisa|lagega)|kitna lagega|kimat|keemat|daam)\b/.test(normalizedText);
  const wantsTurnaround = /\b(?:turnaround|delivery time|kitne din|kitna time|how long|kitne samay|time lagega|takes how long)\b/.test(normalizedText);
  if ((wantsPrice || wantsTurnaround) && !/\b(?:time is it|what(?:'s| is) (?:the )?time|kitne baje|aaj ki date|what(?:'s| is) (?:the )?date)\b/.test(normalizedText)) {
    const profileHints = /\b(?:parth|panther|he|his|profile|portfolio|services?|projects?|logo|poster|design|banner|packaging|laser|jali|mandala|vector|social media|reel|card|flyer|brochure|tshirt|mockup)\b/.test(normalizedText);
    if (profileHints) {
      const parts: string[] = [];
      if (wantsPrice) parts.push(renderTopicAnswer(TOPIC_BY_ID.get('pricing')!, lang, seq));
      if (wantsTurnaround) parts.push(renderTopicAnswer(TOPIC_BY_ID.get('turnaround')!, lang, seq));
      if (parts.length > 0) {
        return { reply: parts.join('\n\n'), topicId: wantsPrice ? 'pricing' : 'turnaround' };
      }
    }
  }

  /* ---------- 5) general brain (math, clock, glossary, playbooks, chat) ---------- */
  const general = buildGeneralBrainAnswerWithTime(pm, brainCtx, seq);
  if (general) {
    // Bare greeting / thanks / bye: use the engine's own chat-reply pools so they
    // follow the established wording and rotate across variants.
    const chatPool = JR_PANTHER_CHAT_REPLIES[general.topicId];
    if (chatPool && (general.topicId === 'greeting' || general.topicId === 'thanks' || general.topicId === 'bye')) {
      return { reply: pickVariant(chatPool, seq)[lang], topicId: general.topicId };
    }
    return { reply: general.answer, topicId: general.topicId };
  }

  /* ---------- 6) Panther verified knowledge (regex + fuzzy concept matching) ---------- */
  const profile = answerProfile(normalizedText, pm, lang, seq);
  if (profile) return profile;

  /* ---------- 7) honest fallback ---------- */
  return { reply: fallbackAnswer(seq, lang, recentAssistantReplies), topicId: 'fallback' };
}

/**
 * Time-aware wrapper: buildGeneralBrainAnswer uses Date.now() inside
 * buildClockAnswer. For determinism when tests need it we leave it as is.
 */
function buildGeneralBrainAnswerWithTime(pm: PreparedMessage, ctx: BrainContext, seq: number) {
  return buildGeneralBrainAnswer(pm, ctx, seq);
}

function isExplicitMoreRequest(normalized: string): boolean {
  return /\b(?:tell me more|more details?|more info(?:rmation)?|explain more|explain further|explain in detail|elaborate|go deeper|aur batao|aur detail|aur samjhao|aur bataye|thoda aur batao|thoda aur detail|thoda aur samjhao|detail me batao|detail me samjhao|aage batao|aur sunao)\b/.test(normalized);
}

function prevIdSafe(ids: string[]): string | null {
  return ids.length > 0 ? ids[0] : null;
}

function repeatPlaybookAnswer(playbookId: string, lang: JrPantherLanguage, seq: number): string | null {
  // Imported lazily to avoid a circular import at module init.
  const pb = BRAIN_PLAYBOOKS.find((p) => p.id === playbookId);
  if (!pb) return null;
  return (lang === 'hi' ? pb.answer.hi : pb.answer.en);
}


/* ------------------------------------------------------------------ */
/* Website / portfolio-site questions (exact site data)                 */
/* ------------------------------------------------------------------ */

function answerWebsiteQuestion(
  text: string,
  lang: JrPantherLanguage,
  seq: number
): { reply: string; topicId: string } | null {
  const hi = lang === 'hi';
  const siteSectionRe = /\b(?:section|tab|page|part|menu|option)\b/;
  const asksSections = /\b(?:what|which|how many|list|tell|kya|kaunse|kitne|kaun kaun se)\b[\s\S]{0,20}\bsections?\b|\bsections? (?:kya|kaun|kitne|hain|hai)\b/.test(text);
  if (asksSections || (siteSectionRe.test(text) && /\b(?:website|site|portfolio)\b/.test(text) && /\b(?:what|which|kya|kaunse|list|tell)\b/.test(text))) {
    return {
      reply: hi
        ? 'Is website par 8 sections hain:\n01 About Panther\n02 Career Progression (experience)\n03 Creative Toolkit (software & skills)\n04 Foundation (education)\n05 Explore Projects (portfolio gallery)\n06 Creative Services (services & mockups)\n07 Extra Skills\n08 Contact — "Work With Panther"'
        : 'This website has 8 sections:\n01 About Panther\n02 Career Progression (experience)\n03 Creative Toolkit (software & skills)\n04 Foundation (education)\n05 Explore Projects (portfolio gallery)\n06 Creative Services (services & mockups)\n07 Extra Skills\n08 Contact — "Work With Panther"',
      topicId: 'site-sections',
    };
  }
  const isSiteBuilder = /\b(?:who (?:built|made|designed|created|developed) (?:this|the) (?:website|site|portfolio)|(?:website|site) (?:kisne|kaunse|kaise) (?:banayi|banaya|bani|bani hai)|(?:website|site) (?:kisne|kaun) (?:banayi|banaya)|is (?:website|site) ko (?:kisne|kaun) (?:banaya|banayi))\b/.test(text);
  if (isSiteBuilder) {
    return {
      reply: hi
        ? 'Ye portfolio website Panther (Parth Ahir) ne khud design aur build ki hai — ye unka personal design portfolio hai, aur Jr.Panther AI (main!) isi website ka hissa hoon.'
        : 'This portfolio website was designed and built by Panther (Parth Ahir) himself — it is his personal design portfolio, and Jr.Panther AI (me!) is part of this same website.',
      topicId: 'site-builder',
    };
  }
  const isTheme = /\b(?:theme|design|style|look|colou?r[s]?)\b[\s\S]{0,20}\b(?:website|site|portfolio)\b|\b(?:website|site|portfolio)\b[\s\S]{0,20}\b(?:theme|theme kya|design kaisa|style kya|kaisa dikhta)\b/.test(text);
  if (isTheme && /\b(?:website|site|portfolio)\b/.test(text) && !/\b(?:graphic design|logo|poster|services?)\b/.test(text.replace(/\b(?:website|site|portfolio)\b/g, ''))) {
    return {
      reply: hi
        ? 'Is website ka theme "PANTHER" brand identity hai — dark Minecraft-style pixel look, gold/yellow accents, aur "Hi! I\'m Parth" cartoon avatar ke saath. Sab content editable hai aur Jr.Panther yahin built-in AI assistant hai.'
        : 'The website\'s theme is the "PANTHER" brand identity — a Minecraft-style pixel look with gold/yellow accents, a black-panther character identity and the yellow "Hi! I\'m Parth" cartoon avatar. Everything is editable, and Jr.Panther is the built-in AI assistant.',
      topicId: 'site-theme',
    };
  }
  // "how can I edit the website / Admin Panel / Edit Mode"
  const isAdmin = /\b(?:admin panel|admin|edit mode|edit website|website edit|site edit|how (?:do|can) i (?:edit|change|update) (?:the )?(?:site|website|content)|edit kaise|kaise edit)\b/.test(text);
  if (isAdmin) {
    return {
      reply: hi
        ? 'Hidden Admin Panel kholne ke liye Jr.Panther chat me secret code PARTH3492 type karo. Edit Mode on karne ke liye 349200 type karo — phir website ke har section ka text, heading, image aur card inline edit kar sakte ho. Neeche Save bar se Save karo, warna Discard se draft cancel ho jaata hai.'
        : 'To open the hidden Admin Panel, type the secret code PARTH3492 in the Jr.Panther chat. To turn Edit Mode on, type 349200 — then every section\'s text, headings, images and cards become editable inline. Press Save in the bottom bar to apply, or Discard to cancel the draft.',
      topicId: 'site-admin',
      };
  }
  void seq;
  return null;
}

/* ------------------------------------------------------------------ */
/* Panther verified knowledge (regex topics + fuzzy concept fallback)   */
/* ------------------------------------------------------------------ */

function answerProfile(
  normalizedText: string,
  pm: PreparedMessage,
  lang: JrPantherLanguage,
  seq: number
): { reply: string; topicId: string } | null {
  // a) Regex topics on the normalized (typo-corrected) text — keeps all existing answers.
  const matched = findTopics(normalizedText);
  if (matched.length > 0) {
    if (/\bcontact\s*(?:info(?:rmation)?|details?)\b/i.test(normalizedText)) {
      const contactTopic = TOPIC_BY_ID.get('contact_all');
      if (contactTopic) return { reply: contactTopic.answer[lang], topicId: 'contact_all' };
    }
    const full = matched.find((t) => t.id === 'full');
    if (full) return { reply: JR_PANTHER_FULL_PROFILE[lang], topicId: 'full' };
    const unique = dedupeTopics(matched);
    if (unique.length > 0) {
      const replies = unique.map((topic) => renderTopicAnswer(topic, lang, seq));
      return { reply: replies.join('\n\n'), topicId: unique.map((u) => u.id).join('+') };
    }
  }

  // b) A bare keyword that the regex needs a "question" for ("logo", "pricing", "address").
  // Also handles typo-normalised questions where the raw regex missed the corrected word
  // ("who is parht" → tokens [who, is, parth] → topic "who").
  const content = pm.content;
  if (content.length === 0 || content.length > 4) return null;
  const isBareKeyword = isBareKeywordSurface(normalizedText);
  const fuzzyTopics = detectProfileTopics(pm.tokens).filter((id) => id !== 'greeting' && id !== 'thanks' && id !== 'bye');
  if (fuzzyTopics.length === 0) return null;
  if (!isBareKeyword) {
    // Only allow non-bare fallback for short questions (<= 5 words) where the regex missed.
    const wordCount = normalizedText.split(/\s+/).filter(Boolean).length;
    if (wordCount > 5) return null;
  }

  // Don't override the general brain's design playbooks for "logo"/"poster"/"typography" etc.:
  // profile topics only take keywords that are genuinely about Panther's own details.
  const blockedByGeneral: Record<string, boolean> = {
    skills: false,
  };
  void blockedByGeneral;

  const uniqueIds = [...new Set(fuzzyTopics)];
  const replies = uniqueIds
    .map((id) => TOPIC_BY_ID.get(id))
    .filter((t): t is Topic => Boolean(t))
    .map((t) => renderTopicAnswer(t, lang, seq));
  if (replies.length > 0) {
    return { reply: replies.join('\n\n'), topicId: uniqueIds.join('+') };
  }
  return null;
}

/* ------------------------------------------------------------------ */
/* Public API                                                          */
/* ------------------------------------------------------------------ */

/**
 * Builds a conversational reply for the given user message.
 * `variantSeed` keeps historical callers (and tests) deterministic.
 * `context.history` enables follow-up understanding ("aur salary?",
 * "iska price?", "tell me more", "the second one").
 */
export function buildJrPantherAnswer(
  userMessage: string,
  variantSeed?: number,
  context?: JrPantherAnswerContext
): string {
  const text = userMessage.trim();
  if (!text) return JR_PANTHER_FALLBACK.en;
  const seq = typeof variantSeed === 'number' ? variantSeed : nextVariantIndex(97);
  const history = normalizeHistory(context?.history);
  return buildReply(text, history, seq, []).reply;
}

/** Never send the exact same reply text twice in a row for the same question. */
export function buildNonRepeatingJrPantherAnswer(
  userMessage: string,
  recentAssistantReplies: string[] = [],
  context?: JrPantherAnswerContext
): string {
  let reply = '';
  const used = new Set(recentAssistantReplies.map((r) => r.trim()));
  const history = normalizeHistory(context?.history);
  for (let attempt = 0; attempt < 7; attempt += 1) {
    const result = buildReply(userMessage.trim(), history, attempt + recentAssistantReplies.length, recentAssistantReplies);
    reply = result.reply;
    if (!used.has(reply.trim())) return reply;
  }
  return reply;
}

function normalizeHistory(history: JrPantherTurn[] | undefined): JrPantherTurn[] {
  if (!Array.isArray(history)) return [];
  return history
    .filter((h) => Boolean(h) && (h.role === 'user' || h.role === 'assistant') && typeof h.content === 'string' && h.content.trim().length > 0)
    .slice(-12)
    .map((h) => ({ role: h.role, content: h.content.slice(0, 1500) }));
}
