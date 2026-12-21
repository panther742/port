/**
 * Jr.Panther offline answer engine.
 * Conversational, ChatGPT-style answers about Panther (Parth Ahir) with automatic English / Hinglish matching.
 * Used directly when no GEMINI_API_KEY is configured, and as a safety net if the API call fails.
 */

export type JrPantherLanguage = 'en' | 'hi';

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
  en: "I'm Jr.Panther — I know everything about Panther's design work, skills, experience, services and contact details. Ask me anything about him, or just chat with me.",
  hi: 'Main Jr.Panther hoon — Panther ke design work, skills, experience, services aur contact details sab mujhe pata hai. Unke baare me kuch bhi poochho, ya normal chat bhi kar sakte ho.',
};

/** Alternate phrasings so repeated questions never get the exact same canned reply. */
export const JR_PANTHER_FALLBACK_VARIANTS: TopicAnswer[] = [
  {
    en: "That one is outside Panther's profile — I'm his personal assistant. Want to know about his design services, tools, experience or contact?",
    hi: 'Ye topic Panther ke profile ke bahar hai — main unka personal assistant hoon. Design services, tools, experience ya contact ke baare me poochhna ho to batao.',
  },
  {
    en: 'I only have verified details about Panther. Ask me about his work, software, pricing or how to reach him and I will answer right away.',
    hi: 'Mere paas Panther ki verified details hi hain. Unke work, software, pricing ya contact ke baare me poochho, main turant jawab dunga.',
  },
];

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
  ],
};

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
• CorelDRAW: 99% mastery
• Adobe Photoshop: 50%+ proficiency
• Deliverable formats: .CDR, .DXF, .SVG, .EPS, .PSD, .PDF, .PNG, .JPG

Experience:
• Ajmera Fashion — Graphics Designer (Leader) (Currently Working)
• Vihan Art Studio (Vesu, Surat) — Graphics Designer (Leader of the team) (2 Years 6 Months · Completed)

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
• CorelDRAW: 99% mastery
• Adobe Photoshop: 50%+ proficiency
• Deliverable formats: .CDR, .DXF, .SVG, .EPS, .PSD, .PDF, .PNG, .JPG

Experience:
• Ajmera Fashion — Graphics Designer (Leader) (Currently Working)
• Vihan Art Studio (Vesu, Surat) — Graphics Designer (Leader of the team) (2 Years 6 Months · Completed)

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
    pattern: /\bfull name\b|\bnaam\b|\bwhat(?:'s| is) (?:his|parth(?:'s)?) name\b|\bhis name\b/i,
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
      en: 'Parth specializes in CorelDRAW vector artwork (99%), Photoshop design (50%+), logo design & brand identity, CNC & laser-cutting vector design, social media creatives, and print-ready CMYK layouts.',
      hi: 'Parth ki skills: CorelDRAW vector artwork (99%), Photoshop design (50%+), logo design & brand identity, CNC & laser-cutting vector design, social media creatives aur print-ready CMYK layouts.',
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
      en: 'Parth has 99% mastery in CorelDRAW — precision vector artwork, branding, print-ready CMYK layouts, and CNC & laser-cutting designs.',
      hi: 'Parth ki CorelDRAW me 99% mastery hai — precision vector artwork, branding, print-ready CMYK layouts aur CNC & laser-cutting designs ke liye.',
    },
  },
  {
    id: 'photoshop',
    pattern: /\bphoto\s*shop\b|\bps\b/i,
    answer: {
      en: 'Parth has 50%+ proficiency in Adobe Photoshop — photo retouching, social media creatives, banners, and posters.',
      hi: 'Parth ko Adobe Photoshop me 50%+ proficiency hai — photo retouching, social media creatives, banners aur posters ke liye.',
    },
  },
  {
    id: 'software',
    pattern: /\b(?:software|tools?|applications?|apps?|programs?)\b|\bkaunsa\s*software|\bkonsa\s*software|\bwhich\s*software/i,
    answer: {
      en: 'Parth works with CorelDRAW (99% mastery) and Adobe Photoshop (50%+ proficiency).',
      hi: 'Parth CorelDRAW (99% mastery) aur Adobe Photoshop (50%+ proficiency) use karte hain.',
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
      en: 'Parth currently works at Ajmera Fashion as Graphics Designer (Leader). Earlier he worked at Vihan Art Studio (Vesu, Surat) as Graphics Designer (Leader of the team) for 2 Years 6 Months.',
      hi: 'Parth abhi Ajmera Fashion me Graphics Designer (Leader) ke roop me kaam kar rahe hain. Isse pehle unhone Vihan Art Studio (Vesu, Surat) me Graphics Designer (Leader of the team) ke roop me 2 saal 6 mahine kaam kiya tha.',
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
    pattern: /\bwho\s+is\s+(?:parth|he|panther)\b|\babout\s+parth\b|\bintro(?:duction)?\b|\bintroduce\b|\bparth\s+kaun\b|\bkaun\s+hai\b|\bparth\s+ke\s+bare\b|\bparth\s+ke\s+baare\b|\bkon\s+hai\b/i,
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

const HINGLISH_TOKENS = new Set([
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

export function detectJrPantherLanguage(text: string): JrPantherLanguage {
  if (/[\u0900-\u097F]/.test(text)) return 'hi';
  const tokens = text
    .toLowerCase()
    .replace(/[^a-z0-9\s]/g, ' ')
    .split(/\s+/)
    .filter(Boolean);
  let hits = 0;
  for (const token of tokens) {
    if (HINGLISH_TOKENS.has(token)) hits += 1;
  }
  return hits > 0 ? 'hi' : 'en';
}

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

/**
 * Builds a conversational, ChatGPT-style reply for the given user message.
 */
export function buildJrPantherAnswer(userMessage: string, variantSeed?: number): string {
  const text = userMessage.trim();
  if (!text) return JR_PANTHER_FALLBACK.en;

  const lang = detectJrPantherLanguage(text);
  const seq = typeof variantSeed === 'number' ? variantSeed : nextVariantIndex(97);
  const matched = findTopics(text);

  // "contact information" / "contact details" means the full contact block,
  // while "contact number" means only the phone number.
  if (/\bcontact\s*(?:info(?:rmation)?|details?)\b/i.test(text)) {
    const contactTopic = TOPICS.find((t) => t.id === 'contact_all');
    if (contactTopic) {
      return contactTopic.answer[lang];
    }
  }

  if (matched.length === 0) {
    const pool = [JR_PANTHER_FALLBACK, ...JR_PANTHER_FALLBACK_VARIANTS];
    return pool[seq % pool.length][lang];
  }

  const full = matched.find((t) => t.id === 'full');
  if (full) {
    return JR_PANTHER_FULL_PROFILE[lang];
  }

  const unique = dedupeTopics(matched);
  if (unique.length === 0) {
    const pool = [JR_PANTHER_FALLBACK, ...JR_PANTHER_FALLBACK_VARIANTS];
    return pool[seq % pool.length][lang];
  }

  const answers = unique.map((topic) => {
    const pool = JR_PANTHER_CHAT_REPLIES[topic.id];
    if (pool && pool.length > 0) {
      return pool[seq % pool.length][lang];
    }
    if (topic.id === 'who') {
      const variants: TopicAnswer[] = [
        topic.answer,
        {
          en: "That's Panther — Parth Ahir, a graphic designer and CorelDRAW specialist from Surat, Gujarat.",
          hi: 'Ye Panther hain — Parth Ahir, Surat (Gujarat) ke ek graphic designer aur CorelDRAW specialist.',
        },
      ];
      return variants[seq % variants.length][lang];
    }
    if (topic.id === 'services' || topic.id === 'projects') {
      const prefix =
        lang === 'hi'
          ? ['Ye rahi details:', 'Bilkul, ye hain:', 'Sure — ye list dekh lo:'][seq % 3]
          : ['Here are the details:', 'Sure — here you go:', "Absolutely, here's the list:"][seq % 3];
      return `${prefix}\n${topic.answer[lang]}`;
    }
    if (topic.id === 'skills' || topic.id === 'software' || topic.id === 'experience') {
      const prefix =
        lang === 'hi'
          ? ['Bilkul:', 'Haan, ye rahi info:', 'Sure:'][seq % 3]
          : ['Sure!', 'Absolutely:', 'Got it — here you go:'][seq % 3];
      return `${prefix} ${topic.answer[lang]}`;
    }
    return topic.answer[lang];
  });
  return answers.join('\n\n');
}

/** Never send the exact same reply text twice in a row for the same question. */
export function buildNonRepeatingJrPantherAnswer(
  userMessage: string,
  recentAssistantReplies: string[] = []
): string {
  let reply = '';
  const used = new Set(recentAssistantReplies.map((r) => r.trim()));
  for (let attempt = 0; attempt < 7; attempt += 1) {
    reply = buildJrPantherAnswer(userMessage, attempt + recentAssistantReplies.length);
    if (!used.has(reply.trim())) return reply;
  }
  return reply;
}
