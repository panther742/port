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

export interface PantherResumeState {
  name: string;
  creativeIdentity: string;
  professionalTitle: string;
  specializationLine: string;
  aboutMe: string;
  experiences: ExperienceEntry[];
  software: SoftwareEntry[];
  specializations: SpecializationEntry[];
  skills: string[];
  services: ServiceEntry[];
  education: EducationEntry[];
  projects: EditablePortfolioProject[];
  contact: ContactDetails;
}

// All site images live in one folder: public/assets/images/
// Drop a replacement file in with the same name (or update the path here) to swap it.
export const PANTHER_ASSETS = {
  parthRealPhoto: '/assets/images/parth_pfp.png',
  parthCharacter: '/assets/images/parth_pfp.png',
  parthRealSelfie: '/assets/images/parth_real_photo.png',
  pantherCharacterSheet: '/assets/images/panther_character_sheet.jpg',
  avatar3D: '/assets/images/panther_3d_avatar_1795859803905.jpg',
  mockupBranding: '/assets/images/mockup_logo_branding_3d_1795859801398.jpg',
  mockupPrintSocial: '/assets/images/mockup_print_social_3d_1795859802874.jpg',
  mockupLaserCutting: '/assets/images/mockup_laser_cutting_3d_1795859803792.jpg',
};

export const PORTFOLIO_CATEGORIES: { id: PortfolioFilter; label: string }[] = [
  { id: 'All', label: 'All Projects' },
  { id: 'Logo Design', label: 'Logo Design' },
  { id: 'Branding Identity', label: 'Branding Identity' },
  { id: 'Social Media Design', label: 'Social Media Design' },
  { id: 'Print Design', label: 'Print Design' },
  { id: 'Laser Cutting Design', label: 'Laser Cutting Design' },
];

export const DEFAULT_PANTHER_STATE: PantherResumeState = {
  name: 'Parth Ahir',
  creativeIdentity: 'PANTHER',
  professionalTitle: 'Graphic Designer',
  specializationLine: 'CorelDRAW Specialist | Vector Artist | Branding Designer',
  aboutMe:
    "I'm Parth, also known as Panther — a creative graphic designer specializing in CorelDRAW, vector artwork, logo design, branding, social media creatives, and laser cutting designs. I enjoy transforming creative ideas into high-quality, professional, print-ready visual designs.",
  experiences: [
    {
      id: 'exp-ajmera',
      company: 'Ajmera Fashion',
      location: '',
      role: 'Graphics Designer (Leader)',
      duration: 'Currently Working',
      statusLabel: 'Currently Working',
      orderLabel: '02',
      isCurrent: true,
    },
    {
      id: 'exp-vihan',
      company: 'Vihan Art Studio',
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
      proficiency: 99,
      note: 'Resume-listed proficiency — primary production environment for precision vector artwork, branding, print-ready layouts, and laser cutting paths.',
      category: 'Vector & Print Production',
      monogram: 'CD',
    },
    {
      id: 'sw-photoshop',
      name: 'Adobe Photoshop',
      proficiency: 50,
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
    'Logo Design',
    'Vector Art',
    'Branding & Identity',
    'Social Media Design',
    'Banner & Poster Design',
    'Laser Cutting Design',
    'Typography',
  ],
  services: [
    {
      id: 'srv-logo',
      title: 'Logo Design',
      description: 'Original vector logos crafted in CorelDRAW with clean geometry and scalable print-ready master files.',
      iconKey: 'logo',
      mockupUrl: PANTHER_ASSETS.mockupBranding,
      mockupAlt: 'Dark luxury embossed monogram stationery mockup illustrating logo design craft',
    },
    {
      id: 'srv-branding',
      title: 'Branding Identity',
      description: 'Cohesive brand identities spanning business stationery, typography rules, and visual presentation assets.',
      iconKey: 'branding',
      mockupUrl: PANTHER_ASSETS.mockupBranding,
      mockupAlt: 'Matte black presentation folder and business card suite mockup for branding identity',
    },
    {
      id: 'srv-social',
      title: 'Social Media Design',
      description: 'Structured campaign visuals, promotional creatives, and brand-consistent social media layouts.',
      iconKey: 'social',
      mockupUrl: PANTHER_ASSETS.mockupPrintSocial,
      mockupAlt: 'Dark glass social media composition cards and geometric grid layout mockup',
    },
    {
      id: 'srv-print',
      title: 'Print Design',
      description: 'Press-ready banners, posters, cards, and commercial print artwork engineered with clean CMYK tolerances.',
      iconKey: 'print',
      mockupUrl: PANTHER_ASSETS.mockupPrintSocial,
      mockupAlt: 'Matte charcoal print poster mockup with golden ratio vector grid lines',
    },
    {
      id: 'srv-laser',
      title: 'Laser Cutting Design',
      description: 'Precision vector cutting paths and geometric patterns prepared directly for CNC and laser cutting machines.',
      iconKey: 'laser',
      mockupUrl: PANTHER_ASSETS.mockupLaserCutting,
      mockupAlt: 'Macro photograph of precision laser-cut matte black steel and brushed brass geometric vector panel',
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
  projects: [
    {
      id: 'slot-01',
      title: 'Embossed Monogram Logo & Stationery',
      category: 'Logo Design',
      description: 'Precision CorelDRAW vector monogram crafted for blind-embossed matte black business cards and a matching brand folder.',
      toolUsed: 'CorelDRAW',
      imageUrl: PANTHER_ASSETS.mockupBranding,
      isPlaceholderSlot: false,
    },
    {
      id: 'slot-02',
      title: 'Branding & Social Creative Suite',
      category: 'Branding Identity',
      description: 'Consistent identity layout system with golden-ratio grid artwork for poster and social media deliverables.',
      toolUsed: 'CorelDRAW · Adobe Photoshop',
      imageUrl: PANTHER_ASSETS.mockupPrintSocial,
      isPlaceholderSlot: false,
    },
    {
      id: 'slot-03',
      title: 'Laser Cut Geometric Panel',
      category: 'Laser Cutting Design',
      description: 'Closed-path vector cutting geometry designed in CorelDRAW for a precision laser-cut metal and acrylic decorative panel.',
      toolUsed: 'CorelDRAW',
      imageUrl: PANTHER_ASSETS.mockupLaserCutting,
      isPlaceholderSlot: false,
    },
  ],
  contact: {
    location: 'Surat, Gujarat',
    email: 'Parthahir3492@gmail.com',
    phone: '+91 701640 3539',
    linkedin: 'https://www.linkedin.com/in/panther-z7',
    instagram: 'https://www.instagram.com/parth_z74/',
    availabilityNote: 'Available for graphic design, CorelDRAW vector artwork, branding, print, and laser cutting commissions.',
  },
};
