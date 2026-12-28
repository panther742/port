import {
  DEFAULT_PANTHER_STATE,
  type EditablePortfolioProject,
  type PantherResumeState,
  type PortfolioFilter,
  type ServiceCategory,
} from '../data/pantherData';

export const PANTHER_STORAGE_KEY = 'panther_portfolio_resume_v20';

// Old default copy for the 07 Extra Skills cards (pre-GIF update), used only to
// recognise untouched saved cards so they can be moved to the new defaults.
const LEGACY_EXTRA_SKILL_COPY: Record<string, string> = {
  'xskill-jrpanther':
    'Built Jr.Panther AI, my own AI assistant that knows my design work, skills and experience.',
  'xskill-insta':
    'Creating reels, edits, and social media content with AI tools and creative direction.',
  'xskill-ai-dev': 'Building and experimenting with AI tools, assistants, and workflow automations.',
  'xskill-marketing':
    'Planning content, promotion and branding strategies for creative projects and pages.',
};

const PREVIOUS_MARKETING_DEFAULT_COPY =
  'Planning content, promotion and branding strategies for creative projects and pages — audience, content calendar, reach and growth tracking.';

const LEGACY_EXTRA_SKILL_TITLES: Record<string, RegExp> = {
  'xskill-jrpanther': /^\s*(?:Jr\.Panther AI|AI Knowledge)\s*$/i,
  'xskill-insta': /^\s*(?:Instagram Content Creator|Reels & Posts)\s*$/i,
  'xskill-ai-dev': /^\s*AI Development\s*$/i,
  'xskill-marketing': /^\s*Marketing Strategy\s*$/i,
};

export interface ContactInquiryInput {
  name: string;
  email: string;
  brief: string;
}

export interface ContactValidationErrors {
  name?: string;
  email?: string;
  brief?: string;
}

export interface ContactValidationResult {
  valid: boolean;
  errors: ContactValidationErrors;
}

export interface LoggedInquiry extends ContactInquiryInput {
  id: string;
  createdAt: string;
}

export function clampProficiency(value: number): number {
  if (!Number.isFinite(value)) return 0;
  return Math.max(0, Math.min(100, Math.round(value)));
}

export function filterProjectCards(
  projects: EditablePortfolioProject[],
  category: PortfolioFilter
): EditablePortfolioProject[] {
  if (category === 'All') return projects;
  return projects.filter((project) => project.category === category);
}

export function createEditableProjectCard(input: {
  title: string;
  category: ServiceCategory;
  description: string;
  toolUsed: string;
  imageUrl?: string | null;
}): EditablePortfolioProject {
  return {
    id: `proj-${Date.now()}-${Math.random().toString(36).slice(2, 7)}`,
    title: input.title.trim() || 'Untitled Design Project',
    category: input.category,
    description: input.description.trim() || 'Custom graphic design work by Parth Ahir (PANTHER).',
    toolUsed: input.toolUsed.trim() || 'CorelDRAW',
    imageUrl: input.imageUrl ?? null,
    isPlaceholderSlot: !input.imageUrl,
  };
}

export function updateProjectCardById(
  projects: EditablePortfolioProject[],
  id: string,
  patch: Partial<EditablePortfolioProject>
): EditablePortfolioProject[] {
  return projects.map((project) => {
    if (project.id !== id) return project;
    const nextImageUrl = patch.imageUrl !== undefined ? patch.imageUrl : project.imageUrl;
    return {
      ...project,
      ...patch,
      isPlaceholderSlot: nextImageUrl ? false : (patch.isPlaceholderSlot ?? project.isPlaceholderSlot),
    };
  });
}

export function removeProjectCardById(
  projects: EditablePortfolioProject[],
  id: string
): EditablePortfolioProject[] {
  return projects.filter((project) => project.id !== id);
}

export function validateContactForm(input: ContactInquiryInput): ContactValidationResult {
  const errors: ContactValidationErrors = {};
  const trimmedName = input.name.trim();
  const trimmedEmail = input.email.trim();
  const trimmedBrief = input.brief.trim();

  if (trimmedName.length < 2) {
    errors.name = 'Please enter your name.';
  }

  const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;
  if (!trimmedEmail) {
    errors.email = 'Please enter your email address.';
  } else if (!emailRegex.test(trimmedEmail)) {
    errors.email = 'Please enter a valid email address.';
  }

  if (trimmedBrief.length < 15) {
    errors.brief = 'Please describe your design requirement in at least 15 characters.';
  }

  return {
    valid: Object.keys(errors).length === 0,
    errors,
  };
}

export function parseSavedPantherState(raw: string | null): PantherResumeState {
  if (!raw) return DEFAULT_PANTHER_STATE;
  try {
    const parsed = JSON.parse(raw) as Partial<PantherResumeState>;
    if (!parsed || typeof parsed !== 'object') return DEFAULT_PANTHER_STATE;

    return {
      ...DEFAULT_PANTHER_STATE,
      ...parsed,
      sectionTitles: {
        ...DEFAULT_PANTHER_STATE.sectionTitles,
        ...(parsed.sectionTitles && typeof parsed.sectionTitles === 'object'
          ? parsed.sectionTitles
          : {}),
        // Older saved copies may still carry retired heading/subtitle text.
        contact:
          parsed.sectionTitles && typeof parsed.sectionTitles === 'object'
            ? ((parsed.sectionTitles as Partial<PantherResumeState['sectionTitles']>).contact ?? '')
                .trim() === 'Start a Graphic Design Commission' ||
              !((parsed.sectionTitles as Partial<PantherResumeState['sectionTitles']>).contact ?? '').trim()
              ? DEFAULT_PANTHER_STATE.sectionTitles.contact
              : ((parsed.sectionTitles as Partial<PantherResumeState['sectionTitles']>).contact as string)
            : DEFAULT_PANTHER_STATE.sectionTitles.contact,
        contactSubtitle:
          parsed.sectionTitles && typeof parsed.sectionTitles === 'object'
            ? /^\s*Send project details for CorelDRAW vector artwork/i.test(
                (parsed.sectionTitles as Partial<PantherResumeState['sectionTitles']>).contactSubtitle ?? ''
              ) ||
              !((parsed.sectionTitles as Partial<PantherResumeState['sectionTitles']>).contactSubtitle ?? '').trim()
              ? DEFAULT_PANTHER_STATE.sectionTitles.contactSubtitle
              : ((parsed.sectionTitles as Partial<PantherResumeState['sectionTitles']>)
                  .contactSubtitle as string)
            : DEFAULT_PANTHER_STATE.sectionTitles.contactSubtitle,
        software:
          parsed.sectionTitles && typeof parsed.sectionTitles === 'object'
            ? (parsed.sectionTitles as Partial<PantherResumeState['sectionTitles']>).software ===
                'Core Production Toolkit' ||
              !((parsed.sectionTitles as Partial<PantherResumeState['sectionTitles']>).software ?? '').trim()
              ? DEFAULT_PANTHER_STATE.sectionTitles.software
              : ((parsed.sectionTitles as Partial<PantherResumeState['sectionTitles']>).software as string)
            : DEFAULT_PANTHER_STATE.sectionTitles.software,
      },
      specializationLine: '',
      aboutMe:
        !parsed.aboutMe ||
        !parsed.aboutMe.trim() ||
        /^\s*I'm Parth, also known as Panther — a creative graphic designer/i.test(parsed.aboutMe)
          ? DEFAULT_PANTHER_STATE.aboutMe
          : parsed.aboutMe,
      experiences: Array.isArray(parsed.experiences)
        ? parsed.experiences.map((exp) =>
            exp && /ajmera/i.test(exp.company ?? '')
              ? { ...exp, role: (exp.role ?? '').replace(/\s*\(leader\)/i, '').trim() || 'Graphics Designer' }
              : exp
          )
        : DEFAULT_PANTHER_STATE.experiences,
      software: Array.isArray(parsed.software)
        ? parsed.software.map((item) => {
            // Older saved copies may still carry retired CorelDRAW note text.
            if (
              item &&
              item.id === 'sw-coreldraw' &&
              /^\s*Resume-listed proficiency\b/i.test(item.note ?? '')
            ) {
              return { ...item, note: DEFAULT_PANTHER_STATE.software[0].note };
            }
            return item;
          })
        : DEFAULT_PANTHER_STATE.software,
      specializations: Array.isArray(parsed.specializations)
        ? parsed.specializations
        : DEFAULT_PANTHER_STATE.specializations,
      skills: Array.isArray(parsed.skills)
        ? parsed.skills
        : DEFAULT_PANTHER_STATE.skills,
      // Service mockup images start empty — user uploads their own real work.
      services: DEFAULT_PANTHER_STATE.services.map((srv) => ({ ...srv, mockupUrl: '' })),
      education: Array.isArray(parsed.education)
        ? parsed.education
        : DEFAULT_PANTHER_STATE.education,
      extraSkills: Array.isArray(parsed.extraSkills)
        ? parsed.extraSkills.map((item) => {
            if (typeof item === 'string') {
              return {
                id: `xskill-${(item as string).slice(0, 8).toLowerCase().replace(/\s+/g, '-')}`,
                title: item as string,
                description: '',
                linkUrl: '',
                imageUrl: '',
                statsLine: '',
              };
            }
            if (!item) return item;
            const defaults = DEFAULT_PANTHER_STATE.extraSkills.find((d) => d.id === item.id);
            if (!defaults) return item;
            // Migrate cards saved before the 07 Extra Skills visuals update: replace the old
            // default copy (and the old "Instagram" label), keep any user edits, and fill in
            // the default GIF when the card has no image of its own yet.
            const hadOldDefaultCopy =
              item.description === LEGACY_EXTRA_SKILL_COPY[item.id] ||
              (item.id === 'xskill-marketing' && item.description === PREVIOUS_MARKETING_DEFAULT_COPY);
            const hadOldTitle = LEGACY_EXTRA_SKILL_TITLES[item.id]?.test(item.title ?? '') ?? false;
            const hasPreviousMarketingGif =
              item.id === 'xskill-marketing' &&
              item.imageUrl === '/assets/images/xskill_marketing_jrpanther.gif';
            const hasCustomImage =
              typeof item.imageUrl === 'string' &&
              item.imageUrl.trim().length > 0 &&
              !hasPreviousMarketingGif;
            return {
              ...item,
              title: hadOldTitle || hadOldDefaultCopy ? defaults.title : item.title,
              description: hadOldDefaultCopy ? defaults.description : item.description,
              imageUrl: hasCustomImage ? item.imageUrl : defaults.imageUrl,
              statsLine: item.statsLine ?? defaults.statsLine,
            };
          })
        : DEFAULT_PANTHER_STATE.extraSkills,
      // Section 06 starts empty — user will add their own designs.
      projects: DEFAULT_PANTHER_STATE.projects,
      contact: {
        ...DEFAULT_PANTHER_STATE.contact,
        ...(parsed.contact ?? {}),
      },
    };
  } catch {
    return DEFAULT_PANTHER_STATE;
  }
}

export function loadPantherStateFromStorage(): PantherResumeState {
  if (typeof window === 'undefined') return DEFAULT_PANTHER_STATE;
  try {
    return parseSavedPantherState(window.localStorage.getItem(PANTHER_STORAGE_KEY));
  } catch {
    return DEFAULT_PANTHER_STATE;
  }
}

export function savePantherStateToStorage(state: PantherResumeState): boolean {
  if (typeof window === 'undefined') return false;
  try {
    window.localStorage.setItem(PANTHER_STORAGE_KEY, JSON.stringify(state));
    return true;
  } catch {
    return false;
  }
}
