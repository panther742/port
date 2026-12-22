import type {
  PantherResumeState,
  SectionTitles,
  ServiceCategory,
} from '../data/pantherData';

/**
 * Arena AI — agent mode tool definitions + executor.
 * The chat model can inspect the live site content and edit it through these tools.
 */

export interface ArenaToolCall {
  name: string;
  arguments: Record<string, unknown>;
}

export interface ArenaToolOutcome {
  state: PantherResumeState;
  /** Short human-readable description of what the tool did. */
  summary: string;
  /** Element id to scroll to after the action (optional). */
  scrollTo?: string;
}

interface JsonSchemaProperty {
  type: string;
  description?: string;
  enum?: string[];
}

export interface ArenaToolDefinition {
  name: string;
  description: string;
  parameters: {
    type: 'object';
    properties: Record<string, JsonSchemaProperty>;
    required?: string[];
  };
}

const SECTION_KEYS: (keyof SectionTitles)[] = [
  'extraSkills',
  'extraSkillsSubtitle',
  'experience',
  'experienceSubtitle',
  'software',
  'softwareSubtitle',
  'foundation',
  'services',
  'servicesSubtitle',
  'gallery',
  'contact',
  'contactSubtitle',
];

const SERVICE_CATEGORIES: ServiceCategory[] = [
  'Logo Design',
  'Branding Identity',
  'Social Media Design',
  'Print Design',
  'Laser Cutting Design',
];

export const ARENA_TOOL_DEFINITIONS: ArenaToolDefinition[] = [
  {
    name: 'get_site_snapshot',
    description:
      'Read the current live content of the portfolio (all sections, headings, projects, services, extra skills, contact). Call this before answering questions about current site content or before editing.',
    parameters: { type: 'object', properties: {} },
  },
  {
    name: 'set_site_field',
    description: 'Change a top-level About (01) field: name, creativeIdentity, professionalTitle or aboutMe.',
    parameters: {
      type: 'object',
      properties: {
        field: {
          type: 'string',
          enum: ['name', 'creativeIdentity', 'professionalTitle', 'aboutMe'],
          description: 'Which About field to update.',
        },
        value: { type: 'string', description: 'New value.' },
      },
      required: ['field', 'value'],
    },
  },
  {
    name: 'set_section_heading',
    description:
      'Change a section heading or subtitle. section must be one of: ' + SECTION_KEYS.join(', '),
    parameters: {
      type: 'object',
      properties: {
        section: { type: 'string', enum: SECTION_KEYS, description: 'Section title key.' },
        value: { type: 'string', description: 'New heading/subtitle text.' },
      },
      required: ['section', 'value'],
    },
  },
  {
    name: 'set_contact_field',
    description: 'Change a contact field: location, email, phone, linkedin, instagram or availabilityNote.',
    parameters: {
      type: 'object',
      properties: {
        field: {
          type: 'string',
          enum: ['location', 'email', 'phone', 'linkedin', 'instagram', 'availabilityNote'],
        },
        value: { type: 'string' },
      },
      required: ['field', 'value'],
    },
  },
  {
    name: 'add_extra_skill',
    description: 'Add a new card to section 07 Extra Skills.',
    parameters: {
      type: 'object',
      properties: {
        title: { type: 'string' },
        description: { type: 'string' },
        linkUrl: { type: 'string' },
        statsLine: { type: 'string', description: 'Optional one-line stats strip. Keep counts as dashes until the user supplies real figures.' },
      },
      required: ['title'],
    },
  },
  {
    name: 'update_extra_skill',
    description: 'Update an Extra Skill card. Identify it by its current title (or id) and give the new values.',
    parameters: {
      type: 'object',
      properties: {
        match: { type: 'string', description: 'Current title or id of the extra skill.' },
        title: { type: 'string' },
        description: { type: 'string' },
        linkUrl: { type: 'string' },
        imageUrl: { type: 'string' },
        statsLine: { type: 'string', description: 'One-line stats strip shown under the card. Keep counts as dashes until the user supplies real figures.' },
      },
      required: ['match'],
    },
  },
  {
    name: 'delete_extra_skill',
    description: 'Delete an Extra Skill card by its title or id.',
    parameters: {
      type: 'object',
      properties: { match: { type: 'string' } },
      required: ['match'],
    },
  },
  {
    name: 'add_project',
    description: 'Add a new project card to section 05 Explore Projects.',
    parameters: {
      type: 'object',
      properties: {
        title: { type: 'string' },
        category: { type: 'string', enum: SERVICE_CATEGORIES },
        description: { type: 'string' },
        toolUsed: { type: 'string' },
        imageUrl: { type: 'string', description: 'Optional image URL or data URL.' },
      },
      required: ['title'],
    },
  },
  {
    name: 'delete_project',
    description: 'Delete a project card from section 05 Explore Projects by title or id.',
    parameters: {
      type: 'object',
      properties: { match: { type: 'string' } },
      required: ['match'],
    },
  },
  {
    name: 'add_service',
    description: 'Add a new service to section 06 Creative Services.',
    parameters: {
      type: 'object',
      properties: {
        title: { type: 'string', enum: SERVICE_CATEGORIES },
        description: { type: 'string' },
        mockupUrl: { type: 'string' },
      },
      required: ['title'],
    },
  },
  {
    name: 'update_service',
    description: 'Update a service in section 06 Creative Services by current title or id.',
    parameters: {
      type: 'object',
      properties: {
        match: { type: 'string' },
        title: { type: 'string' },
        description: { type: 'string' },
        mockupUrl: { type: 'string' },
      },
      required: ['match'],
    },
  },
  {
    name: 'delete_service',
    description: 'Delete a service from section 06 Creative Services by title or id.',
    parameters: {
      type: 'object',
      properties: { match: { type: 'string' } },
      required: ['match'],
    },
  },
  {
    name: 'add_skill',
    description: 'Add a skill name to the scrolling skills strip below the About section.',
    parameters: {
      type: 'object',
      properties: { skill: { type: 'string' } },
      required: ['skill'],
    },
  },
  {
    name: 'remove_skill',
    description: 'Remove a skill name from the scrolling skills strip.',
    parameters: {
      type: 'object',
      properties: { skill: { type: 'string' } },
      required: ['skill'],
    },
  },
  {
    name: 'open_section',
    description:
      'Scroll the page to a section: about, experience, software, education, projects, services, extra-skills, contact.',
    parameters: {
      type: 'object',
      properties: {
        section: {
          type: 'string',
          enum: ['about', 'experience', 'software', 'education', 'projects', 'services', 'extra-skills', 'contact'],
        },
      },
      required: ['section'],
    },
  },
];

/** Compact JSON snapshot of the live site content for the model. */
export function buildArenaSiteSnapshot(state: PantherResumeState): string {
  return JSON.stringify(
    {
      name: state.name,
      creativeIdentity: state.creativeIdentity,
      professionalTitle: state.professionalTitle,
      aboutMe: state.aboutMe,
      sectionTitles: state.sectionTitles,
      experiences: state.experiences.map((e) => ({
        id: e.id,
        company: e.company,
        role: e.role,
        duration: e.duration,
        status: e.statusLabel,
        location: e.location,
      })),
      software: state.software.map((s) => ({
        id: s.id,
        name: s.name,
        proficiency: s.proficiency,
        note: s.note,
      })),
      skills: state.skills,
      extraSkills: state.extraSkills.map((x) => ({
        id: x.id,
        title: x.title,
        description: x.description,
        linkUrl: x.linkUrl,
        hasImage: Boolean(x.imageUrl && x.imageUrl.trim()),
        statsLine: x.statsLine ?? '',
      })),
      services: state.services.map((s) => ({
        id: s.id,
        title: s.title,
        description: s.description,
        hasMockup: Boolean(s.mockupUrl && s.mockupUrl.trim()),
      })),
      education: state.education.map((e) => ({
        id: e.id,
        qualification: e.qualification,
        institution: e.institution,
        year: e.year,
      })),
      projects: state.projects.map((p) => ({
        id: p.id,
        title: p.title,
        category: p.category,
        description: p.description,
        toolUsed: p.toolUsed,
        hasImage: Boolean(p.imageUrl && p.imageUrl.trim()),
      })),
      contact: state.contact,
    },
    null,
    1
  );
}

function str(value: unknown): string {
  return typeof value === 'string' ? value.trim() : '';
}

function matches(itemId: string, itemTitle: string, match: string): boolean {
  const m = match.trim().toLowerCase();
  return itemId.toLowerCase() === m || itemTitle.trim().toLowerCase() === m;
}

/** Executes one tool call against the current site state and returns the updated state. */
export function applyArenaToolCall(
  call: ArenaToolCall,
  state: PantherResumeState
): ArenaToolOutcome {
  const args = call.arguments ?? {};

  switch (call.name) {
    case 'get_site_snapshot':
      return { state, summary: 'Read current site content.' };

    case 'set_site_field': {
      const field = str(args.field) as
        | 'name'
        | 'creativeIdentity'
        | 'professionalTitle'
        | 'aboutMe';
      const value = str(args.value);
      if (!['name', 'creativeIdentity', 'professionalTitle', 'aboutMe'].includes(field)) {
        return { state, summary: `Unknown About field "${field}".` };
      }
      return {
        state: { ...state, [field]: value },
        summary: `Updated ${field}.`,
        scrollTo: 'about',
      };
    }

    case 'set_section_heading': {
      const section = str(args.section) as keyof SectionTitles;
      const value = str(args.value);
      if (!SECTION_KEYS.includes(section)) {
        return { state, summary: `Unknown section "${section}".` };
      }
      return {
        state: {
          ...state,
          sectionTitles: { ...state.sectionTitles, [section]: value },
        },
        summary: `Updated section heading (${section}).`,
      };
    }

    case 'set_contact_field': {
      const field = str(args.field) as keyof PantherResumeState['contact'];
      const allowed = ['location', 'email', 'phone', 'linkedin', 'instagram', 'availabilityNote'];
      if (!allowed.includes(field)) {
        return { state, summary: `Unknown contact field "${field}".` };
      }
      return {
        state: { ...state, contact: { ...state.contact, [field]: str(args.value) } },
        summary: `Updated contact ${field}.`,
        scrollTo: 'contact',
      };
    }

    case 'add_extra_skill': {
      const title = str(args.title);
      if (!title) return { state, summary: 'Missing title.' };
      const created = {
        id: `xskill-${Date.now()}`,
        title,
        description: str(args.description),
        linkUrl: str(args.linkUrl),
        imageUrl: '',
        statsLine: str(args.statsLine),
      };
      return {
        state: { ...state, extraSkills: [...state.extraSkills, created] },
        summary: `Added Extra Skill "${title}".`,
        scrollTo: 'extra-skills',
      };
    }

    case 'update_extra_skill': {
      const match = str(args.match);
      const target = state.extraSkills.find((x) => matches(x.id, x.title, match));
      if (!target) return { state, summary: `No extra skill matching "${match}".` };
      const next = state.extraSkills.map((x) =>
        x.id === target.id
          ? {
              ...x,
              title: args.title !== undefined ? str(args.title) : x.title,
              description: args.description !== undefined ? str(args.description) : x.description,
              linkUrl: args.linkUrl !== undefined ? str(args.linkUrl) : x.linkUrl,
              imageUrl: args.imageUrl !== undefined ? str(args.imageUrl) : x.imageUrl,
              statsLine: args.statsLine !== undefined ? str(args.statsLine) : x.statsLine,
            }
          : x
      );
      return {
        state: { ...state, extraSkills: next },
        summary: `Updated Extra Skill "${target.title}".`,
        scrollTo: 'extra-skills',
      };
    }

    case 'delete_extra_skill': {
      const match = str(args.match);
      const target = state.extraSkills.find((x) => matches(x.id, x.title, match));
      if (!target) return { state, summary: `No extra skill matching "${match}".` };
      return {
        state: { ...state, extraSkills: state.extraSkills.filter((x) => x.id !== target.id) },
        summary: `Deleted Extra Skill "${target.title}".`,
        scrollTo: 'extra-skills',
      };
    }

    case 'add_project': {
      const title = str(args.title);
      if (!title) return { state, summary: 'Missing title.' };
      const category = (SERVICE_CATEGORIES.includes(str(args.category) as ServiceCategory)
        ? str(args.category)
        : 'Logo Design') as ServiceCategory;
      const created = {
        id: `slot-${Date.now()}`,
        title,
        category,
        description: str(args.description),
        toolUsed: str(args.toolUsed) || 'CorelDRAW',
        imageUrl: str(args.imageUrl) || null,
        isPlaceholderSlot: false,
      };
      return {
        state: { ...state, projects: [...state.projects, created] },
        summary: `Added project "${title}".`,
        scrollTo: 'projects',
      };
    }

    case 'delete_project': {
      const match = str(args.match);
      const target = state.projects.find((p) => matches(p.id, p.title, match));
      if (!target) return { state, summary: `No project matching "${match}".` };
      return {
        state: { ...state, projects: state.projects.filter((p) => p.id !== target.id) },
        summary: `Deleted project "${target.title}".`,
        scrollTo: 'projects',
      };
    }

    case 'add_service': {
      const title = str(args.title);
      if (!title) return { state, summary: 'Missing title.' };
      const category = (SERVICE_CATEGORIES.includes(title as ServiceCategory)
        ? title
        : 'Logo Design') as ServiceCategory;
      const iconMap: Record<ServiceCategory, 'logo' | 'branding' | 'social' | 'print' | 'laser'> = {
        'Logo Design': 'logo',
        'Branding Identity': 'branding',
        'Social Media Design': 'social',
        'Print Design': 'print',
        'Laser Cutting Design': 'laser',
      };
      const created = {
        id: `srv-${Date.now()}`,
        title: category,
        description: str(args.description) || 'Describe this service here.',
        iconKey: iconMap[category],
        mockupUrl: str(args.mockupUrl),
        mockupAlt: `${category} mockup`,
      };
      return {
        state: { ...state, services: [...state.services, created] },
        summary: `Added service "${category}".`,
        scrollTo: 'services',
      };
    }

    case 'update_service': {
      const match = str(args.match);
      const target = state.services.find((s) => matches(s.id, s.title, match));
      if (!target) return { state, summary: `No service matching "${match}".` };
      const next = state.services.map((s) =>
        s.id === target.id
          ? {
              ...s,
              title:
                args.title !== undefined && SERVICE_CATEGORIES.includes(str(args.title) as ServiceCategory)
                  ? (str(args.title) as ServiceCategory)
                  : s.title,
              description: args.description !== undefined ? str(args.description) : s.description,
              mockupUrl: args.mockupUrl !== undefined ? str(args.mockupUrl) : s.mockupUrl,
            }
          : s
      );
      return {
        state: { ...state, services: next },
        summary: `Updated service "${target.title}".`,
        scrollTo: 'services',
      };
    }

    case 'delete_service': {
      const match = str(args.match);
      const target = state.services.find((s) => matches(s.id, s.title, match));
      if (!target) return { state, summary: `No service matching "${match}".` };
      return {
        state: { ...state, services: state.services.filter((s) => s.id !== target.id) },
        summary: `Deleted service "${target.title}".`,
        scrollTo: 'services',
      };
    }

    case 'add_skill': {
      const skill = str(args.skill);
      if (!skill) return { state, summary: 'Missing skill.' };
      return {
        state: { ...state, skills: [...state.skills, skill] },
        summary: `Added skill "${skill}".`,
        scrollTo: 'about',
      };
    }

    case 'remove_skill': {
      const skill = str(args.skill).toLowerCase();
      const exists = state.skills.some((s) => s.toLowerCase() === skill);
      if (!exists) return { state, summary: `Skill "${args.skill}" not found.` };
      return {
        state: { ...state, skills: state.skills.filter((s) => s.toLowerCase() !== skill) },
        summary: `Removed skill "${args.skill}".`,
        scrollTo: 'about',
      };
    }

    case 'open_section': {
      const section = str(args.section);
      const allowed = [
        'about',
        'experience',
        'software',
        'education',
        'projects',
        'services',
        'extra-skills',
        'contact',
      ];
      if (!allowed.includes(section)) return { state, summary: `Unknown section "${section}".` };
      return { state, summary: `Opened ${section}.`, scrollTo: section };
    }

    default:
      return { state, summary: `Unknown tool "${call.name}".` };
  }
}

/** OpenAI-compatible tool schema list for the /chat/completions request. */
export function toOpenAiTools() {
  return ARENA_TOOL_DEFINITIONS.map((tool) => ({
    type: 'function' as const,
    function: {
      name: tool.name,
      description: tool.description,
      parameters: tool.parameters,
    },
  }));
}
