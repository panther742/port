export type ServiceCategory =
  | 'Logo Design'
  | 'Branding Identity'
  | 'Social Media Design'
  | 'Print Design'
  | 'Laser Cutting Design';

export type PortfolioFilter = 'All' | ServiceCategory;

export interface ExperienceEntry {
  id: string;
  company: string;
  location: string;
  role: string;
  duration: string;
  statusLabel: string;
  orderLabel: string;
  isCurrent?: boolean;
}

export interface SoftwareEntry {
  id: string;
  name: string;
  proficiency: number;
  note: string;
  category: string;
  monogram: string;
}

export interface SpecializationEntry {
  id: string;
  title: string;
  focus: string;
}

export interface ServiceEntry {
  id: string;
  title: ServiceCategory;
  description: string;
  iconKey: 'logo' | 'branding' | 'social' | 'print' | 'laser';
  mockupUrl: string;
  mockupAlt: string;
}

export interface EducationEntry {
  id: string;
  qualification: string;
  institution: string;
  year: string;
}

export interface EditablePortfolioProject {
  id: string;
  title: string;
  category: ServiceCategory;
  description: string;
  toolUsed: string;
  imageUrl: string | null;
  isPlaceholderSlot: boolean;
}

export interface ContactDetails {
  location: string;
  email: string;
  phone: string;
  linkedin: string;
  instagram: string;
  availabilityNote: string;
}

export interface ExtraSkillItem {
  id: string;
  title: string;
  description: string;
  linkUrl: string;
  imageUrl: string;
  /** Optional one-line stat strip shown under the card (e.g. "Followers: — · Subscribers: —"). */
  statsLine?: string;
}

export interface SectionTitles {
  extraSkills: string;
  extraSkillsSubtitle: string;
  experience: string;
  experienceSubtitle: string;
  software: string;
  softwareSubtitle: string;
  foundation: string;
  services: string;
  servicesSubtitle: string;
  gallery: string;
  contact: string;
  contactSubtitle: string;
}

export interface PantherResumeState {
  name: string;
  creativeIdentity: string;
  professionalTitle: string;
  specializationLine: string;
  aboutMe: string;
  sectionTitles: SectionTitles;
  experiences: ExperienceEntry[];
  software: SoftwareEntry[];
  specializations: SpecializationEntry[];
  skills: string[];
  extraSkills: ExtraSkillItem[];
  services: ServiceEntry[];
  education: EducationEntry[];
  projects: EditablePortfolioProject[];
  contact: ContactDetails;
}

// All site images live in one folder: public/assets/images/
// Drop a replacement file in with the same name (or update the path here) to swap it.
export const PANTHER_ASSETS = {
  // Brand identity (from the PANTHER character sheet)
  pantherEmblemLogo: '/assets/images/panther_emblem_logo.png',
  pantherLogoMark: '/assets/images/panther_logo_mark.jpg',
  pantherLogoLockup: '/assets/images/panther_logo_lockup.jpg',
  pantherSignature: '/assets/images/panther_signature.jpg',
  pantherCharacterLook: '/assets/images/panther_character_look.jpg',
  pantherOutfit: '/assets/images/panther_outfit_accessories.jpg',
  pantherReelBanner: '/assets/images/panther_reel_banner.jpg',
  pantherQuoteBanner: '/assets/images/panther_brand_quote_banner.jpg',
  pantherCartoonAvatar: '/assets/images/panther_cartoon_avatar.jpg',
  pantherStoryPoster: '/assets/images/panther_story_poster.jpg',
  pantherCharacterSheet: '/assets/images/panther_character_sheet.jpg',
  // Avatars
  parthRealPhoto: '/assets/images/parth_pfp.png',
  parthCharacter: '/assets/images/parth_pfp.png',
  parthRealSelfie: '/assets/images/parth_real_photo.png',
  // Service & project visuals
  mockupBranding: '/assets/images/panther_logo_lockup.jpg',
  mockupPrintSocial: '/assets/images/panther_reel_banner.jpg',
  mockupStoryPoster: '/assets/images/panther_story_poster.jpg',
  mockupCharacterLook: '/assets/images/panther_character_look.jpg',
  mockupQuoteBanner: '/assets/images/panther_brand_quote_banner.jpg',
  mockupLaserCutting: '/assets/images/mockup_laser_cutting_3d_1795859803792.jpg',
  // Extra Skills (07) animated work visuals
  xskillAiDemo: '/assets/images/xskill_jrpanther_ai_demo.gif',
  xskillReels: '/assets/images/xskill_insta_reels_followers.gif',
  xskillAiDev: '/assets/images/xskill_ai_dev_jrpanther.gif',
  xskillMarketing: '/assets/images/xskill_marketing_jrpanther.gif',
};

export const PORTFOLIO_CATEGORIES: { id: PortfolioFilter; label: string }[] = [
  { id: 'All', label: 'All Projects' },
];

export const DEFAULT_PANTHER_STATE: PantherResumeState = {
  name: 'Parth Ahir',
  creativeIdentity: 'PANTHER',
  professionalTitle: 'Graphic Designer',
  sectionTitles: {
    extraSkills: 'Extra Skills',
    extraSkillsSubtitle:
      'Beyond graphic design — AI builds, content creation, and marketing work.',
    experience: 'Career Progression',
    experienceSubtitle:
      'Verified studio employment history presented chronologically across distinct roles.',
    software: 'Creative Toolkit',
    softwareSubtitle:
      'Exact resume-listed software proficiencies rendered as interactive 3D Minecraft tool cards.',
    foundation: 'Foundation',
    services: 'Design Services & Visual Mockup Showcase',
    servicesSubtitle:
      'Inspect each graphic design service with its 3D voxel block emblem and realistic production mockup.',
    gallery: 'Creative Gallery',
    contact: 'Work With Panther',
    contactSubtitle:
      "Have a project or a job opportunity? I'm always open to connecting with clients and recruiters. Let's discuss how my graphic design skills and creativity can add value to your next project or team.",
  },
  specializationLine: '',
  aboutMe:
    "I'm Parth, also known as Panther, a passionate Graphic Designer with 2 years of professional experience at Vihaan Art Studio and currently working at Ajmera Fashion. I specialize in CorelDRAW, Adobe Photoshop, vector artwork, logo design, branding, social media creatives, print design, and laser cutting artwork. I enjoy turning ideas into creative, visually appealing, and production-ready designs. I'm always eager to improve my skills, explore new creative possibilities, and grow as a designer.",
  extraSkills: [
    {
      id: 'xskill-jrpanther',
      title: 'AI Knowledge',
      description:
        'Built Jr.Panther AI, my own AI assistant that knows my design work, skills and experience. Watch the live demo animation to see it answer a visitor question in real time.',
      linkUrl: '',
      imageUrl: '/assets/images/xskill_jrpanther_ai_demo.gif',
    },
    {
      id: 'xskill-insta',
      title: 'Content Creator',
      description:
        'Designing short-form reels and ready-to-post social creatives — hook, layout, and edit built with AI tools plus my own creative direction.',
      linkUrl: '',
      imageUrl: '/assets/images/xskill_insta_reels_followers.gif',
      statsLine: 'Followers: —  ·  Subscribers: —',
    },
    {
      id: 'xskill-ai-dev',
      title: 'AI Development',
      description:
        'Building and experimenting with AI tools, assistants, and workflow automations — from concept and prompt design to a working assistant on a live website.',
      linkUrl: '',
      imageUrl: '/assets/images/xskill_ai_dev_jrpanther.gif',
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
  experiences: [
    {
      id: 'exp-ajmera',
      company: 'Ajmera Fashion',
      location: '',
      role: 'Graphics Designer',
      duration: 'Currently Working',
      statusLabel: 'Currently Working',
      orderLabel: '02',
      isCurrent: true,
    },
    {
      id: 'exp-vihan',
      company: 'Vihaan Art Studio',
      location: 'Vesu, Surat',
      role: 'Graphics Designer (Leader)',
      duration: '2 Years 6 Months',
      statusLabel: 'Completed',
      orderLabel: '01',
      isCurrent: false,
    },
  ],
  software: [
    {
      id: 'sw-coreldraw',
      name: 'CorelDRAW',
      proficiency: 80,
      note: 'Intermediate proficiency in CorelDRAW, with practical skills in vector artwork, logo design, branding, print layouts, and laser cutting designs.',
      category: 'Vector & Print Production',
      monogram: 'CD',
    },
    {
      id: 'sw-photoshop',
      name: 'Adobe Photoshop',
      proficiency: 60,
      note: 'Resume-listed proficiency — image preparation, visual mockups, compositing, and social media creative finishing.',
      category: 'Raster & Visual Finishing',
      monogram: 'Ps',
    },
  ],
  specializations: [
    {
      id: 'spec-1',
      title: 'Vector Artwork Specialist',
      focus: 'Clean bezier precision, scalable emblems, and technical vector redrawing in CorelDRAW.',
    },
    {
      id: 'spec-2',
      title: 'Logo Design',
      focus: 'Distinctive brand marks built for crisp reproduction across digital screens and physical print.',
    },
    {
      id: 'spec-3',
      title: 'Branding',
      focus: 'Consistent visual identity systems uniting typography, color direction, and brand collateral.',
    },
    {
      id: 'spec-4',
      title: 'Print-Ready Vector Work',
      focus: 'Production-accurate CMYK files, bleed tolerances, and sharp press-ready layouts.',
    },
    {
      id: 'spec-5',
      title: 'Laser Cutting Design',
      focus: 'Closed-path vector cutting geometry prepared for metal, acrylic, wood, and architectural panels.',
    },
  ],
  skills: [
    'Social Media Design',
    'Branding & Identity',
    'Banner & Poster Design',
    'Photo Editing & Retouching',
    'Laser Cutting Design',
    'Print Design & Prepress',
    'Typography',
    'Logo Design',
    'Laser Cutting Design',
  ],
  services: [
    {
      id: 'srv-logo',
      title: 'Logo Design',
      description: 'Original vector logos crafted in CorelDRAW with clean geometry and scalable print-ready master files.',
      iconKey: 'logo',
      mockupUrl: '',
      mockupAlt: 'PANTHER gold panther logo lockup with tagline Silence Builds Legends',
    },
    {
      id: 'srv-branding',
      title: 'Branding Identity',
      description: 'Cohesive brand identities spanning business stationery, typography rules, and visual presentation assets.',
      iconKey: 'branding',
      mockupUrl: '',
      mockupAlt: 'PANTHER brand character look sheet showing front, back and full-body identity',
    },
    {
      id: 'srv-social',
      title: 'Social Media Design',
      description: 'Structured campaign visuals, promotional creatives, and brand-consistent social media layouts.',
      iconKey: 'social',
      mockupUrl: '',
      mockupAlt: 'PANTHER reel and shorts banner frames with motivational story captions',
    },
    {
      id: 'srv-print',
      title: 'Print Design',
      description: 'Press-ready banners, posters, cards, and commercial print artwork engineered with clean CMYK tolerances.',
      iconKey: 'print',
      mockupUrl: '',
      mockupAlt: 'PANTHER story poster design with gold title and black suit character',
    },
    {
      id: 'srv-laser',
      title: 'Laser Cutting Design',
      description: 'Precision vector cutting paths and geometric patterns prepared directly for CNC and laser cutting machines.',
      iconKey: 'laser',
      mockupUrl: '',
      mockupAlt: 'PANTHER outfit and accessories brand kit: suit, sunglasses, gold watch and panther ring',
    },
  ],
  education: [
    {
      id: 'edu-gd',
      qualification: 'GD Course',
      institution: '',
      year: '2023',
    },
    {
      id: 'edu-10th',
      qualification: '10th',
      institution: '',
      year: '2022',
    },
  ],
  projects: [],
  contact: {
    location: 'Surat, Gujarat',
    email: 'Parthahir3492@gmail.com',
    phone: '+91 701640 3539',
    linkedin: 'https://www.linkedin.com/in/panther-z7',
    instagram: 'https://www.instagram.com/parth_z74/',
    availabilityNote: 'Available for graphic design, CorelDRAW vector artwork, branding, print, and laser cutting commissions.',
  },
};
