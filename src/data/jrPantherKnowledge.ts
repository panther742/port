/**
 * Jr.Panther — general knowledge playbooks for the built-in (offline) brain.
 *
 * These power the "capable personal assistant" side of Jr.Panther when no AI
 * API key is configured: graphic design guidance, AI, technology, coding,
 * content creation, learning, planning, problem-solving and light general
 * knowledge. Every answer here is general advice/knowledge — it never makes up
 * facts about Panther (those live in the verified knowledge base only).
 *
 * Matching is done on the normalised (typo-corrected) message text.
 */

export interface PlaybookAnswer {
  en: string;
  /** Polite Hinglish (Latin script), also used for Devanagari input. */
  hi: string;
}

export interface BrainPlaybook {
  id: string;
  /** Tested against the normalised message text (lowercase, Latin + Devanagari). */
  patterns: RegExp[];
  /** Optional: all listed content tokens must be present (after stopword removal). */
  tokensAll?: string[];
  /** Optional: at least one of these content tokens must be present. */
  tokensAny?: string[];
  answer: PlaybookAnswer;
}

/** Common acronyms (typed in capitals) that the assistant can explain. */
export const ACRONYMS: Record<string, PlaybookAnswer> = {
  AI: {
    en: 'AI (Artificial Intelligence) is the field of making computers do tasks that normally need human intelligence — like understanding language, recognising images, and answering questions. Jr.Panther, the assistant you are chatting with, is one example.',
    hi: 'AI (Artificial Intelligence) ka matlab hai computers ko aise kaam karwana jinke liye normally insaan ki samajh chahiye hoti hai — jaise language samajhna, images pehchanna aur sawaalon ke jawab dena. Jr.Panther, jisse aap baat kar rahe ho, iska ek example hai.',
  },
  ML: {
    en: 'ML (Machine Learning) is a part of AI where a program learns patterns from data instead of being given fixed rules. For example, showing a model thousands of logo images so it can tell a logo from a poster.',
    hi: 'ML (Machine Learning) AI ka wo hissa hai jisme program ko fixed rules ke bajaye data se patterns seekhaye jaate hain. Jaise model ko hazaaron logo images dikhana taaki wo logo aur poster me farq pehchaan sake.',
  },
  LLM: {
    en: 'LLM (Large Language Model) is an AI model trained on huge amounts of text so it can understand and generate language. Chat assistants like me are built on language models.',
    hi: 'LLM (Large Language Model) ek AI model hai jo bahut saara text padhkar train hota hai taaki language samajh aur likh sake. Mere jaise chat assistants language models par bane hote hain.',
  },
  API: {
    en: 'API (Application Programming Interface) is a way for two programs to talk to each other. For example, a website can use a payment API instead of building its own payment system.',
    hi: 'API (Application Programming Interface) do programs ke aapas me baat karne ka tareeka hai. Jaise ek website payment API use karti hai apna payment system banane ke bajaye.',
  },
  HTML: {
    en: 'HTML (HyperText Markup Language) is the skeleton of a web page — it defines headings, text, images, links and buttons. CSS handles the look and JavaScript handles the behaviour.',
    hi: 'HTML (HyperText Markup Language) web page ka skeleton hai — headings, text, images, links aur buttons isme define hote hain. CSS look sambhalta hai aur JavaScript behaviour.',
  },
  CSS: {
    en: 'CSS (Cascading Style Sheets) is the styling language of the web — colours, fonts, spacing, layout and animations. Designers who know CSS can turn a mockup into a real web page.',
    hi: 'CSS (Cascading Style Sheets) web ki styling language hai — colours, fonts, spacing, layout aur animations. CSS aane wale designer mockup ko real web page bana sakte hain.',
  },
  UI: {
    en: 'UI (User Interface) is everything a user sees and taps on screen — buttons, colours, layout. UX (User Experience) is how easily and pleasantly the whole thing works for them.',
    hi: 'UI (User Interface) wo sab kuch hai jo user screen par dekhta aur tap karta hai — buttons, colours, layout. UX (User Experience) ye hai ki poora cheez user ke liye kitni aasan aur acchi tarah kaam karti hai.',
  },
  UX: {
    en: 'UX (User Experience) is how smooth and clear a product feels to use — how many steps a task takes, whether people get confused, whether it feels good to come back.',
    hi: 'UX (User Experience) ye hai ki koi product use karna kitna smooth aur clear lagta hai — kaam me kitne steps lagte hain, log confuse hote hain ya nahi, aur dobara use karne ka mann karta hai ya nahi.',
  },
  RGB: {
    en: 'RGB (Red, Green, Blue) is the colour model for screens — light-based and bright. Use RGB for social media, websites and videos; use CMYK for anything that gets printed.',
    hi: 'RGB (Red, Green, Blue) screens ka colour model hai — light-based aur bright. Social media, websites aur videos ke liye RGB use karo; print hone wali cheezon ke liye CMYK.',
  },
  CMYK: {
    en: 'CMYK (Cyan, Magenta, Yellow, Key/Black) is the colour model for printing. Print files should be in CMYK, ideally with 3 mm bleed, so colours come out close to what you see.',
    hi: 'CMYK (Cyan, Magenta, Yellow, Key/Black) printing ka colour model hai. Print files CMYK me honi chahiye, ideally 3 mm bleed ke saath, taaki colours waise hi aayein jaise dikhte hain.',
  },
  DPI: {
    en: 'DPI (Dots Per Inch) is print resolution. Use 300 DPI for print files and 72 PPI for screens. A low-DPI image looks blurry when printed even if it looks fine on a monitor.',
    hi: 'DPI (Dots Per Inch) print resolution hai. Print files ke liye 300 DPI aur screens ke liye 72 PPI use karo. Kam DPI wali image monitor par theek dikhti hai par print me blurry aati hai.',
  },
  PPI: {
    en: 'PPI (Pixels Per Inch) describes how many pixels fit in an inch of an image. Screens use about 72–150 PPI; printed designs need around 300 PPI for sharp results.',
    hi: 'PPI (Pixels Per Inch) batata hai ek inch me kitne pixels hain. Screens par lagbhag 72–150 PPI hota hai; printed design ko sharp rakhne ke liye lagbhag 300 PPI chahiye.',
  },
  URL: {
    en: 'URL (Uniform Resource Locator) is the address of something on the internet, like `https://www.instagram.com/parth_z74/` — it tells the browser where to go.',
    hi: 'URL (Uniform Resource Locator) internet par kisi cheez ka address hai, jaise `https://www.instagram.com/parth_z74/` — ye browser ko batata hai kahan jaana hai.',
  },
  PDF: {
    en: 'PDF (Portable Document Format) is a file format that keeps a document looking the same on every device. Designers send PDFs for approval and for print (with fonts embedded and bleed set).',
    hi: 'PDF (Portable Document Format) ek file format hai jo document ko har device par same dikhata hai. Designer approval aur print ke liye PDF bhejte hain (fonts embedded aur bleed ke saath).',
  },
  PNG: {
    en: 'PNG is an image format that supports transparent backgrounds and sharp edges — great for logos, icons and web graphics. It uses lossless compression.',
    hi: 'PNG ek image format hai jisme transparent background aur sharp edges milte hain — logos, icons aur web graphics ke liye best. Isme lossless compression hota hai.',
  },
  JPG: {
    en: 'JPG (or JPEG) is a common photo format with small file size. Good for photos and social posts, but avoid it for logos or text because it adds compression artifacts.',
    hi: 'JPG (ya JPEG) ek common photo format hai jiski file size chhoti hoti hai. Photos aur social posts ke liye theek hai, par logos ya text ke liye avoid karo kyunki isme compression artifacts aate hain.',
  },
  SVG: {
    en: 'SVG (Scalable Vector Graphics) is a vector image format for the web — it stays sharp at any size and is made of shapes and paths. Perfect for logos, icons and laser-cut designs.',
    hi: 'SVG (Scalable Vector Graphics) web ke liye vector image format hai — kisi bhi size par sharp rehta hai aur shapes aur paths se banta hai. Logos, icons aur laser-cut designs ke liye perfect.',
  },
  CDR: {
    en: 'CDR is the native CorelDRAW file format. It keeps all vectors, layers, fonts and effects editable — Parth works in CorelDRAW and delivers .CDR along with other formats.',
    hi: 'CDR CorelDRAW ka native file format hai. Isme sab vectors, layers, fonts aur effects editable rehte hain — Parth CorelDRAW me kaam karte hain aur .CDR ke saath dusre formats bhi deliver karte hain.',
  },
  PSD: {
    en: 'PSD is Adobe Photoshop\'s layered file format. It keeps layers, masks and adjustment layers editable, which is why designers send PSDs for handoff.',
    hi: 'PSD Adobe Photoshop ka layered file format hai. Isme layers, masks aur adjustments editable rehte hain, isliye designer handoff ke liye PSD bhejte hain.',
  },
  CNC: {
    en: 'CNC (Computer Numerical Control) is a machine that follows computer instructions to cut or carve material. Laser-cutting and CNC files need closed vector paths to work properly.',
    hi: 'CNC (Computer Numerical Control) ek machine hai jo computer ke instructions follow karke material cut ya carve karti hai. Laser-cutting aur CNC files me closed vector paths hone chahiye.',
  },
  GST: {
    en: 'GST (Goods and Services Tax) is India\'s indirect tax on most goods and services. I cannot advise on tax for Parth\'s projects — please ask him directly.',
    hi: 'GST (Goods and Services Tax) India ka indirect tax hai jo zyadatar goods aur services par lagta hai. Main Parth ke projects ke tax ke baare me advice nahi de sakta — please unse directly poochho.',
  },
  OTP: {
    en: 'OTP (One-Time Password) is a temporary code sent to verify it is really you. Never share an OTP with anyone — not even someone claiming to be from a bank or support.',
    hi: 'OTP (One-Time Password) ek temporary code hota hai ye verify karne ke liye ki aap hi ho. OTP kisi ke saath share mat karo — chahe wo bank ya support ka aadmi hi kyun na ho.',
  },
  SEO: {
    en: 'SEO (Search Engine Optimization) is making a website or video easier to find on search engines — clear titles, useful keywords, fast pages and good content.',
    hi: 'SEO (Search Engine Optimization) website ya video ko search engines par aasani se milne layak banana hai — clear titles, useful keywords, fast pages aur accha content.',
  },
  VPN: {
    en: 'VPN (Virtual Private Network) creates an encrypted tunnel between your device and the internet, hiding your traffic from the local network. It is not a magic shield against all threats.',
    hi: 'VPN (Virtual Private Network) aapke device aur internet ke beech encrypted tunnel banata hai, jisse local network aapka traffic nahi dekh sakta. Ye har threat se 100% bachav nahi hai.',
  },
  GIF: {
    en: 'GIF is a short looping image format — good for simple animations. For smooth animations today MP4 or WebM video is lighter and sharper.',
    hi: 'GIF ek chhota looping image format hai — simple animations ke liye theek. Aaj ke smooth animations ke liye MP4 ya WebM video halka aur sharp hota hai.',
  },
  UIUX: {
    en: 'UI is what a screen looks like; UX is how it feels to use. Good products need both: clean visuals and a flow that makes sense.',
    hi: 'UI ye hai ki screen kaisi dikhti hai; UX ye hai ki use karna kaisa lagta hai. Accha product dono ki demand karta hai: clean visuals aur samajh aane wala flow.',
  },
};

/**
 * Playbooks — ordered from more specific to more general. The brain picks the
 * first playbook whose pattern/tokens match.
 */
export const BRAIN_PLAYBOOKS: BrainPlaybook[] = [
  /* ------------------------------ Jr.Panther itself ------------------------------ */
  {
    id: 'how-jrpanther-works',
    patterns: [
      /\bhow (?:do|does) (?:you|jr ?panther|this (?:bot|chat|assistant)) work/,
      /\baap kaise kaam karte\b/,
      /\btum kaise kaam karte\b/,
      /\bhow are you built\b/,
      /\bwhat technology (?:do you use|is behind you)\b/,
      /\b(?:tum|aap|tu)\s+(?:kaun|kon)\s+(?:ho|hain|hai)\b/,
      /\b(?:who|what)\s+are\s+you\b/,
    ],
    tokensAll: [],
    answer: {
      en: 'I am Jr.Panther, Panther\'s own AI assistant built into this portfolio. When an AI provider is connected I answer live with a language model and a verified knowledge base about Panther; otherwise I answer from that built-in knowledge base. I can share his profile, services, projects, pricing and contact details, and help with design, AI, tech and learning questions.',
      hi: 'Main Jr.Panther hoon — Panther ka apna AI assistant jo is portfolio me built-in hai. Jab AI provider connected hota hai to main language model aur Panther ki verified knowledge base se live jawab deta hoon; warna usi built-in knowledge base se jawab deta hoon. Main unka profile, services, projects, pricing aur contact details bata sakta hoon, aur design, AI, tech aur learning ke sawaalon me help kar sakta hoon.',
    },
  },
  {
    id: 'who-made-you',
    patterns: [
      /\bwho (?:made|created|built|developed|designed|owns) (?:you|jr ?panther|this (?:bot|chat|assistant))\b/,
      /\bkisne banaya (?:tumhe|tujhe|aapko|tumhen|jr ?panther)\b/,
      /\b(?:tumhe|tujhe|aapko|tumhen|jr ?panther)\s+kisne\s+(?:banaya|banayi|banaye|created|made|developed|design kiya)\b/,
      /\b(?:tumhe|tujhe|aapko)\s+(?:kaun|kon)\s+(?:banaya|banata)\b/,
      /\bwho is your (?:owner|creator|developer|maker|boss)\b/,
      /\byour (?:creator|developer|maker|owner) (?:is )?who\b/,
    ],
    answer: {
      en: 'Panther (Parth Ahir) built Jr.Panther himself — it is his own AI assistant, listed under his Extra Skills as "AI Knowledge". It is designed to know his design work, skills and experience.',
      hi: 'Jr.Panther ko Panther (Parth Ahir) ne khud banaya hai — ye unka apna AI assistant hai, jo unki Extra Skills me "AI Knowledge" ke naam se listed hai. Ise is tarah design kiya gaya hai ki ye unka design work, skills aur experience jaanta ho.',
    },
  },
  {
    id: 'are-you-human',
    patterns: [
      /\bare you (?:a )?(?:human|real|robot|bot|ai|machine|person)\b/,
      /\b(?:tum|aap|tu) (?:insaan|human|robot|bot|ai) ho\b/,
      /\bis jr ?panther (?:a )?(?:human|real|ai|bot)\b/,
      /\bare you chatgpt\b|\bare you (?:gemini|gpt|google|openai|arena)\b/,
    ],
    answer: {
      en: 'I am an AI assistant — Jr.Panther — not a human. I help with Panther\'s portfolio and general design/tech questions, and I always say when something is outside my verified information.',
      hi: 'Main ek AI assistant hoon — Jr.Panther — insaan nahi. Main Panther ke portfolio aur general design/tech ke sawaalon me help karta hoon, aur jab koi cheez meri verified information me nahi hoti to saaf bata deta hoon.',
    },
  },
  {
    id: 'language-help',
    patterns: [
      /\b(?:can you|do you) (?:speak|talk|write|read) (?:hindi|gujarati|english)\b/,
      /\b(?:tum|aap) (?:hindi|gujarati|english) (?:bol|jaan|samajh) (?:sakte|sakti|sakte ho)\b/,
      /\bkaunsi bhasha\b.*\b(?:baat|bol|likh)/,
    ],
    answer: {
      en: 'Yes — you can write to me in English, Hindi (Devanagari), Hinglish or Gujarati, and I will reply in the same style. I also handle small spelling mistakes and chat shorthand.',
      hi: 'Haan — aap mujhe English, Hindi (Devanagari), Hinglish ya Gujarati me likh sakte ho, aur main usi style me jawab dunga. Chhoti spelling mistakes aur chat shorthand bhi samajh leta hoon.',
    },
  },
  {
    id: 'scope-honesty',
    patterns: [
      /\bare you (?:better|smarter|as good) than (?:chatgpt|gpt|gemini|google|claude|siri|alexa)\b/,
      /\b(?:chatgpt|gpt|gemini|google|claude|siri|alexa) (?:se|se accha|better)\b.*\b(?:ho|hai)\b/,
    ],
    answer: {
      en: 'I am not trying to be those general assistants — I am built to be Panther\'s personal assistant: accurate about his work, services and contact details, plus practical help with design, AI and tech. For very broad research, a general-purpose assistant may be better.',
      hi: 'Main un general assistants se compare nahi karta — main Panther ka personal assistant banne ke liye bana hoon: unke work, services aur contact ke baare me accurate, saath me design, AI aur tech me practical help. Bahut broad research ke liye general-purpose assistant better ho sakta hai.',
    },
  },
  {
    id: 'chatgpt-vs',
    patterns: [/\bchatgpt kya (?:hai|hota hai)\b/, /\bwhat is chatgpt\b/],
    answer: {
      en: 'ChatGPT is a general-purpose AI chat assistant made by OpenAI. It is built on large language models trained to understand and generate text, code and images. I am Jr.Panther — a focused assistant for Panther\'s portfolio.',
      hi: 'ChatGPT ek general-purpose AI chat assistant hai jo OpenAI ne banaya hai. Ye large language models par bana hai jo text, code aur images samajh aur generate karne ke liye train hote hain. Main Jr.Panther hoon — Panther ke portfolio ke liye ek focused assistant.',
    },
  },

  /* ------------------------------ Graphic design ------------------------------ */
  {
    id: 'what-is-graphic-design',
    patterns: [
      /\bwhat is graphic design(?:ing)?\b/,
      /\bgraphic design(?:ing)? kya (?:hai|hota|hoti)\b/,
      /\bmeaning of graphic design\b/,
      /\bdefine graphic design\b/,
      /\bgraphic design ka matlab\b/,
    ],
    answer: {
      en: 'Graphic design is using visuals — typography, colour, images and layout — to communicate a clear message. It covers logos, branding, posters, packaging, social media creatives and print. Good design is not just pretty: it makes the message easy to understand and act on.',
      hi: 'Graphic design ka matlab hai visuals ka use — typography, colour, images aur layout — ek clear message pahunchane ke liye. Isme logos, branding, posters, packaging, social media creatives aur print aate hain. Accha design sirf sundar nahi hota: wo message ko samajhne aur action lene layak banata hai.',
    },
  },
  {
    id: 'logo-design-tips',
    patterns: [/\blogo (?:design )?(?:tips|kaise|kese|guide|process|banane|banau|banao|kaise banaye?)\b/, /\bhow to (?:design|make|create) (?:a )?logo\b/, /\bgood logo\b/, /\blogo design\b/, /\blogo (?:ke|ka|ki) (?:baare|bare|baat|liye)\b/],
    tokensAny: ['logo'],
    answer: {
      en: 'A strong logo follows a few rules:\n• Keep it simple — one clear idea that works even at small size.\n• Make it work in one colour and in black & white.\n• Use a clean, readable typeface and balance it with the symbol.\n• Test it at favicon size, on a T-shirt and on a signboard.\n• Build it as clean vector paths in CorelDRAW so it scales without losing sharpness.\nWant the full checklist or help planning your own logo?',
      hi: 'Ek strong logo kuch rules follow karta hai:\n• Simple rakho — ek clear idea jo chhote size par bhi kaam kare.\n• One colour aur black & white me kaam karna chahiye.\n• Clean, readable typeface use karo aur symbol ke saath balance banao.\n• Favicon size, T-shirt aur signboard par test karo.\n• Clean vector paths me CorelDRAW me banao taaki sharpness bani rahe.\nPoori checklist chahiye ya apne logo ka plan banane me help chahiye?',
    },
  },
  {
    id: 'colour-theory',
    patterns: [/\bcolou?r theory\b/, /\bcolou?rs? (?:kaise|kese) (?:choose|chune|select)\b/, /\bhow to (?:choose|pick|select) colou?rs?\b/, /\bcolou?r combination\b/, /\bbest colou?r\b/],
    answer: {
      en: 'Colour tips that work in real projects:\n• Start with a 60-30-10 split: neutral base, secondary colour, small accent.\n• Pick one main hue and use shades/tints instead of many unrelated colours.\n• Check contrast for text — dark text on light background reads best.\n• Remember mood: blue = trust, red = energy, green = freshness, gold/black = premium.\n• Always check how it converts to CMYK before print.',
      hi: 'Colour ke practical tips:\n• 60-30-10 rule se start karo: neutral base, secondary colour, chhota accent.\n• Ek main hue chuno aur uske shades/tints use karo, alag-alag colours nahi.\n• Text ka contrast check karo — light background par dark text sabse readable hai.\n• Mood yaad rakho: blue = trust, red = energy, green = freshness, gold/black = premium.\n• Print se pehle hamesha CMYK conversion check karo.',
    },
  },
  {
    id: 'typography',
    patterns: [/\btypography\b/, /\bfont pairing\b/, /\bbest fonts?\b/, /\bfont kaise (?:choose|chune|select)\b/, /\bwhich font\b/],
    answer: {
      en: 'Typography basics:\n• Use 2 typefaces (maximum 3): one for headings, one for body text.\n• Pair a display/serif with a clean sans-serif, or use one family in different weights.\n• Keep line length around 50–75 characters and line height around 1.4–1.6.\n• Make hierarchy obvious: size, weight and spacing differences should be clear.\n• For Hindi/Gujarati text pick a font that supports the script properly.',
      hi: 'Typography basics:\n• 2 typefaces use karo (max 3): ek headings ke liye, ek body text ke liye.\n• Display/serif ko clean sans-serif ke saath pair karo, ya ek hi family ke different weights use karo.\n• Line length lagbhag 50–75 characters aur line height 1.4–1.6 rakho.\n• Hierarchy clear rakho: size, weight aur spacing ka farq saaf dikhna chahiye.\n• Hindi/Gujarati text ke liye aisa font chuno jo script properly support kare.',
    },
  },
  {
    id: 'social-media-sizes',
    patterns: [/\b(?:social media|instagram|post|reel|story|banner|poster) (?:size|sizes|dimensions?|resolution)\b/, /\bwhat size\b.*\bpost\b/, /\bpost ka size\b/, /\bstory ka size\b/],
    answer: {
      en: 'Common social media sizes (2025):\n• Instagram square post: 1080 × 1080 px\n• Instagram portrait post: 1080 × 1350 px\n• Instagram Reel / Story: 1080 × 1920 px (9:16)\n• Facebook cover: 820 × 312 px\n• YouTube thumbnail: 1280 × 720 px\n• LinkedIn post: 1200 × 627 px\nDesign at 2× or vector when you can, and keep important text away from the edges where apps crop.',
      hi: 'Common social media sizes (2025):\n• Instagram square post: 1080 × 1080 px\n• Instagram portrait post: 1080 × 1350 px\n• Instagram Reel / Story: 1080 × 1920 px (9:16)\n• Facebook cover: 820 × 312 px\n• YouTube thumbnail: 1280 × 720 px\n• LinkedIn post: 1200 × 627 px\nHo sake to 2× ya vector me design karo, aur important text edges se door rakho kyunki apps use crop kar dete hain.',
    },
  },
  {
    id: 'print-prep',
    patterns: [
      /\bprint (?:design )?(?:tips|ready|prep|preparation|file|setup)\b/,
      /\bcmyk\b/,
      /\bbleed\b/,
      /\bhow to (?:prepare|send|export) (?:a )?file for print\b/,
      /\bprint ke liye\b/,
      /\bprint me\b.*\b(?:kya|dhyan|care)\b/,
    ],
    tokensAny: ['print', 'printing', 'cmyk', 'bleed'],
    answer: {
      en: 'Print-ready checklist:\n• Work in CMYK, not RGB (RGB is only for screens).\n• Add 3 mm bleed on every side and keep important content inside the safe margin.\n• Use 300 DPI images at final print size; keep text as vector.\n• Convert fonts to curves (or embed them) before exporting PDF.\n• Check rich black: 40% C + 100% K for large black areas.\n• Export a press-ready PDF and confirm the page size with the printer.',
      hi: 'Print-ready checklist:\n• CMYK me kaam karo, RGB me nahi (RGB sirf screens ke liye hai).\n• Har side par 3 mm bleed lagao aur important content safe margin ke andar rakho.\n• Final print size par 300 DPI images use karo; text vector rakho.\n• PDF export se pehle fonts ko curves me convert karo (ya embed karo).\n• Bade black areas ke liye rich black: 40% C + 100% K.\n• Press-ready PDF export karo aur printer se page size confirm karo.',
    },
  },
  {
    id: 'laser-cutting-prep',
    patterns: [
      /\blaser (?:cut(?:ting)? )?(?:design )?(?:tips|file|ready|prep)\b/,
      /\bhow to (?:make|design|prepare) (?:a )?(?:laser|cnc)\b/,
      /\bcnc (?:file|design|tips|ready)\b/,
      /\blaser cut(?:ting)? kaise\b/,
      /\bmdf\b.*\bacrylic\b|\bacrylic\b.*\b(?:laser|cut)\b/,
      /\bopen nodes?\b|\bclosed paths?\b/,
    ],
    tokensAny: ['laser', 'cnc', 'jali', 'mandala'],
    answer: {
      en: 'Laser/CNC file checklist:\n• Every cutting shape must be a closed path with zero open nodes.\n• Keep minimum gap between cut lines big enough for the kerf (the laser burns a thin line of material away).\n• Use a single hairline stroke with no fill for cut lines, and put engraving on a separate layer/colour.\n• Scale in millimetres at 1:1 — never scale a laser file after you send it.\n• Group and label layers (cut / engrave) and save as .CDR, .DXF or .SVG as the machine needs.',
      hi: 'Laser/CNC file checklist:\n• Har cutting shape closed path honi chahiye, open nodes zero hone chahiye.\n• Cut lines ke beech ka gap kerf ke hisaab se itna rakho ki laser ki line material hata sake.\n• Cut lines ke liye single hairline stroke rakhо, fill nahi; engraving ko alag layer/colour me rakho.\n• Millimetres me 1:1 scale rakho — bhejne ke baad laser file ko scale mat karo.\n• Layers group karke label karo (cut / engrave) aur machine ke hisaab se .CDR, .DXF ya .SVG me save karo.',
    },
  },
  {
    id: 'vector-vs-raster',
    patterns: [/\bvector (?:vs|versus|or|aur) raster\b/, /\bvector (?:image )?kya hai\b/, /\bwhat is (?:a )?(?:vector|raster)(?: graphic| image)?\b/, /\braster\b.*\bkya\b/, /\bvector aur bitmap\b/, /\bdifference (?:between|bw|btw) (?:vector|raster)\b/, /\bvector (?:and|&) raster\b/, /\braster (?:and|&) vector\b/],
    answer: {
      en: 'Vector graphics are made of points and paths (shapes), so they stay sharp at any size — logos, icons, typography and laser-cut files belong here. Raster (bitmap) images are made of pixels — photos and textured art. Blowing up a raster image loses quality; vector never blurs. CorelDRAW is Parth\'s main vector tool.',
      hi: 'Vector graphics points aur paths (shapes) se bante hain, isliye kisi bhi size par sharp rehte hain — logos, icons, typography aur laser-cut files yahi hoti hain. Raster (bitmap) images pixels se banti hain — photos aur textured art. Raster image ko bada karne par quality kam hoti hai; vector kabhi blurry nahi hota. CorelDRAW Parth ka main vector tool hai.',
    },
  },
  {
    id: 'coreldraw-tips',
    patterns: [/\bcoreldraw (?:tips|shortcut|shortcuts|trick|tricks|seekh|sikhe|use|kaise)\b/, /\bhow to use coreldraw\b/, /\bcorel ?draw me\b/],
    tokensAny: ['coreldraw', 'shortcut', 'shortcuts'],
    answer: {
      en: 'CorelDRAW tips that save time:\n• Use "Convert to Curves" (Ctrl+Q) before final export so fonts never shift.\n• Turn on Snap to Objects and Dynamic Guides for clean alignment.\n• Use PowerClip to place images inside shapes; edit contents later without redoing it.\n• Shape Tool (F10) + Reduce Nodes keeps vector paths clean for print and laser cutting.\n• Save a master .CDR and export a copy for each client deliverable (.PDF, .PNG, .SVG).',
      hi: 'CorelDRAW ke time-bachane wale tips:\n• Final export se pehle "Convert to Curves" (Ctrl+Q) use karo taaki fonts kabhi na badlein.\n• Snap to Objects aur Dynamic Guides on rakho clean alignment ke liye.\n• PowerClip se images ko shapes ke andar daalo; baad me content edit kar sakte ho.\n• Shape Tool (F10) + Reduce Nodes se vector paths clean rehte hain print aur laser cutting ke liye.\n• Ek master .CDR save karo aur har client deliverable (.PDF, .PNG, .SVG) ki alag copy export karo.',
    },
  },
  {
    id: 'photoshop-tips',
    patterns: [/\bphotoshop (?:tips|shortcut|shortcuts|trick|tricks|seekh|sikhe|kaise)\b/, /\bhow to use photoshop\b/, /\bphotoshop me\b/],
    tokensAny: ['photoshop'],
    answer: {
      en: 'Photoshop tips:\n• Work with layers and name them; keep the original untouched (Smart Objects help).\n• Use adjustment layers (Curves, Hue/Saturation) instead of destructive edits.\n• Remove.bg or Select Subject makes clean cutouts for product mockups.\n• For social posts: 1080 px wide, sRGB, export JPG quality 80–90 or PNG for transparency.\n• Use it for photo retouching and mockups, and do logo/vector work in CorelDRAW.',
      hi: 'Photoshop tips:\n• Layers ke saath ko kaam karo aur unhe naam do; original ko untouched rakho (Smart Objects madad karte hain).\n• Destructive edits ke bajaye adjustment layers (Curves, Hue/Saturation) use karo.\n• Select Subject ya remove.bg se product mockups ke liye clean cutouts milte hain.\n• Social posts ke liye: 1080 px width, sRGB, JPG quality 80–90 ya transparency ke liye PNG export karo.\n• Photo retouching aur mockups ke liye ise use karo, aur logo/vector kaam CorelDRAW me karo.',
    },
  },
  {
    id: 'portfolio-building',
    patterns: [/\b(?:design )?portfolio (?:kaise|kese|tips|build|banau|banao|banane|banana|create|make)\b/, /\bhow to (?:build|create|make) (?:a )?(?:design )?portfolio\b/, /\bwhat should (?:my|a) portfolio\b/],
    answer: {
      en: 'A design portfolio that gets clients and jobs:\n• Show 6–12 best pieces, not everything. Quality beats quantity.\n• For each project add a one-line problem, your role/tools and the result.\n• Include the types of work you want more of — clients choose from what they see.\n• Put your contact details and a clear "Available for freelance" line on the first screen.\n• Keep it fast: a simple site like this one (PANTHER\'s own portfolio) or a Behance page works.',
      hi: 'Clients aur jobs dilane wala design portfolio:\n• 6–12 best pieces dikhao, sab kuch nahi. Quality quantity se jeetati hai.\n• Har project ke liye ek line me problem, aapka role/tools aur result likho.\n• Wahi kaam dikhao jo aage aur karna hai — clientsdekhe hue kaam me se hi choose karte hain.\n• Pehli screen par contact details aur clear "Available for freelance" line rakho.\n• Fast rakho: is portfolio (PANTHER ka apna portfolio) jaisi simple site ya Behance page dono kaam karte hain.',
    },
  },
  {
    id: 'design-process',
    patterns: [/\bdesign process\b/, /\bhow (?:do you|to) design (?:a )?(?:project|logo|poster|post|branding|brief)\b/, /\bdesign kaise (?:shuru|start) kar/, /\bstep by step design\b/],
    answer: {
      en: 'A simple professional design process:\n1. Brief — understand the business, goal, audience and deadline; ask questions.\n2. Research — check competitors and collect reference images.\n3. Sketch — quick rough ideas on paper before opening software.\n4. Vector/mockup — build the strongest ideas cleanly in CorelDRAW/Photoshop.\n5. Feedback — show 2–3 options, take notes, refine once or twice.\n6. Deliver — export the right formats (vector, PDF, PNG, JPG) with a usage note.',
      hi: 'Simple professional design process:\n1. Brief — business, goal, audience aur deadline samjho; sawaal poochho.\n2. Research — competitors dekho aur reference images collect karo.\n3. Sketch — software kholne se pehle paper par quick rough ideas banao.\n4. Vector/mockup — strongest ideas CorelDRAW/Photoshop me clean tarah banao.\n5. Feedback — 2–3 options dikhao, notes lo, ek-do baar refine karo.\n6. Deliver — sahi formats (vector, PDF, PNG, JPG) me export karo aur usage note do.',
    },
  },
  {
    id: 'design-revisions',
    patterns: [/\brevisions?\b.*\b(?:how many|kitne|charge|policy|rules)\b/, /\bhow many revisions\b/, /\bkitne revision\b/],
    answer: {
      en: 'A fair revision rule for design work: include 2 free revision rounds in the price, keep changes within the agreed brief, and charge extra for a new direction or change of scope. Every round should be one consolidated list — not many small messages. For Parth\'s actual terms, confirm directly with him.',
      hi: 'Design work ke liye fair revision rule: price me 2 free revision rounds rakho, changes agreed brief ke andar rakho, aur naya direction ya scope change ho to extra charge karo. Har round ki list ek hi baar me lo — chhote-chhote messages ka nahi. Parth ke actual terms unse directly confirm karo.',
    },
  },
  {
    id: 'mockup-tips',
    patterns: [/\bmockup (?:kaise|kese|tips|banau|banao|banane|create|make|how)\b/, /\bhow to (?:make|create) (?:a )?mockup\b/],
    answer: {
      en: 'To make a convincing mockup:\n• Use a clean photo or smart-object template of the item (card, pouch, T-shirt, signage).\n• Match perspective with Transform (Distort/Perspective) in Photoshop.\n• Blend with the lighting: add soft lighting, match colours and add a little noise.\n• Keep backgrounds simple so the design stays the hero.\n• Export at 1080 px wide for Instagram and PNG if transparent is needed.',
      hi: 'Convincing mockup banane ke liye:\n• Item (card, pouch, T-shirt, signage) ki clean photo ya smart-object template use karo.\n• Photoshop me Transform (Distort/Perspective) se perspective match karo.\n• Lighting ke saath blend karo: soft lighting lagao, colours match karo aur thoda noise add karo.\n• Background simple rakho taaki design hero rahe.\n• Instagram ke liye 1080 px wide export karo aur transparent chahiye to PNG.',
    },
  },
  {
    id: 'brand-identity',
    patterns: [/\bbrand(?:ing)? identity (?:kya|build|kaise|tips|guide)\b/, /\bwhat is brand(?:ing)? identity\b/, /\bhow to build (?:a )?brand identity\b/, /\bbrand kit\b/],
    answer: {
      en: 'A brand identity is everything that makes a business recognisable: logo, colours, fonts, patterns, tone of voice and how it is used on cards, packaging, posts and signs. A brand kit usually includes the logo in all versions, colour codes (CMYK, RGB, HEX), fonts, spacing rules and a mini guide. Consistency is what makes a brand look professional.',
      hi: 'Brand identity wo sab kuch hai jo business ko pehchaan dilaata hai: logo, colours, fonts, patterns, tone of voice aur cards, packaging, posts aur signs par uska use. Brand kit me usually logo ke sab versions, colour codes (CMYK, RGB, HEX), fonts, spacing rules aur ek chhota guide hota hai. Consistency hi brand ko professional dikhati hai.',
    },
  },
  {
    id: 'poster-design',
    patterns: [/\bposter (?:design )?(?:tips|kaise|kese|banau|banao|banane)\b/, /\bhow to design (?:a )?poster\b/],
    answer: {
      en: 'Poster design tips:\n• Decide the one main message — it should read in 3 seconds from a distance.\n• Build a clear hierarchy: big headline → sub-line → details → logo/contact.\n• Use 2 fonts max and strong contrast (dark on light or light on dark).\n• Leave breathing space around the text; don\'t fill every corner.\n• For print, use CMYK at 300 DPI; for social, 1080 × 1350 px.',
      hi: 'Poster design tips:\n• Ek main message decide karo — door se 3 second me padhne aana chahiye.\n• Clear hierarchy banao: bada headline → sub-line → details → logo/contact.\n• Max 2 fonts aur strong contrast use karo (light par dark ya dark par light).\n• Text ke aas-paas khali jagah chhodo; har kona mat bharo.\n• Print ke liye CMYK 300 DPI; social ke liye 1080 × 1350 px.',
    },
  },
  {
    id: 'packaging-design',
    patterns: [/\bpackaging (?:design )?(?:tips|kaise|kese|guide|banau|banane)\b/, /\bhow to design packaging\b/, /\bstand up pouch\b|\bpouch design\b/],
    answer: {
      en: 'Packaging design basics:\n• Get the dieline from the vendor first and design on it (pouch, box or label).\n• Keep the brand clear on the front panel; ingredients/legal text on the back.\n• Leave 3 mm bleed and keep important content away from folds and seals.\n• Use CMYK, 300 DPI and check how colours print on the chosen material (foil, kraft, plastic).\n• Make a mockup to show the client before print.',
      hi: 'Packaging design basics:\n• Vendor se pehle dieline lo aur usi par design karo (pouch, box ya label).\n• Brand front panel par clear rakho; ingredients/legal text back par.\n• 3 mm bleed rakho aur important content folds aur seals se door rakho.\n• CMYK, 300 DPI use karo aur material (foil, kraft, plastic) par colours kaise print honge wo check karo.\n• Print se pehle client ko mockup dikhao.',
    },
  },
  {
    id: 'mockup-portfolio-short',
    patterns: [/\bdesign (?:me|mein) kya (?:kya|kuch) (?:hota|hain|hai|seekhna)\b/, /\bwhat do i need to learn (?:for|in) design\b/],
    answer: {
      en: 'To work as a graphic designer the core skills are: layout and typography, colour theory, logo/branding, print basics (CMYK, bleed, DPI), vector tools like CorelDRAW or Illustrator, and photo editing like Photoshop. Add one speciality — Parth\'s is CorelDRAW vector work and laser-cutting design — and build a real portfolio.',
      hi: 'Graphic designer ke roop me kaam karne ke liye core skills hain: layout aur typography, colour theory, logo/branding, print basics (CMYK, bleed, DPI), CorelDRAW ya Illustrator jaise vector tools, aur Photoshop jaisi photo editing. Ek speciality add karo — Parth ki speciality CorelDRAW vector work aur laser-cutting design hai — aur ek real portfolio banao.',
    },
  },

  /* ------------------------------ AI & technology ------------------------------ */
  {
    id: 'what-is-ai',
    patterns: [/\bwhat is (?:artificial intelligence|ai)\b/, /\bai kya (?:hai|hota hai|hoti)\b/, /\bartificial intelligence kya\b/, /\bdefine ai\b/, /\bai ka matlab\b/],
    answer: {
      en: 'AI (Artificial Intelligence) means computers doing tasks that normally need human intelligence — understanding language, recognising images, recommending content, answering questions. Narrow AI (like me, or a design tool that removes backgrounds) is built for specific tasks; it is not a conscious mind. It learns from data and can still make mistakes, so important details should always be confirmed.',
      hi: 'AI (Artificial Intelligence) ka matlab hai computers se aise kaam karwana jinke liye normally insaan ki samajh chahiye hoti hai — language samajhna, images pehchanna, content recommend karna, sawaalon ke jawab dena. Narrow AI (jaise main, ya background hatane wala design tool) specific kaam ke liye bana hota hai; ye koi conscious dimaag nahi hai. Ye data se seekhta hai aur galtiyan bhi kar sakta hai, isliye important details hamesha confirm karni chahiye.',
    },
  },
  {
    id: 'ai-vs-ml',
    patterns: [/\bai (?:vs|versus|aur|or) ml\b/, /\bmachine learning kya\b/, /\bwhat is machine learning\b/, /\bdeep learning kya\b/, /\bwhat is deep learning\b/, /\bneural network\b/],
    answer: {
      en: 'AI is the whole field of machines doing smart tasks. Machine Learning (ML) is one way to build AI: instead of coding every rule, you train a model on examples and it learns patterns from data. Deep Learning is ML using layered neural networks — the technology behind image generators, speech recognition and large language models.',
      hi: 'AI poora field hai jisme machines smart tasks karti hain. Machine Learning (ML) AI banane ka ek tareeka hai: har rule code karne ke bajaye model ko examples se train kiya jaata hai aur wo data se patterns seekhta hai. Deep Learning ML ka wo hissa hai jo layered neural networks use karta hai — image generators, speech recognition aur large language models isi par bane hain.',
    },
  },
  {
    id: 'what-is-llm-prompt',
    patterns: [/\bwhat is (?:an? )?(?:llm|large language model)\b/, /\bllm kya\b/, /\bwhat is (?:a )?prompt\b/, /\bprompt kya (?:hai|hota)\b/, /\bwhat is prompt engineering\b/, /\bprompt (?:kaise )?(?:likh|likhe|write)\b/],
    answer: {
      en: 'A Large Language Model (LLM) is an AI trained on huge amounts of text to predict and generate language. A prompt is the instruction you give it. Good prompts are specific: say who it is for, the goal, the format, the length and any must-have details — for example: "Write 3 short Instagram captions for a Surat coffee shop, friendly tone, max 20 words."',
      hi: 'Large Language Model (LLM) ek AI hai jo bahut saara text padhkar language predict aur generate karta hai. Prompt wo instruction hai jo aap use dete ho. Accha prompt specific hota hai: kiske liye hai, goal kya hai, format, length aur must-have details likho — jaise: "Surat ke ek coffee shop ke liye 3 short Instagram captions likho, friendly tone, max 20 words."',
    },
  },
  {
    id: 'ai-for-design',
    patterns: [/\bai (?:tools?|use|se|ke liye|for|in|design)\b.*\b(?:design|designer|logo|photo|content)\b/, /\bhow (?:can|do) (?:i|we|you) use ai (?:for|in) (?:design|graphic)\b/, /\bbest ai tools\b.*\bdesign/, /\bai (?:se|se kaise) (?:design|logo|post)\b/],
    answer: {
      en: 'Practical ways designers use AI:\n• Ideas and variation: generate concept directions, then redraw the final in vector.\n• Fast cleanup: background removal, upscaling, photo retouching.\n• Copywriting: captions, taglines, client emails.\n• Mockups and presentation: quick scene backgrounds and mock templates.\n• Learning: ask for explanations, critiques and checklists.\nAlways keep final logos and print files hand-built as clean vector — AI output is a starting point, not a finished brand asset.',
      hi: 'Designer AI ko practically aise use karte hain:\n• Ideas aur variation: concept directions generate karo, phir final ko vector me redraw karo.\n• Fast cleanup: background removal, upscaling, photo retouching.\n• Copywriting: captions, taglines, client emails.\n• Mockups aur presentation: quick scene backgrounds aur mock templates.\n• Learning: explanations, critiques aur checklists maango.\nFinal logo aur print files hamesha clean vector me haath se banao — AI output starting point hai, finished brand asset nahi.',
    },
  },
  {
    id: 'how-ai-learns',
    patterns: [/\bhow (?:does|do) (?:ai|machines?|computers?) learn\b/, /\bai kaise seekhta\b/, /\bhow ai works\b/, /\bai kaise kaam karta\b/],
    answer: {
      en: 'Most modern AI learns from examples: it is shown lots of data (text, images, audio), makes a guess, is told how wrong it was, and adjusts its internal numbers a little. After many rounds it gets good at the task. That is why it can sound confident and still be wrong — it predicts likely answers rather than looking things up.',
      hi: 'Zyadatar modern AI examples se seekhta hai: use bahut data (text, images, audio) dikhaya jaata hai, wo guess karta hai, usse bataya jaata hai wo kitna galat tha, aur wo apne internal numbers thoda adjust karta hai. Bahut rounds ke baad wo task me accha ho jaata hai. Isliye wo confident lagte hue bhi galat ho sakta hai — wo jawab look-up nahi karta, likely answer predict karta hai.',
    },
  },
  {
    id: 'ai-coding',
    patterns: [/\b(?:ai|chatgpt|gpt|llm) (?:se|se kaise|use karke) (?:code|program|website|app)\b/, /\bcan ai (?:write|make|build) (?:code|apps?|websites?)\b/, /\bai (?:for|in) coding\b/, /\bhow to use ai (?:for|in) (?:coding|programming)\b/],
    answer: {
      en: 'Yes, AI can help a lot with coding — writing snippets, explaining errors, suggesting structure and reviewing code. It works best when you give it the goal, the language/framework, the error message and a small example. Always run and test the code yourself and never paste keys or private data into a prompt.',
      hi: 'Haan, AI coding me bahut help karta hai — snippets likhna, errors samjhana, structure suggest karna aur code review. Ye sabse accha kaam karta hai jab aap goal, language/framework, error message aur chhota example dete ho. Code ko khud run aur test karo aur keys ya private data prompt me kabhi mat daalo.',
    },
  },
  {
    id: 'what-is-internet',
    patterns: [/\bwhat is (?:the )?internet\b/, /\binternet kya (?:hai|hota)\b/, /\bhow does (?:the )?internet work\b/, /\binternet kaise kaam karta\b/],
    answer: {
      en: 'The internet is a huge network of computers connected together. Data travels in small packets, gets routed through many machines and is reassembled at the destination. Websites are files on servers; your browser asks for them by URL and draws them on screen. Wi-Fi and mobile data are just ways to reach that network.',
      hi: 'Internet computers ka ek bada network hai jo aapas me jude hote hain. Data chhote packets me travel karta hai, bahut machines se hokar route hota hai aur destination par wapas jod diya jaata hai. Websites servers par files hoti hain; aapka browser URL se unhe maangta hai aur screen par dikhata hai. Wi-Fi aur mobile data sirf us network tak pahunchne ke tareeke hain.',
    },
  },
  {
    id: 'what-is-computer',
    patterns: [/\bwhat is (?:a )?computer\b/, /\bcomputer kya (?:hai|hota)\b/, /\bwhat is (?:an? )?(?:cpu|ram|ssd|hard disk|operating system)\b/, /\bcpu kya hai\b/],
    answer: {
      en: 'A computer is a machine that takes input, processes it and gives output. The CPU is its brain (does calculations), RAM is short-term memory (fast, clears on shutdown), storage (SSD/HDD) keeps files permanently, and the operating system (Windows, macOS, Linux, Android) lets apps run and manages everything.',
      hi: 'Computer ek machine hai jo input leti hai, process karti hai aur output deti hai. CPU iska dimaag hai (calculations karta hai), RAM short-term memory hai (fast, shutdown par clear ho jaati hai), storage (SSD/HDD) files permanently rakhta hai, aur operating system (Windows, macOS, Linux, Android) apps chalata hai aur sab sambhalta hai.',
    },
  },
  {
    id: 'what-is-software',
    patterns: [/\bwhat is (?:a )?software\b/, /\bsoftware kya (?:hai|hota)\b/, /\bwhat is (?:an? )?(?:app|application|program)\b/, /\bapp kya (?:hai|hota)\b/],
    answer: {
      en: 'Software is a set of instructions (code) that tells a computer what to do. Apps, websites, games and operating systems are all software. Hardware is the physical part (screen, keyboard, chip) — software runs on hardware.',
      hi: 'Software instructions (code) ka set hai jo computer ko batata hai kya karna hai. Apps, websites, games aur operating systems sab software hain. Hardware physical part hai (screen, keyboard, chip) — software hardware par chalta hai.',
    },
  },
  {
    id: 'cyber-safety',
    patterns: [/\b(?:online )?safety tips\b/, /\bhow to (?:stay safe|be safe) online\b/, /\bstrong password\b/, /\bpassword kaise\b/, /\bhack(?:ing)? se kaise bache\b/, /\bphishing\b/],
    answer: {
      en: 'Online safety basics:\n• Use long unique passwords (12+ characters) and a password manager.\n• Turn on two-factor authentication on email, Instagram and banking.\n• Never share OTPs, passwords or card details — no real support team asks for them.\n• Check links before tapping; type the website address yourself for banks.\n• Keep your phone and apps updated, and log out on public devices.',
      hi: 'Online safety basics:\n• Lambe unique passwords (12+ characters) use karo aur password manager rakho.\n• Email, Instagram aur banking par two-factor authentication on karo.\n• OTP, password ya card details kabhi share mat karo — koi real support team inhe nahi maangti.\n• Tap karne se pehle links check karo; bank ke liye website address khud type karo.\n• Phone aur apps updated rakho, aur public devices par logout karo.',
    },
  },

  /* ------------------------------ Coding ------------------------------ */
  {
    id: 'what-is-coding',
    patterns: [/\bwhat is (?:coding|programming)\b/, /\bcoding kya (?:hai|hota)\b/, /\bprogramming kya (?:hai|hota)\b/, /\bhow does coding work\b/],
    answer: {
      en: 'Coding (programming) is writing step-by-step instructions in a language a computer understands, like Python, JavaScript or C++. You use it to build websites, apps, games and automations. You do not need to be a maths genius — logic, patience and practice matter most.',
      hi: 'Coding (programming) ka matlab hai computer ki samajh me aane wali language me step-by-step instructions likhna, jaise Python, JavaScript ya C++. Isse websites, apps, games aur automations banti hain. Maths ka genius hona zaroori nahi — logic, patience aur practice sabse zyada matter karte hain.',
    },
  },
  {
    id: 'coding-for-designers',
    patterns: [/\b(?:coding|code|programming|web development)\b.*\b(?:designer|design|graphic)\b/, /\bdesigner (?:ko|ke liye) (?:coding|code|programming)\b/, /\bshould (?:i|a designer) learn (?:to )?code\b/],
    answer: {
      en: 'For a graphic designer, basic coding is a big bonus: HTML/CSS helps you turn mockups into real pages and understand what developers need, and JavaScript adds interactivity. You do not need advanced programming — start with HTML and CSS (a few weeks), make one simple page, then decide if you want more.',
      hi: 'Graphic designer ke liye basic coding bada bonus hai: HTML/CSS se mockups ko real pages me badalna aur developers ki zaroorat samajhna aasan hota hai, aur JavaScript interactivity deta hai. Advanced programming zaroori nahi — HTML aur CSS se start karo (kuch hafte), ek simple page banao, phir decide karo aage badhna hai ya nahi.',
    },
  },
  {
    id: 'html-css-js',
    patterns: [/\bhtml (?:aur|and|vs|ke saath) css\b/, /\bhtml css javascript\b/, /\bwhat is (?:html|css|javascript)\b/, /\b(?:html|css|javascript) kya (?:hai|kaam|karta)\b/],
    tokensAny: ['html', 'css', 'javascript'],
    answer: {
      en: 'Think of a website like a body: HTML is the skeleton (text, headings, images, links), CSS is the look (colours, fonts, layout, animation), and JavaScript is the behaviour (clicks, sliders, live updates, fetching data). Learn in that order — HTML → CSS → JavaScript. Free practice: freeCodeCamp, MDN docs and building a small page of your own.',
      hi: 'Website ko body ki tarah socho: HTML skeleton hai (text, headings, images, links), CSS look hai (colours, fonts, layout, animation), aur JavaScript behaviour hai (clicks, sliders, live updates, data fetch). Isi order me seekho — HTML → CSS → JavaScript. Free practice: freeCodeCamp, MDN docs aur apna ek chhota page banana.',
    },
  },
  {
    id: 'python',
    patterns: [/\bwhat is python\b/, /\bpython kya (?:hai|hota)\b/, /\blearn python\b/, /\bpython (?:kaise|kese) (?:seekh|sikh)\b/, /\bpython (?:seekhna|sikhna)\b/],
    answer: {
      en: 'Python is a beginner-friendly programming language known for clean, readable code. It is used in automation, data analysis, AI and web backends. A good start: basics (variables, if/else, loops, functions) → small projects (calculator, file renamer, simple bot) → pick a direction like data or AI. Free: python.org tutorial, freeCodeCamp and CS50P.',
      hi: 'Python ek beginner-friendly programming language hai jo clean, readable code ke liye jaani jaati hai. Iska use automation, data analysis, AI aur web backends me hota hai. Accha start: basics (variables, if/else, loops, functions) → chhote projects (calculator, file renamer, simple bot) → phir data ya AI jaise ek direction choose karo. Free: python.org tutorial, freeCodeCamp aur CS50P.',
    },
  },
  {
    id: 'learn-coding',
    patterns: [/\bhow to (?:learn|start) (?:coding|programming)\b/, /\b(?:coding|programming) (?:kaise|kese) (?:seekhe?|sikhe?|start)\b/, /\bfrom where to (?:learn|start) coding\b/, /\bcoding (?:seekhne|sikhne|sikha?o?|seekhna|sikhna) ka\b/, /\bbest (?:way|language) to learn coding\b/, /\bwhich (?:language|programming language) (?:should i|to) learn\b/, /\b(?:mujhe|muje|hume|hamein|mujhko) (?:coding|programming|code) (?:sikhao|sikhaao|sikhao|sikha|seekhai?o|seekhni|sikhni|seekhna|sikhna)\b/, /\b(?:coding|programming) (?:seekhni|sikhni) hai\b/],
    answer: {
      en: 'A simple roadmap to start coding:\n1. Pick one beginner language — Python (automation, AI) or JavaScript (websites).\n2. Learn the basics for 2–3 weeks: variables, conditions, loops, functions, lists.\n3. Build tiny projects every week (to-do list, calculator, a simple web page).\n4. Learn Git basics and search errors smartly (error message + "why").\n5. Once comfortable, pick a path — web, app, data or AI — and go deeper.\nPractice beats tutorials: 30–45 minutes daily with real small projects works faster than watching hours of videos.',
      hi: 'Coding start karne ka simple roadmap:\n1. Ek beginner language chuno — Python (automation, AI) ya JavaScript (websites).\n2. 2–3 hafte basics seekho: variables, conditions, loops, functions, lists.\n3. Har hafte chhote projects banao (to-do list, calculator, ek simple web page).\n4. Git basics aur errors ko smartly search karna seekho (error message + "why").\n5. Comfortable hone ke baad ek path chuno — web, app, data ya AI — aur usme aage badho.\nPractice tutorials se jeetati hai: roz 30–45 minute real chhote projects ke saath, ghanton videos dekhne se jaldi result deta hai.',
    },
  },
  {
    id: 'web-dev-roadmap',
    patterns: [/\b(?:web|website|frontend|front end|full stack) (?:development )?(?:roadmap|kaise seekh|kese seekh|seekhna|kaise banaye?|banane ka)\b/, /\bhow to (?:become|be) (?:a )?(?:web developer|front ?end developer)\b/, /\bhow to (?:make|build) (?:a )?website\b/, /\bwebsite kaise ban(?:aye?|aaye?|au)\b/],
    answer: {
      en: 'Web development path:\n1. HTML + CSS (structure and styling) — build 2–3 basic pages.\n2. JavaScript basics — buttons, forms, fetch data from an API.\n3. A framework like React (or plain JS first for small projects).\n4. Git + GitHub for saving and sharing code.\n5. Backend basics: Node.js or Python with a database (SQL/MongoDB) and REST APIs.\n6. Deploy on Vercel/Netlify/GitHub Pages and keep a portfolio of live links.',
      hi: 'Web development ka path:\n1. HTML + CSS (structure aur styling) — 2–3 basic pages banao.\n2. JavaScript basics — buttons, forms, API se data fetch karna.\n3. React jaise framework (ya chhote projects ke liye pehle plain JS).\n4. Code save aur share karne ke liye Git + GitHub.\n5. Backend basics: Node.js ya Python, database (SQL/MongoDB) aur REST APIs ke saath.\n6. Vercel/Netlify/GitHub Pages par deploy karo aur live links ka portfolio rakho.',
    },
  },
  {
    id: 'app-dev',
    patterns: [/\b(?:app|android|mobile app|ios) (?:development|banana|banane|kaise banaye?|kaise banau)\b/, /\bhow to (?:make|build|develop) (?:an? )?(?:android|mobile|ios )?app\b/, /\bapp banane ka\b/],
    answer: {
      en: 'To build an app, pick a path: cross-platform with Flutter or React Native (one codebase for Android + iOS), or native Android with Kotlin. Learn the basics of your language first, then build small apps: a to-do app, a calculator, a notes app. Publish on Play Store requires a developer account (one-time fee) and a privacy policy.',
      hi: 'App banane ke liye ek path chuno: Flutter ya React Native se cross-platform (Android + iOS ke liye ek codebase), ya Kotlin se native Android. Pehle apni language ke basics seekho, phir chhote apps banao: to-do app, calculator, notes app. Play Store par publish karne ke liye developer account (one-time fee) aur privacy policy chahiye hoti hai.',
    },
  },
  {
    id: 'what-is-api',
    patterns: [/\bwhat is (?:an? )?api\b/, /\bapi kya (?:hai|hota)\b/, /\bhow (?:do|does) apis? work\b/, /\bapi kaise kaam\b/],
    answer: {
      en: 'An API is a set of rules that lets one program request data or actions from another program. Example: a weather website does not own satellites — it calls a weather API and shows the result. APIs usually speak in JSON over HTTPS, and most need an API key for access.',
      hi: 'API rules ka set hai jo ek program ko dusre program se data ya action maangne deta hai. Example: weather website satellites nahi rakhti — wo ek weather API call karti hai aur result dikhati hai. APIs aam taur par HTTPS par JSON me baat karti hain, aur zyadatar ko access ke liye API key chahiye hoti hai.',
    },
  },
  {
    id: 'what-is-json',
    patterns: [/\bwhat is json\b/, /\bjson kya\b/, /\bwhat is (?:an? )?(?:database|sql|sql vs nosql)\b/, /\bdatabase kya\b/],
    answer: {
      en: 'JSON is a simple text format for data — key-value pairs like {"name": "Parth", "city": "Surat"}. It is the usual way apps and APIs exchange data. A database is an organised store of data that apps can search and update — SQL databases (MySQL, Postgres) use tables; NoSQL ones (MongoDB) store flexible documents like JSON.',
      hi: 'JSON data ka simple text format hai — key-value pairs jaise {"name": "Parth", "city": "Surat"}. Apps aur APIs aam taur par aise hi data exchange karte hain. Database data ka organised store hai jise apps search aur update kar sakti hain — SQL databases (MySQL, Postgres) tables use karte hain; NoSQL (MongoDB) JSON jaise flexible documents rakhte hain.',
    },
  },

  /* ------------------------------ Content creation ------------------------------ */
  {
    id: 'start-instagram',
    patterns: [/\bhow to (?:start|grow|increase) (?:an? )?instagram\b/, /\binstagram (?:page|account|profile) (?:kaise|kese) (?:start|banaye?|banau|grow)\b/, /\binstagram growth\b/, /\bsocial media (?:page|account) (?:kaise|grow)\b/],
    answer: {
      en: 'To start and grow an Instagram page:\n1. Pick one clear niche and write a simple bio (who you help + call to action).\n2. Post consistently — 3–4 reels/posts a week beat one post a month.\n3. Use a repeatable design style (2–3 templates, same fonts and colours).\n4. Hooks in the first 2 seconds; clear captions; 3–5 relevant hashtags.\n5. Reply to comments/DMs quickly — engagement pushes reach.\n6. Track what works weekly and double down on it.',
      hi: 'Instagram page start aur grow karne ke liye:\n1. Ek clear niche chuno aur simple bio likho (aap kiske help karte ho + call to action).\n2. Consistent post karo — hafte me 3–4 reels/posts, mahine me ek post se behtar.\n3. Repeatable design style rakho (2–3 templates, same fonts aur colours).\n4. Pehle 2 second me hook; clear captions; 3–5 relevant hashtags.\n5. Comments/DMs ka jaldi jawab do — engagement reach badhati hai.\n6. Har hafte dekho kya kaam kar raha hai aur usi par focus badhao.',
    },
  },
  {
    id: 'content-ideas',
    patterns: [/\bcontent (?:ideas?|plan|calendar|strategy)\b/, /\bwhat (?:should i|to) post\b/, /\breels? ideas?\b/, /\binstagram (?:par|pe) kya (?:post|dal)\b/, /\bwhat to post on instagram\b/],
    answer: {
      en: 'Content ideas that work for almost any creator or brand:\n• Behind the scenes (process, before/after designs).\n• Tips and how-tos in your niche (short and specific).\n• Case studies: problem → design → result.\n• Trends/audio with your own twist.\n• Client work and testimonials.\n• Personal story or lessons learned.\nFor a weekly plan: 2 reels, 1 carousel (tips or case study), 1 quote/poster. Batch-create on one day, then post through the week.',
      hi: 'Content ideas jo lagbhag har creator ya brand ke liye kaam karte hain:\n• Behind the scenes (process, before/after designs).\n• Apne niche ke tips aur how-tos (chhote aur specific).\n• Case studies: problem → design → result.\n• Trends/audio apne twist ke saath.\n• Client work aur testimonials.\n• Personal story ya lessons.\nWeekly plan ke liye: 2 reels, 1 carousel (tips ya case study), 1 quote/poster. Ek din me batch bana lo, phir hafte bhar post karo.',
    },
  },
  {
    id: 'hashtags-captions',
    patterns: [/\bhashtags?\b/, /\bcaptions?\b/, /\bhow to write (?:a )?caption\b/, /\bseo\b/],
    answer: {
      en: 'Captions and hashtags:\n• Caption formula: hook line → one useful point or story → call to action ("Save this", "Comment LOGO", "DM for a quote").\n• Keep captions short for reels, slightly longer for carousels/case studies.\n• Use 3–6 hashtags that match the post topic (big + medium + niche sizes); generic tags like #love do nothing.\n• On YouTube/Google, the same idea is SEO: clear title with the main keyword, a descriptive first line and honest tags.',
      hi: 'Captions aur hashtags:\n• Caption formula: hook line → ek useful point ya story → call to action ("Save this", "Comment \'LOGO\'", "DM for a quote").\n• Reels ke liye caption chhota, carousels/case studies ke liye thoda lamba rakho.\n• 3–6 hashtags jo post ke topic se match karein (bade + medium + niche sizes); #love jaise generic tags kuch nahi karte.\n• YouTube/Google par wahi idea SEO hai: main keyword ke saath clear title, first line descriptive aur honest tags.',
    },
  },
  {
    id: 'youtube',
    patterns: [/\byoutube (?:channel|video|growth|start|tips|shorts)\b/, /\bhow to (?:start|grow) (?:a )?youtube\b/, /\byoutube video kaise\b/],
    answer: {
      en: 'Starting YouTube without burning out:\n• Pick a topic you can make 20+ videos about; one clear promise per channel.\n• Title + thumbnail are 80% of the click — test 3 thumbnail ideas.\n• First 30 seconds: state the value fast, no long intro.\n• Upload consistently (weekly or 2×/month) and use Shorts to bring new viewers.\n• Study your analytics: which video kept people watching, and repeat that format.',
      hi: 'YouTube bina thake start karne ke liye:\n• Aisa topic chuno jispar aap 20+ videos bana sako; channel ka ek clear promise rakho.\n• Click ka 80% title + thumbnail hota hai — 3 thumbnail ideas test karo.\n• Pehle 30 second me value batao, lamba intro nahi.\n• Consistently upload karo (weekly ya 2×/month) aur Shorts se naye viewers laao.\n• Analytics dekho: kaunsi video ne logon ko dekhte rakha, wahi format repeat karo.',
    },
  },

  /* ------------------------------ Learning & career ------------------------------ */
  {
    id: 'learn-graphic-design',
    patterns: [/\bhow to (?:learn|start|become) (?:a )?graphic design(?:er|ing)?\b/, /\bgraphic design(?:ing)? (?:kaise|kese) (?:seekh|sikh|start)\b/, /\bgraphic design(?:ing)? (?:seekhne|sikhne|ka career|roadmap)\b/, /\bdesign (?:kaise|kese) (?:seekh|sikh)\b/, /\bdesigner kaise bane?\b/],
    answer: {
      en: 'Roadmap to learn graphic design (practical version):\n1. Fundamentals (2–4 weeks): layout, typography, colour theory, composition.\n2. Tools: CorelDRAW or Illustrator for vector work + Photoshop for photo editing and mockups.\n3. Daily practice: recreate a poster/logo you like every other day; try 1-hour design challenges.\n4. Learn print basics: CMYK, bleed, resolution, prepress.\n5. Build a portfolio with 6–10 real or concept projects and show your process.\n6. Get feedback (design communities, seniors) and take on small real projects — even free or low-cost early on — to learn client handling.',
      hi: 'Graphic design seekhne ka practical roadmap:\n1. Fundamentals (2–4 hafte): layout, typography, colour theory, composition.\n2. Tools: vector kaam ke liye CorelDRAW ya Illustrator + photo editing aur mockups ke liye Photoshop.\n3. Daily practice: har doosre din koi accha poster/logo recreate karo; 1-hour design challenges karo.\n4. Print basics seekho: CMYK, bleed, resolution, prepress.\n5. 6–10 real ya concept projects ke saath portfolio banao aur apna process dikhao.\n6. Feedback lo (design communities, seniors) aur chhote real projects lo — shuru me free ya low-cost bhi chalega — taaki client handling seekh sako.',
    },
  },
  {
    id: 'design-career',
    patterns: [/\b(?:graphic )?design(?:er|ing)? (?:career|future|scope|salary|job|as a career)\b/, /\bcareer in (?:graphic )?design\b/, /\bdesign (?:me|mein) career\b/, /\bdesigner ki salary\b/, /\bsalary of (?:a )?graphic designer\b/],
    answer: {
      en: 'Graphic design is a practical career with several paths: in-house designer at a company or studio, freelance, agency work, packaging/print prepress, social media creative, or a speciality like laser-cutting/CNC vector design. Early-career salaries depend a lot on city, portfolio and skills — I should not guess numbers. What raises pay fastest: a strong portfolio, speed + reliability, print-production knowledge and one clear speciality.',
      hi: 'Graphic design ek practical career hai jisme kai paths hain: company ya studio me in-house designer, freelance, agency work, packaging/print prepress, social media creative, ya laser-cutting/CNC vector design jaisi speciality. Shuruati salary city, portfolio aur skills par bahut depend karti hai — main numbers guess nahi karunga. Pay sabse jaldi badhate hain: strong portfolio, speed + reliability, print-production knowledge aur ek clear speciality.',
    },
  },
  {
    id: 'freelancing',
    patterns: [/\bfreelanc(?:e|ing)\b/, /\bhow to (?:get|find) clients?\b/, /\bclients? (?:kaise|kese) (?:mile|milte|laa|laye)\b/, /\bkaam kaise milega\b/, /\bhow to price (?:my|your) (?:design|work|service)\b/, /\bapna (?:design )?(?:kaam|business) (?:kaise )?(?:start|shuru)\b/],
    answer: {
      en: 'Getting design clients (works for most freelancers):\n• Pick one clear service and one type of client (e.g. "logo + packaging for local food brands").\n• Put 6–10 real/redesign projects in a simple portfolio with contact info.\n• Show your face and process on Instagram/LinkedIn; post work regularly.\n• DM 5–10 relevant local businesses a week with a specific idea, not a copy-paste pitch.\n• Start with clear scope, 50% advance, a simple written brief and 2 revision rounds.\n• Ask happy clients for a review and referrals.',
      hi: 'Design clients laane ke liye (zyadatar freelancers ke liye kaam karta hai):\n• Ek clear service aur ek type ke client chuno (jaise "local food brands ke liye logo + packaging").\n• Simple portfolio me 6–10 real/redesign projects contact info ke saath rakho.\n• Instagram/LinkedIn par apna chehra aur process dikhao; regular kaam post karo.\n• Har hafte 5–10 relevant local businesses ko specific idea ke saath DM karo, copy-paste pitch nahi.\n• Clear scope, 50% advance, simple written brief aur 2 revision rounds se shuru karo.\n• Khush clients se review aur referrals maango.',
    },
  },
  {
    id: 'study-plan',
    patterns: [/\b(?:study|learning|practice) (?:plan|schedule|routine|tips|kaise)\b/, /\bhow to (?:study|learn|remember) (?:better|effectively|fast|anything)\b/, /\bkaise padhe?\b/, /\bconcentration\b|\bfocus (?:kaise|tips)\b/],
    answer: {
      en: 'A study/learning system that actually sticks:\n• Active recall: close the book and write what you remember, then check.\n• Spaced repetition: revise after 1 day, 3 days, 7 days, 30 days.\n• Pomodoro: 25 minutes focused, 5 minutes break; 4 rounds then a longer break.\n• Practice > reading: solve or build something every session.\n• Phone in another room while studying — willpower loses to easy access.\n• One topic at a time, and sleep properly: memory forms during sleep.',
      hi: 'Study/learning ka system jo sach me yaad rehta hai:\n• Active recall: kitab band karke yaad se likho, phir check karo.\n• Spaced repetition: 1 din, 3 din, 7 din, 30 din baad revise karo.\n• Pomodoro: 25 minute focus, 5 minute break; 4 rounds ke baad lamba break.\n• Practice > reading: har session me kuch solve karo ya banao.\n• Study ke waqt phone dusre kamre me — willpower aasan access se haar jaati hai.\n• Ek baar me ek topic, aur sahi se so lo: memory neend me banti hai.',
    },
  },
  {
    id: 'time-management',
    patterns: [/\btime management\b/, /\b(?:productiv(?:ity|e)|time) (?:kaise|kese|tips|badhaye?|waste)\b/, /\bhow to (?:manage time|stop procrastinating|avoid distraction|be productive)\b/, /\bprocrastination\b/],
    answer: {
      en: 'Productivity without apps: \n• Write tomorrow\'s top 3 tasks tonight — not 20, just 3.\n• Start with a 5-minute version of the task to beat procrastination (starting is the hard part).\n• Batch similar work (all designs, all replies) and protect 1–2 deep-work blocks.\n• Use urgent vs important to decide what actually matters today.\n• End the day by noting what got done, then shut the laptop — rest is part of the work.',
      hi: 'Productivity bina apps ke:\n• Aaj raat hi kal ke top 3 tasks likho — 20 nahi, sirf 3.\n• Procrastination todne ke liye task ka 5-minute version se shuru karo (shuru karna hi mushkil hissa hai).\n• Milte-julte kaam ek saath karo (saare designs, saare replies) aur 1–2 deep-work blocks protect karo.\n• Aaj kya really matter karta hai ye decide karne ke liye urgent vs important use karo.\n• Din khatam hone par note karo kya ho gaya, phir laptop band karo — rest bhi kaam ka hissa hai.',
    },
  },
  {
    id: 'interview-resume',
    patterns: [/\b(?:job )?interview\b/, /\bresume\b.*\b(?:tips|kaise|banao|make|write|improve)\b/, /\bhow to (?:prepare (?:for )?(?:an? )?interview|make (?:a )?resume)\b/, /\bresume kaise\b/, /\binterview (?:ki )?(?:taiyari|tips)\b/],
    answer: {
      en: 'Resume + interview quick tips:\nResume: one page, your name and contact on top, a short line about your role, then experience with results, skills/tools, education and a portfolio link. For designers always attach the portfolio and keep the resume itself neatly designed.\nInterview: research the company, prepare 2–3 project stories (problem → what you did → result), be ready to explain your tools/skills honestly, and ask 1–2 good questions at the end.',
      hi: 'Resume + interview quick tips:\nResume: ek page, upar naam aur contact, chhota line aapke role ke baare me, phir experience results ke saath, skills/tools, education aur portfolio link. Designer hamesha portfolio attach kare aur resume khud bhi neat design kare.\nInterview: company research karo, 2–3 project stories taiyar rakho (problem → aapne kya kiya → result), apne tools/skills honestly explain karne ke liye ready raho, aur end me 1–2 accha sawaal poochho.',
    },
  },

  /* ------------------------------ Problem solving & soft skills ------------------------------ */
  {
    id: 'no-ideas-creativity',
    patterns: [/\b(?:no ideas?|creative block|designer'?s block|idea nahi|dimag nahi)\b/, /\bhow to (?:get|find) (?:new )?(?:ideas?|inspiration)\b/, /\bcreative block\b/, /\bcreativity (?:kaise|badhaye|badhau)\b/],
    answer: {
      en: 'When ideas dry up:\n• Collect references first (Pinterest, Behance, Dribbble, packaging at a local shop) — look at 20–30, then close them.\n• Change the constraint: design it only in black & white, or as a 1-colour stamp.\n• Sketch 10 tiny roughs fast; bad ideas make room for good ones.\n• Step away for 10 minutes — walk or shower; the brain solves it in the background.\n• Combine two references that you did not see together anywhere else.',
      hi: 'Jab ideas khatam ho jaate hain:\n• Pehle references collect karo (Pinterest, Behance, Dribbble, local shop ki packaging) — 20–30 dekho, phir band karo.\n• Constraint badlo: sirf black & white me banao, ya ek 1-colour stamp ki tarah.\n• 10 chhote-chhote rough fast sketch karo; bure ideas acchon ke liye jagah banate hain.\n• 10 minute door jao — walk ya shower; dimaag background me solve kar leta hai.\n• Do aise references milao jo kahin saath me nahi dekhe.',
    },
  },
  {
    id: 'difficult-client',
    patterns: [/\b(?:difficult|angry|rude) (?:client|customer)\b/, /\bclient (?:khush nahi|naraz|gussa|disagree|reject)\b/, /\bclient (?:ne|ne kya) (?:reject|mana)\b/, /\bhow to (?:handle|deal with|talk to) (?:a )?(?:difficult|angry|confused) client\b/, /\bclient feedback kaise\b/],
    answer: {
      en: 'Handling a difficult client or feedback:\n• Stay calm and thank them for the feedback — never argue on the spot.\n• Ask exactly what feels wrong (colour, font, layout, message?) and what they expected.\n• Restate the goal from the original brief; if the request is outside it, politely explain it is extra scope and quote for it.\n• Show 2 clear options instead of endless small changes.\n• Keep everything in writing (chat/email) so both sides agree on what was asked.',
      hi: 'Difficult client ya feedback sambhalne ke liye:\n• Shanti rakho aur feedback ke liye thanks bolo — turant argue mat karo.\n• Exactly poochho kya galat lag raha hai (colour, font, layout, message?) aur unka expectation kya tha.\n• Original brief se goal dobara batao; agar request uske bahar hai to politely bolo ye extra scope hai aur uski quote do.\n• Endless chhote changes ke bajaye 2 clear options dikhao.\n• Sab kuch likhit me rakho (chat/email) taaki dono ka agreement clear rahe.',
    },
  },
  {
    id: 'deadline-missed',
    patterns: [/\bmissed (?:a |the )?deadline\b/, /\bdeadline miss\b/, /\bdeadline (?:miss|late) ho (?:gaya|gayi)\b/, /\b(?:late|delay) ho (?:gaya|gayi)\b.*\b(?:kaam|project|delivery)\b/, /\brunning late\b/],
    answer: {
      en: 'If a deadline is slipping: tell the client early — before they have to ask. Give a short honest reason, a new exact date you can actually hit, and what you will deliver first. Offer a partial delivery if possible. Early communication protects trust far more than silence, and always plan a buffer day in your estimates.',
      hi: 'Agar deadline slip ho rahi hai: client ko pehle hi bata do — unke poochhne se pehle. Chhota honest reason, naya exact date jo aap sach me de sako, aur pehle kya deliver karoge wo batao. Ho sake to partial delivery offer karo. Chup rehne se zyada trust jaldi bachta hai, aur estimates me hamesha ek buffer din rakho.',
    },
  },
  {
    id: 'confidence-motivation',
    patterns: [/\b(?:motivat(?:e|ion)|inspire|inspiration|confidence|demotivated|feeling low|sad|stress|anxiety)\b/, /\bmann nahi kar raha\b/, /\bkuch accha nahi lag raha\b/, /\bhow to (?:stay motivated|be confident|deal with stress)\b/, /\bhimmat\b/],
    answer: {
      en: 'A few things that genuinely help when motivation is low: make the task smaller until it feels easy (5 minutes of sketching counts), remember that skill grows from reps not mood, and compare today\'s work with your own last month — not with someone else\'s highlight reel. For stress, write the worry down and split it into what you can control and what you cannot. If it feels heavy for many days, talking to a trusted person or a professional is a strong move, not a weak one.',
      hi: 'Jab motivation low ho to ye cheezein sach me help karti hain: task ko itna chhota karo ki aasan lage (5 minute sketching bhi count hai), yaad rakho skill mood se nahi reps se badhti hai, aur aaj ke kaam ko apne pichhle mahine se compare karo — kisi aur ke highlight reel se nahi. Stress ke liye worry ko likho aur usme jo aap control kar sakte ho aur jo nahi, alag karo. Agar kai dinon tak bhaari lage to kisi trusted insaan ya professional se baat karna taqat ki baat hai, kamzori nahi.',
    },
  },
  {
    id: 'decision-help',
    patterns: [/\b(?:confused|dilemma|stuck|which one|what should i)\b.*\b(?:choose|do|pick|decide|select)\b/, /\bhelp me (?:decide|choose)\b/, /\bkaunsa (?:choose|chunu|select)\b.*\b(?:ya|or)\b/, /\bshould i (?:do|take|choose|pick|go)\b/],
    answer: {
      en: 'To decide between options: write each option with its best and worst outcome, check which one matches your goal in 6–12 months, see if there is a cheap test version of the risky option, and set a decision deadline. If it is reversible and low-cost, just try it. Tell me your two options and the goal — I can help compare them.',
      hi: 'Options ke beech decide karne ke liye: har option ka best aur worst outcome likho, dekho kaunsa aapke 6–12 mahine ke goal se match karta hai, risky option ka koi sasta test version hai kya dekho, aur decision ka deadline set karo. Agar cheez reversible aur low-cost hai to bas try karo. Apne do options aur goal batao — main compare karne me help kar sakta hoon.',
    },
  },


  /* ------------------------------ Panther + AI/extra skills ------------------------------ */
  {
    id: 'panther-ai-extra',
    patterns: [
      /\b(?:does|do) (?:parth|panther|he) (?:know|use|work with|like) (?:ai|artificial intelligence|chatgpt|technology)\b/,
      /\bis (?:parth|panther|he) (?:a )?tech(?:[- ]savvy)?\b/,
      /\b(?:parth|panther|he) (?:ai|artificial intelligence|tech)\b.*\b(?:jaanta|aata|use|kaam|karta)\b/,
      /\bextra skills\b|\bother skills\b|\bbesides (?:design|graphic design)\b|\bapart from (?:design|graphic design)\b/,
      /\b(?:parth|panther) (?:ke|ki) (?:extra|dusri|dusre) skills\b/,
    ],
    answer: {
      en: 'Yes! Besides graphic design, Panther\'s Extra Skills on the site are:\n• AI Knowledge — he built Jr.Panther AI, his own assistant that knows his design work, skills and experience.\n• AI Development — building and experimenting with AI tools, assistants and workflow automations.\n• Content Creator — designing short-form reels and ready-to-post social creatives with AI tools plus his own creative direction.\n• Marketing Strategy — planning content, promotion and branding strategies for creative projects and pages.\nSo yes, he works with AI and technology alongside his core CorelDRAW and Photoshop design work.',
      hi: 'Haan! Graphic design ke alawa Panther ki Extra Skills website par ye hain:\n• AI Knowledge — unhone khud Jr.Panther AI banaya hai, unka apna assistant jo unke design work, skills aur experience jaanta hai.\n• AI Development — AI tools, assistants aur workflow automations par kaam aur experiments.\n• Content Creator — AI tools aur apni creative direction ke saath short-form reels aur ready-to-post social creatives.\n• Marketing Strategy — creative projects aur pages ke liye content, promotion aur branding strategies ki planning.\nTo haan, apne core CorelDRAW aur Photoshop design kaam ke saath-saath wo AI aur technology par bhi kaam karte hain.',
    },
  },
  /* ------------------------------ General knowledge ------------------------------ */
  {
    id: 'solar-system',
    patterns: [/\bsolar system\b/, /\bsolar system (?:kya|me|mein)\b/, /\bhow many planets\b/, /\bplanets? in (?:our|the) (?:solar system|universe)\b/, /\bgravity kya\b|\bwhat is gravity\b/],
    answer: {
      en: 'Our solar system has 8 planets orbiting the Sun: Mercury, Venus, Earth, Mars, Jupiter, Saturn, Uranus and Neptune (Pluto is now classed as a dwarf planet). The Sun holds the system together with gravity — every object pulls every other object toward it, and the bigger/closer the object, the stronger the pull. Earth\'s gravity is what keeps us and the atmosphere on the ground.',
      hi: 'Hamare solar system me Sun ke chaaron taraf 8 planets hain: Mercury, Venus, Earth, Mars, Jupiter, Saturn, Uranus aur Neptune (Pluto ab dwarf planet me aata hai). Sun gravity se poore system ko baandhe rakhta hai — har object dusre ko apni taraf kheenchta hai, aur jitna bada/paas ho utni strong pull. Earth ki gravity hi humein aur atmosphere ko zameen par rakhti hai.',
    },
  },
  {
    id: 'why-sky-blue',
    patterns: [/\bwhy is the sky blue\b/, /\bsky (?:kaise|kyu|kyun) (?:neela|blue)\b/, /\bsky blue kyun\b/, /\b(?:what is|explain|define) photosynthesis\b/, /\bphotosynthesis (?:kya|explain|samjhao)\b/, /\bwater cycle\b/],
    answer: {
      en: 'Sunlight contains all colours. Air molecules scatter the short blue wavelengths much more than red — this is called Rayleigh scattering — so blue light reaches your eyes from all directions of the sky. Photosynthesis is how plants make food: using sunlight, they combine carbon dioxide and water into glucose and release oxygen. The water cycle is water evaporating, forming clouds, falling as rain and flowing back to the sea.',
      hi: 'Sunlight me saare colours hote hain. Hawa ke molecules chhoti blue wavelengths ko laal se kahin zyada scatter karte hain — ise Rayleigh scattering kehte hain — isliye aasman ki har direction se blue light aapki aankhon tak pahunchti hai. Photosynthesis me plants khana banate hain: sunlight se carbon dioxide aur paani ko glucose me badalte hain aur oxygen chhodte hain. Water cycle me paani bhaap banta hai, badal banta hai, baarish hoti hai aur wapas samundar me jaata hai.',
    },
  },
  {
    id: 'india-gk',
    patterns: [/\b(?:capital|national (?:animal|bird|flower|fruit|tree|sport|anthem))\b.*\bindia\b/, /\bindia (?:ki|ka|ke) (?:capital|rajdhani|national)\b/, /\bhow many states (?:are there )?in india\b/, /\bindia me kitne (?:states|rajya)\b/, /\bindia ki rajdhani\b/, /\bnational animal of india\b/, /\bnational bird of india\b/],
    answer: {
      en: 'India quick facts: capital — New Delhi; 28 states and 8 Union Territories; national animal — Bengal tiger; national bird — Indian peacock; national flower — lotus; national fruit — mango; official languages — Hindi and English (plus 22 scheduled languages). The Indian Constitution is the longest written constitution of any country.',
      hi: 'India quick facts: capital — New Delhi; 28 states aur 8 Union Territories; national animal — Bengal tiger; national bird — Indian peacock; national flower — lotus; national fruit — aam; official languages — Hindi aur English (saath me 22 scheduled languages). Indian Constitution kisi bhi desh ka sabse lamba likha hua constitution hai.',
    },
  },
  {
    id: 'improve-english',
    patterns: [/\bhow to (?:improve|learn|speak) english\b/, /\benglish (?:kaise|kese) (?:improve|seekhe?|sikhe?|bolna)\b/, /\benglish fluency\b/, /\benglish bolne\b/],
    answer: {
      en: 'To improve English: read 10 minutes daily aloud (news or easy books), add 5 new words a week and use them in sentences, watch English videos with subtitles and repeat the lines, speak a little every day even if it is alone — recording yourself helps. Do not wait for perfect grammar; mistakes while practising are normal and fix themselves with time.',
      hi: 'English improve karne ke liye: roz 10 minute zor se padho (news ya aasan kitaabein), hafte me 5 naye words seekho aur unke sentences banao, English videos subtitles ke saath dekho aur lines repeat karo, roz thoda bolna practice karo chahe akele hi — khud ko record karna madad karta hai. Perfect grammar ka wait mat karo; practice me galtiyan normal hain aur time ke saath sudhar jaati hain.',
    },
  },
  {
    id: 'joke',
    patterns: [/\btell (?:me )?(?:a )?joke\b/, /\bjoke sunao\b/, /\bfunny joke\b/, /\bkuch funny batao\b/, /\bmake me laugh\b/],
    answer: {
      en: 'Here is a designer joke: Client — "Make the logo bigger, but also smaller." Me — "Sure, I\'ll just use vector magic." 😄 Want a design tip instead?',
      hi: 'Ek designer joke: Client — "Logo bada karo, par chhota bhi hona chahiye." Main — "Theek hai, vector jaadu use kar lunga." 😄 Waise design tip bhi bata sakta hoon.',
    },
  },
  {
    id: 'thanks-general',
    patterns: [/\bthanks for (?:the )?(?:help|info|information|answer|details)\b/],
    answer: {
      en: "Anytime! If you want, I can also tell you about Panther's design services, pricing or how to contact him.",
      hi: 'Kabhi bhi! Chahe to main aapko Panther ki design services, pricing ya unse contact karne ke tareeke bhi bata sakta hoon.',
    },
  },
  {
    id: 'greeting-general',
    patterns: [/\bgood (?:morning|afternoon|evening)\b/, /\bsubah bakhair\b/, /\bkem cho\b/, /\bkhamma ghad\b/],
    answer: {
      en: "Hello! I'm Jr.Panther — ask me about Panther's design work, or anything about design, AI and tech.",
      hi: 'Hello! Main Jr.Panther hoon — Panther ke design work ke baare me poochho, ya design, AI aur tech ke baare me kuch bhi.',
    },
  },
];

/**
 * Themed tiny answers for single-word "what is X" questions where X is a common
 * everyday term. Kept small on purpose — anything not here gets an honest answer.
 */
export const QUICK_GLOSSARY: Record<string, string> = {
  instagram: 'Instagram is a photo and video sharing app owned by Meta. People use it for reels, stories and posts — and it is one of the main places where designers find clients and show work.',
  facebook: 'Facebook is a social network by Meta where people connect with friends and follow pages. Brands use it for ads and community updates.',
  whatsapp: 'WhatsApp is a messaging app by Meta for chats, calls and sharing files. For businesses it is often the fastest way to talk to clients.',
  youtube: 'YouTube is a video platform by Google. Creators upload tutorials, vlogs, music and short videos; designers use it to learn and to showcase work.',
  linkedin: 'LinkedIn is a professional network — jobs, work experience and industry updates. A complete profile with a portfolio link helps designers get interview calls.',
  figma: 'Figma is a browser-based design tool for UI/UX, websites and team collaboration. Designers use it for app and web layouts; final vectors and print work still usually get finished in CorelDRAW or Illustrator.',
  illustrator: 'Adobe Illustrator is professional vector design software used for logos, icons and print artwork. It is similar in purpose to CorelDRAW.',
  coreldraw: 'CorelDRAW is professional vector design software used for logos, print layouts and laser-cutting files. It is Parth\'s main design tool.',
  photoshop: 'Adobe Photoshop is raster image software used for photo editing, compositing and mockups. Parth uses it for retouching and social media creative finishing.',
  canva: 'Canva is an easy online design tool with templates for social posts, posters and presentations. It is good for quick work; full brand and print control still needs professional software.',
  dribbble: 'Dribbble is a portfolio and inspiration site where designers share visual work and find inspiration.',
  behance: 'Behance is Adobe\'s portfolio site where designers showcase full case studies and collections.',
  pinterest: 'Pinterest is a visual bookmarking platform — designers use it heavily for mood boards, colour palettes and logo inspiration.',
  seo: 'SEO (Search Engine Optimization) is making a site or video easy to find on Google/YouTube: clear titles, useful content, fast pages and good keywords.',
  cloud: 'Cloud means using storage and services over the internet instead of your local machine — like Google Drive, iCloud or hosting a website on a server somewhere else.',
  server: 'A server is a computer that stores websites/data and answers requests from other devices. When you open a website, your browser asks a server for its files.',
  wifi: 'Wi-Fi is a wireless technology that connects devices to a network (usually your router) so they can reach the internet.',
  ram: 'RAM is a computer\'s short-term working memory. More RAM lets you keep more apps and big files open at once; it clears when the computer shuts down.',
  cpu: 'The CPU (processor) is the brain of a computer — it runs all the calculations and instructions of every app.',
  gpu: 'The GPU (graphics processor) handles images, video and 3D graphics. Designers and gamers benefit from a good GPU for heavy Photoshop and 3D work.',
  ssd: 'An SSD (Solid State Drive) is fast storage for files and apps. It makes a computer start and open apps much quicker than an older hard disk (HDD).',
  android: 'Android is Google\'s mobile operating system used by most phones, developed on Linux. Apps for it are usually built with Kotlin, Flutter or React Native.',
  ios: 'iOS is Apple\'s operating system for iPhones. Apps for it are built with Swift/Objective-C or cross-platform tools like Flutter and React Native.',
  windows: 'Windows is Microsoft\'s desktop operating system, the most common one for designers because CorelDRAW, Photoshop and most design software run on it.',
  linux: 'Linux is a free open-source operating system family (Ubuntu, Fedora, etc.). Servers and many developer machines run on it.',
  google: 'Google is a search engine and technology company — Search, Chrome, Gmail, YouTube, Android and Google Cloud are some of its products.',
  internet: 'The internet is the global network of connected computers that lets devices share data — websites, messages, video calls and cloud services all run on it.',
  virus: 'A computer virus is a harmful program that spreads and damages files or steals data. Protect yourself with updates, safe downloads and antivirus where needed.',
  blockchain: 'Blockchain is a shared, tamper-resistant digital record where entries are chained together with cryptography. Cryptocurrencies use it; so do some supply-chain and identity systems.',
  bitcoin: 'Bitcoin is a digital currency (cryptocurrency) that runs on a blockchain without a central bank. Its price is highly volatile — not financial advice from me.',
  crypto: 'Cryptocurrency is a digital currency secured by cryptography and blockchain technology. Prices are volatile; any investment decision should be made carefully.',
  chatgpt: 'ChatGPT is a general-purpose AI chat assistant by OpenAI, built on large language models for text, code and image-related tasks.',
  gemini: 'Gemini is Google\'s family of AI models and chat assistant, capable of understanding text, images and more.',
  python: 'Python is a beginner-friendly, widely used programming language for automation, data analysis, AI and web backends.',
  javascript: 'JavaScript is the programming language of the web — it makes pages interactive and also powers servers (Node.js) and apps (React Native).',
  html: 'HTML is the markup language that defines the structure of a web page — headings, text, images, links and buttons.',
  css: 'CSS is the language that styles web pages — colours, fonts, spacing, layout and animations.',
  react: 'React is a JavaScript library for building interactive user interfaces and single-page websites, maintained by Meta.',
  java: 'Java is a general-purpose programming language used for Android apps, large backend systems and enterprise software.',
  'c++': 'C++ is a fast, general-purpose programming language used for games, system software and performance-heavy applications.',
  api: 'An API (Application Programming Interface) lets one program request data or actions from another — usually over HTTPS in JSON format.',
  json: 'JSON is a simple text data format of key-value pairs like {"name": "Parth"} — used for exchanging data between apps and APIs.',
  ai: 'AI (Artificial Intelligence) is the field of building computers that do tasks needing human-like intelligence — language, vision, recommendations and more.',
  ml: 'ML (Machine Learning) is a branch of AI where models learn patterns from data instead of following handwritten rules.',
  html5: 'HTML5 is the modern version of HTML with native support for video, audio, canvas graphics and better forms.',
  resume: 'A resume (CV) is a one-page summary of your work experience, skills, education and contact details. For designers it always goes with a portfolio.',
  portfolio: 'A portfolio is a curated showcase of your work that proves your skills to clients or employers. For designers, 6–10 great projects beat 50 average ones.',
  freelancing: 'Freelancing means working independently for clients on projects instead of a fixed salary job. Clear scope, advance payment and a written brief make it smooth.',
  logo: 'A logo is a simple visual mark that identifies a brand — a symbol, wordmark or combination. Good logos are simple, scalable and work in one colour.',
  typography: 'Typography is the art of arranging text — choosing fonts, sizes, spacing and hierarchy so the message is easy and pleasant to read.',
  branding: 'Branding is the overall identity and feeling of a business — logo, colours, fonts, tone, packaging and how everything looks together.',
  mockup: 'A mockup is a realistic preview of a design on a real object — a card, pouch, T-shirt or signboard — so the client can see how it will look.',
  vector: 'Vector graphics are made from points and paths so they scale without losing sharpness — used for logos, icons, typography and laser-cut files.',
  raster: 'Raster (bitmap) images are made of pixels — photos and detailed art. They lose quality when enlarged too much.',
  cmyk: 'CMYK (Cyan, Magenta, Yellow, Key/Black) is the colour model for printing. Print files should be in CMYK with 3 mm bleed.',
  rgb: 'RGB (Red, Green, Blue) is the colour model for screens. Use it for social media, web and video.',
  dpi: 'DPI (Dots Per Inch) is print resolution — use 300 DPI for print files and 72 PPI for screen designs.',
  seo2: 'SEO stands for Search Engine Optimization — making content easy to find on search engines using clear titles, useful text and good structure.',
  gst: 'GST (Goods and Services Tax) is India\'s indirect tax on most goods and services. For Parth\'s project invoices, ask him directly.',
  upi: 'UPI (Unified Payments Interface) is India\'s instant bank-to-bank payment system used by apps like PhonePe, Google Pay and Paytm.',
  aadhaar: 'Aadhaar is India\'s 12-digit unique identity number issued by UIDAI. Never share your Aadhaar or OTP with strangers.',
  pan: 'PAN (Permanent Account Number) is a 10-character tax ID issued by India\'s Income Tax Department, used for tax and banking.',
  cbse: 'CBSE (Central Board of Secondary Education) is one of India\'s main school boards; GSHSEB (Gujarat State Board) is the state board that Parth studied under.',
  gshseb: 'GSHSEB (Gujarat Secondary and Higher Secondary Education Board) is the state school board of Gujarat. Parth completed SSC (10th) under GSHSEB in 2022.',
  // extra design/typography/AI vocabulary
  kerning: 'Kerning is the space between two specific letters — e.g. the gap between "A" and "V" — adjusted for a balanced wordmark. Tracking is the overall spacing across all letters; leading is the space between lines of text.',
  leading: 'Leading (pronounced led-ing) is the vertical space between lines of text, usually set as 120–150% of the font size (line height 1.2–1.5). Too tight makes text feel cramped; too loose makes it hard to read.',
  tracking: 'Tracking is the overall spacing between all letters in a word or paragraph. Open tracking slightly for all-caps headings; keep it normal for body text.',
  gradient: 'A gradient is a smooth blend between two or more colours. Use it for depth or backgrounds, but avoid gradients in small logos, screens or laser-cut designs — flat single-colour versions work better there.',
  opacity: 'Opacity is how transparent a layer or object is — 100% is fully solid, 0% is invisible. Use layer opacity and blend modes (Multiply, Screen, Overlay) to blend images and colours in Photoshop.',
  resolution: 'Resolution is the amount of detail in an image: screen images are usually 72–150 PPI, while print needs 300 DPI at final size. Low-resolution photos look blurry or pixelated when printed.',
  bleed: 'Bleed is the 3 mm (usually) extra artwork beyond the trim edge of a printed page. It covers small cutting shifts, so background colours reach the very edge after trimming.',
  'color harmony': 'Colour harmony is how colours work together: complementary (opposite on the wheel), analogous (next to each other), triadic (evenly spaced) and monochromatic (one hue in shades). Pick one scheme per design to keep it clean.',
  'white space': 'White space (negative space) is the empty area around your design elements. It gives the layout room to breathe and makes the main message stand out — do not fill every corner.',
  'grid system': 'A grid is the set of columns and margins that keeps a layout aligned. Design on a grid (12 columns is common) so text, images and spacing feel consistent across pages.',
  'flat design': 'Flat design uses simple shapes, solid colours and no heavy shadows or gradients. It stays clear at any size and prints easily, which makes it popular for logos, icons and UI.',
  'mock-up': 'A mockup is a realistic preview of your design on a real object (T-shirt, pouch, signage, phone screen), usually made by pasting the artwork on a photo with Smart Objects or perspective adjustment.',
  'brand guideline': 'A brand guideline is a short document that records the logo versions, colour codes (HEX/RGB/CMYK/Pantone), fonts, spacing and do/don\'t usage — so every future design stays consistent.',
  'color wheel': 'A colour wheel arranges hues in a circle to show relationships: opposite colours are complementary, neighbours are analogous, and evenly spaced triads give a balanced three-colour palette.',
  'negative space': 'Negative space is the empty space around and inside a design — including the space inside a letter or between shapes. Clever use of negative space can create a hidden icon in a logo.',
  'call to action': 'A call to action (CTA) is the line that tells the viewer what to do next — "Order now", "DM for price", "Save this post". Keep it short and place it where the eye lands last.',
  'visual hierarchy': 'Visual hierarchy is the order in which the eye reads a design: biggest and boldest first (headline), then the supporting line and image, then the small details (contact, logo).',
  'vector graphic': 'A vector graphic is built from shapes and paths defined by maths, so it scales to any size without losing quality — the right format for logos, icons, signage and laser cutting.',
  'raster image': 'A raster image is made of pixels (like a photo). It is great for photos and detail but blurs when enlarged too much — use 300 DPI at final size for print.',
  'ai art': 'AI art tools generate images from text prompts. Useful for moodboards, concepts and backgrounds, but check licences and always refine the result — and never use someone else\'s style or work without permission.',
  'prompt engineering': 'Prompt engineering is the skill of writing clear, specific instructions for AI to get better answers: role, task, context, examples and output format. Iterating on a prompt usually improves the result more than switching tools.'
};

/**
 * General knowledge quick-facts: regex → answer. Kept compact and accurate.
 * Used after the playbooks, only for clearly general-knowledge questions.
 */
export interface GeneralFact {
  id: string;
  pattern: RegExp;
  answer: PlaybookAnswer;
}

export const GENERAL_FACTS: GeneralFact[] = [
  {
    id: 'electricity-explained',
    pattern: /\b(?:how does electricity work|what is electricity|electricity kya hai|bijli kaise kaam karti)\b/,
    answer: {
      en: 'Electricity is energy carried by electric charge. In a closed circuit, voltage pushes charges through a conductor; current is the flow of charge, and resistance limits it. A device converts that electrical energy into light, heat, motion or another useful form. AC periodically changes direction; DC flows in one direction.',
      hi: 'Electricity electric charge se transfer hone wali energy hai. Closed circuit me voltage charge ko wire me chalata hai; current charge ka flow hai aur resistance us flow ko rokta hai. Device is energy ko light, heat, motion ya kisi aur useful form me badalta hai. AC me direction badalti rehti hai, DC ek hi direction me flow karti hai.',
    },
  },
  {
    id: 'who-invented-ai',
    pattern: /\b(?:who (?:invented|created|started) (?:artificial intelligence|ai)|who is the father of ai|ai kisne banaya)\b/,
    answer: {
      en: 'AI was not invented by one person. The field was formally launched at the 1956 Dartmouth workshop, organized by John McCarthy, who coined the term “artificial intelligence”; early pioneers also included Marvin Minsky, Claude Shannon and others.',
      hi: 'AI kisi ek insaan ne invent nahi ki. Is field ki shuruaat 1956 ke Dartmouth workshop se hui, jise John McCarthy ne organize kiya tha; “artificial intelligence” term bhi unhone diya. Marvin Minsky, Claude Shannon aur kai doosre researchers bhi early pioneers the.',
    },
  },
  {
    id: 'cricket-world-cup-2019',
    pattern: /\b(?:2019|two thousand nineteen)\b[\s\S]{0,40}\b(?:cricket )?(?:world cup|worldcup)\b|\b(?:cricket )?world cup\b[\s\S]{0,40}\b(?:2019|two thousand nineteen)\b/,
    answer: {
      en: 'If you mean the men’s ODI Cricket World Cup, England won the 2019 final against New Zealand after a tied match and Super Over. If you mean a different format, tell me which one.',
      hi: 'Agar aap men’s ODI Cricket World Cup ki baat kar rahe ho, England ne 2019 final New Zealand ke against jeeta tha—match aur Super Over dono tie hone ke baad boundary count se. Kisi aur format ki baat hai to batao.',
    },
  },
  {
    id: 'cricket-world-cup-clarification',
    pattern: /\b(?:who won|winner of|won the|cricket)\b[\s\S]{0,48}\b(?:cricket )?(?:world cup|worldcup)\b|\b(?:cricket )?world cup\b[\s\S]{0,32}\b(?:winner|won|who)\b/,
    answer: {
      en: 'There are several Cricket World Cups, so the winner depends on format and year. For example, Australia won the men’s ODI World Cup in 2023, while India won the men’s T20 World Cup in 2024. Which format and year do you mean?',
      hi: 'Cricket World Cup alag formats aur saalon me hote hain, isliye winner format aur year par depend karta hai. Example: men’s ODI World Cup 2023 Australia ne jeeta tha, aur men’s T20 World Cup 2024 India ne. Aap kis format aur year ki baat kar rahe ho?',
    },
  },
  {
    id: 'live-weather-guidance',
    pattern: /\b(?:weather|forecast|temperature|rain today|mausam|mosam|baarish|barish)\b/,
    answer: {
      en: 'I can’t see a live weather feed in this chat. Check the current forecast for your city; if you paste it here, I can explain the temperature, rain chance and advisories.',
      hi: 'Is chat me live weather feed nahi hai. Apne shehar ka current forecast check karo; yahan bhej doge to main temperature, baarish ke chance aur advisories samjha dunga.',
    },
  },
  {
    id: 'capital-india',
    pattern: /\b(?:capital of india|india'?s capital|india ki rajdhani|bharat ki rajdhani)\b/,
    answer: {
      en: 'The capital of India is New Delhi.',
      hi: 'India ki rajdhani New Delhi hai.',
    },
  },
  {
    id: 'capital-format',
    pattern: /\bcapital (?:of|ka|ki) ([a-z][a-z\s]{2,25})\b/,
    answer: {
      en: 'I can share capitals of a few major countries: India — New Delhi, USA — Washington, D.C., UK — London, France — Paris, Japan — Tokyo, China — Beijing, Russia — Moscow, Australia — Canberra, UAE — Abu Dhabi, Canada — Ottawa, Germany — Berlin, Italy — Rome, Spain — Madrid, Brazil — Brasília, Nepal — Kathmandu, Pakistan — Islamabad, Bangladesh — Dhaka, Sri Lanka — Colombo/Sri Jayawardenepura Kotte. For any other country, check a trusted reference — I only keep a small verified list.',
      hi: 'Main kuch major countries ki capitals bata sakta hoon: India — New Delhi, USA — Washington, D.C., UK — London, France — Paris, Japan — Tokyo, China — Beijing, Russia — Moscow, Australia — Canberra, UAE — Abu Dhabi, Canada — Ottawa, Germany — Berlin, Italy — Rome, Spain — Madrid, Brazil — Brasília, Nepal — Kathmandu, Pakistan — Islamabad, Bangladesh — Dhaka, Sri Lanka — Colombo. Kisi aur country ke liye trusted reference check kar lo — mere paas chhoti verified list hi hai.',
    },
  },
  {
    id: 'largest-population',
    pattern: /\b(?:largest country|biggest country|most populated country|most populous|highest population|sabse bada desh)\b/,
    answer: {
      en: 'By area, the largest country is Russia, followed by Canada, China, the USA and Brazil. By population, India is now the most populous country, followed by China, the USA, Indonesia and Pakistan.',
      hi: 'Area ke hisaab se sabse bada desh Russia hai, uske baad Canada, China, USA aur Brazil. Population ke hisaab se ab India sabse zyada aabaadi wala desh hai, uske baad China, USA, Indonesia aur Pakistan.',
    },
  },
  {
    id: 'longest-river',
    pattern: /\b(?:longest river|highest mountain|tallest mountain|largest ocean|largest desert|biggest continent|largest continent|smallest continent)\b/,
    answer: {
      en: 'Quick geography facts: longest river — Nile (Africa) / Amazon is the largest by volume; highest mountain — Mount Everest (8,848.86 m); largest ocean — Pacific; largest desert — Antarctica (cold desert), largest hot desert — Sahara; largest continent — Asia; smallest continent — Australia.',
      hi: 'Quick geography facts: sabse lambi nadi — Nile (Africa) / volume me Amazon sabse badi; sabse uncha parvat — Mount Everest (8,848.86 m); sabse bada mahasagar — Pacific; sabse bada registan — Antarctica (thanda), sabse bada garam registan — Sahara; sabse bada mahadeep — Asia; sabse chhota mahadeep — Australia.',
    },
  },
  {
    id: 'india-states',
    pattern: /\b(?:how many states in india|india me kitne (?:state|rajya)|india ki (?:states|rajya) kitni|number of states in india)\b/,
    answer: {
      en: 'India has 28 states and 8 Union Territories. Its capital is New Delhi, and the national language for official purposes is Hindi along with English.',
      hi: 'India me 28 states aur 8 Union Territories hain. Rajdhani New Delhi hai, aur official kaam ke liye Hindi ke saath English bhi use hoti hai.',
    },
  },
  {
    id: 'inventions',
    pattern: /\b(?:who invented (?:the )?(?:telephone|light ?bulb|electric bulb|computer|internet|www|world wide web|radio|television|tv|aeroplane|airplane)|who discovered (?:gravity|penicillin|electricity|newton)|kisne invention)\b/,
    answer: {
      en: 'Quick invention facts: telephone — Alexander Graham Bell; practical light bulb — Thomas Edison (building on earlier work); World Wide Web — Tim Berners-Lee (1989–91); radio — Guglielmo Marconi (building on others); television — many inventors, John Logie Baird demonstrated the first working television; aeroplane — Wright brothers (1903); penicillin — Alexander Fleming (1928); gravity explained by Isaac Newton.',
      hi: 'Quick invention facts: telephone — Alexander Graham Bell; practical bulb — Thomas Edison; World Wide Web — Tim Berners-Lee (1989–91); radio — Guglielmo Marconi; television — John Logie Baird ne pehla working TV dikhaya; aeroplane — Wright brothers (1903); penicillin — Alexander Fleming (1928); gravity ko Isaac Newton ne explain kiya.',
    },
  },
  {
    id: 'famous-indians',
    pattern: /\b(?:who wrote (?:the )?(?:indian )?national anthem|national anthem of india|who is (?:known as )?(?:the )?(?:father of the nation|missile man|iron man of india|nightingale of india)|first (?:prime minister|president) of india|independence day|republic day)\b/,
    answer: {
      en: 'India GK: national anthem "Jana Gana Mana" written by Rabindranath Tagore; Father of the Nation — Mahatma Gandhi; Missile Man — Dr. A. P. J. Abdul Kalam; Iron Man of India — Sardar Vallabhbhai Patel; Nightingale of India — Sarojini Naidu; first Prime Minister — Jawaharlal Nehru; first President — Dr. Rajendra Prasad; Independence Day — 15 August 1947; Republic Day — 26 January 1950.',
      hi: 'India GK: national anthem "Jana Gana Mana" — Rabindranath Tagore; Father of the Nation — Mahatma Gandhi; Missile Man — Dr. A. P. J. Abdul Kalam; Iron Man of India — Sardar Vallabhbhai Patel; Nightingale of India — Sarojini Naidu; pehle Prime Minister — Jawaharlal Nehru; pehle President — Dr. Rajendra Prasad; Independence Day — 15 August 1947; Republic Day — 26 January 1950.',
    },
  },
  {
    id: 'photosynthesis-science',
    pattern: /\b(?:what is (?:the )?(?:speed of light|value of pi|formula of (?:water|area of circle)|boiling point of water|freezing point of water|gravity)|speed of light|boiling point of water|value of pi)\b/,
    answer: {
      en: 'Quick science values: speed of light ≈ 3 × 10⁸ m/s (299,792,458 m/s); value of π ≈ 3.14159; area of a circle = πr²; formula of water = H₂O; water boils at 100 °C (212 °F) and freezes at 0 °C (32 °F) at normal pressure.',
      hi: 'Quick science values: speed of light ≈ 3 × 10⁸ m/s (299,792,458 m/s); π ki value ≈ 3.14159; circle ka area = πr²; paani ka formula = H₂O; paani normal pressure par 100 °C par ubalta hai aur 0 °C par jamta hai.',
    },
  },
  {
    id: 'human-body',
    pattern: /\b(?:how many bones|largest organ|smallest bone|normal body temperature|how many teeth|types of blood group)\b/,
    answer: {
      en: 'Human body quick facts: an adult has 206 bones; the skin is the largest organ; the smallest bone is the stapes (in the ear); normal body temperature is about 37 °C (98.6 °F); adults have 32 teeth; the main blood groups are A, B, AB and O (each with + and − Rh factor).',
      hi: 'Human body quick facts: adult me 206 haddiyan hoti hain; skin sabse bada organ hai; sabse chhoti haddi stapes (kaan me) hoti hai; normal body temperature lagbhag 37 °C (98.6 °F) hota hai; adult ke 32 daant hote hain; main blood groups A, B, AB aur O hain (+/− ke saath).',
    },
  },
  {
    id: 'world-days',
    pattern: /\b(?:world (?:environment|yoga|health|peace|water) day|why (?:do we celebrate|is) (?:diwali|holi|christmas|eid)|what is diwali|what is holi)\b/,
    answer: {
      en: 'Festivals and days: Diwali is the Hindu festival of lights (good over evil, lamps and rangoli); Holi is the festival of colours welcoming spring; Christmas marks the birth of Jesus Christ; Eid marks the end of Ramadan. World days: Environment Day — 5 June, Yoga Day — 21 June, Health Day — 7 April, Water Day — 22 March, Peace Day — 21 September.',
      hi: 'Festivals aur days: Diwali roshni ka Hindu tyohaar hai (buraai par acchai, diye aur rangoli); Holi rangon ka tyohaar hai jo basant ka swagat karta hai; Christmas Ishu Masih ke janm ka din hai; Eid Ramadan ke baad aati hai. World days: Environment Day — 5 June, Yoga Day — 21 June, Health Day — 7 April, Water Day — 22 March, Peace Day — 21 September.',
    },
  },

  {
    id: 'world-facts',
    pattern: /\b(?:how many continents|how many oceans|largest (?:animal|planet|country)|smallest (?:country|planet)|what is the (?:full form of (?:india|isro|nasa|un|who)|meaning of (?:ai|gdp))|full form of (?:isro|nasa|un|who|gdp|atm|upi|court|ias|ips))\b/,
    answer: {
      en: 'Quick facts: there are 7 continents and 5 oceans; the largest animal is the blue whale; Jupiter is the largest planet, Mercury the smallest; the largest country by area is Russia and the smallest is Vatican City; ISRO — Indian Space Research Organisation; NASA — National Aeronautics and Space Administration; UN — United Nations; WHO — World Health Organization; GDP — Gross Domestic Product; ATM — Automated Teller Machine; UPI — Unified Payments Interface.',
      hi: 'Quick facts: 7 continents aur 5 oceans hote hain; sabse bada janwar blue whale hai; Jupiter sabse bada planet hai aur Mercury sabse chhota; area me sabse bada desh Russia aur sabse chhota Vatican City; ISRO — Indian Space Research Organisation; NASA — National Aeronautics and Space Administration; UN — United Nations; WHO — World Health Organization; GDP — Gross Domestic Product; ATM — Automated Teller Machine; UPI — Unified Payments Interface.',
    },
  },
  {
    id: 'independence-gk',
    pattern: /\b(?:who is the (?:prime minister|president|chief minister) of india|current (?:prime minister|president)|india ke (?:pm|pradhanmantri|rashtrapati) kaun|bharat ke pm kaun)\b/,
    answer: {
      en: 'I do not carry a live news feed, so I cannot reliably confirm who currently holds a political office like Prime Minister or President of India — that changes with elections. Please check a current news source or the official government website for the latest. I focus on Panther\'s portfolio and on design, AI, tech, coding and learning help.',
      hi: 'Mere paas live news feed nahi hai, isliye main Prime Minister ya President jaise political office me abhi kaun hai wo bharose se confirm nahi kar sakta — elections ke saath ye badalta rehta hai. Latest update ke liye current news source ya official government website check karo. Main Panther ke portfolio aur design, AI, tech, coding aur learning help par focus karta hoon.',
    },
  },
  {
    id: 'how-to-anything',
    pattern: /\bhow to (?:fix|repair|replace) (?:my |a |the )?(?:bike|car|phone|laptop|ac|fridge|washing machine)\b/,
    answer: {
      en: 'I can help with design, AI, technology, coding, content and learning questions — for physical repairs or product-specific setup, follow the official manual or a trusted how-to video, since steps change by model. If it is about setting up design software or a computer for design work, ask me in detail and I can guide you.',
      hi: 'Main design, AI, technology, coding, content aur learning ke sawaalon me help kar sakta hoon — physical repair ya kisi product ka setup ke liye uski official manual ya trusted how-to video follow karo, kyunki steps model ke hisaab se badalte hain. Agar design software ya computer setup ke baare me hai to detail me poochho, main guide kar sakta hoon.',
    },
  },
];
