export type VoxelBlockType =
  | 'grass'
  | 'gold'
  | 'diamond'
  | 'oak_planks'
  | 'crafting_table'
  | 'glowstone';

export type WorldTimePreset = 'day' | 'sunset' | 'night';

export type CharacterAnimMode = 'wave' | 'jump' | 'spin' | 'idle';

export interface PlacedVoxelBlock {
  key: string;
  x: number;
  y: number;
  z: number;
  type: VoxelBlockType;
}

export interface VoxelBlockPaletteItem {
  id: VoxelBlockType;
  label: string;
  swatch: string;
  accent: string;
}

export interface CraftingRecipeItem {
  specializationId: string;
  title: string;
  outputLabel: string;
  toolName: string;
  grid: (string | null)[]; // 9 slots (3x3)
}

export const VOXEL_PALETTE: VoxelBlockPaletteItem[] = [
  { id: 'gold', label: 'Gold Block', swatch: '#F5B000', accent: '#FFE37A' },
  { id: 'grass', label: 'Grass Block', swatch: '#59A832', accent: '#7D5736' },
  { id: 'diamond', label: 'Diamond Ore', swatch: '#3CE3D6', accent: '#6B7278' },
  { id: 'oak_planks', label: 'Oak Planks', swatch: '#9E7446', accent: '#6E4E2D' },
  { id: 'crafting_table', label: 'Crafting Table', swatch: '#8C6239', accent: '#D4A853' },
  { id: 'glowstone', label: 'Glowstone', swatch: '#FCD34D', accent: '#B45309' },
];

export const WORLD_TIME_ORDER: WorldTimePreset[] = ['day', 'sunset', 'night'];

export interface WorldTimeConfig {
  id: WorldTimePreset;
  label: string;
  skyHex: number;
  fogHex: number;
  keyLightHex: number;
  keyLightIntensity: number;
  hemiSkyHex: number;
  hemiGroundHex: number;
  hemiIntensity: number;
  lanternIntensity: number;
  starsOpacity: number;
}

export const WORLD_TIME_CONFIGS: Record<WorldTimePreset, WorldTimeConfig> = {
  day: {
    id: 'day',
    label: 'Daylight',
    skyHex: 0x78a7ff,
    fogHex: 0x8db8ff,
    keyLightHex: 0xfff6dc,
    keyLightIntensity: 2.55,
    hemiSkyHex: 0xc4e0ff,
    hemiGroundHex: 0x4f6b34,
    hemiIntensity: 1.15,
    lanternIntensity: 0.45,
    starsOpacity: 0,
  },
  sunset: {
    id: 'sunset',
    label: 'Golden Sunset',
    skyHex: 0x452d42,
    fogHex: 0x5c394a,
    keyLightHex: 0xffa042,
    keyLightIntensity: 2.45,
    hemiSkyHex: 0xeb9261,
    hemiGroundHex: 0x2a202d,
    hemiIntensity: 0.9,
    lanternIntensity: 1.8,
    starsOpacity: 0.5,
  },
  night: {
    id: 'night',
    label: 'Starry Night',
    skyHex: 0x0b1021,
    fogHex: 0x0f162d,
    keyLightHex: 0x91b4ff,
    keyLightIntensity: 1.1,
    hemiSkyHex: 0x3b4d7a,
    hemiGroundHex: 0x10141e,
    hemiIntensity: 0.65,
    lanternIntensity: 3.1,
    starsOpacity: 0.96,
  },
};

export const WORLD_BUILD_BOUNDS = {
  minX: -3,
  maxX: 3,
  minY: 1,
  maxY: 4,
  minZ: -3,
  maxZ: 3,
  maxCustomBlocks: 28,
} as const;

export function voxelKey(x: number, y: number, z: number): string {
  return `${Math.round(x)},${Math.round(y)},${Math.round(z)}`;
}

export function isWithinBuildBounds(x: number, y: number, z: number): boolean {
  const rx = Math.round(x);
  const ry = Math.round(y);
  const rz = Math.round(z);
  return (
    rx >= WORLD_BUILD_BOUNDS.minX &&
    rx <= WORLD_BUILD_BOUNDS.maxX &&
    ry >= WORLD_BUILD_BOUNDS.minY &&
    ry <= WORLD_BUILD_BOUNDS.maxY &&
    rz >= WORLD_BUILD_BOUNDS.minZ &&
    rz <= WORLD_BUILD_BOUNDS.maxZ
  );
}

/**
 * Reserved coordinates occupied by Parth's 3D Minecraft character, oak tree, workshop props, and portrait frame.
 */
export const RESERVED_VOXEL_KEYS = new Set<string>([
  '0,1,0',
  '0,2,0',
  '0,3,0',
  '-2,1,-2',
  '-2,2,-2',
  '-2,3,-2',
  '2,1,-1',
  '2,1,-2',
  '2,1,1',
  '-2,1,1',
  '-1,1,-2',
]);

export function canPlaceCustomVoxel(
  x: number,
  y: number,
  z: number,
  existing: PlacedVoxelBlock[]
): boolean {
  const rx = Math.round(x);
  const ry = Math.round(y);
  const rz = Math.round(z);
  if (!isWithinBuildBounds(rx, ry, rz)) return false;
  if (existing.length >= WORLD_BUILD_BOUNDS.maxCustomBlocks) return false;
  const key = voxelKey(rx, ry, rz);
  if (RESERVED_VOXEL_KEYS.has(key)) return false;
  return !existing.some((b) => b.key === key);
}

export function addCustomVoxel(
  existing: PlacedVoxelBlock[],
  x: number,
  y: number,
  z: number,
  type: VoxelBlockType
): PlacedVoxelBlock[] {
  const rx = Math.round(x);
  const ry = Math.round(y);
  const rz = Math.round(z);
  if (!canPlaceCustomVoxel(rx, ry, rz, existing)) return existing;
  return [
    ...existing,
    {
      key: voxelKey(rx, ry, rz),
      x: rx,
      y: ry,
      z: rz,
      type,
    },
  ];
}

export function removeCustomVoxelByKey(
  existing: PlacedVoxelBlock[],
  key: string
): PlacedVoxelBlock[] {
  return existing.filter((b) => b.key !== key);
}

export function getNextWorldTime(current: WorldTimePreset): WorldTimePreset {
  const idx = WORLD_TIME_ORDER.indexOf(current);
  return WORLD_TIME_ORDER[(idx + 1) % WORLD_TIME_ORDER.length];
}

export function calculateXpSegments(proficiency: number, totalSegments = 10): number {
  const clamped = Math.max(0, Math.min(100, Math.round(proficiency)));
  return Math.round((clamped / 100) * totalSegments);
}

/**
 * Maps Parth's 5 resume specializations to authentic 3x3 Minecraft Crafting Table recipes
 * using strictly his verified resume tools and skills.
 */
export const CRAFTING_RECIPES: CraftingRecipeItem[] = [
  {
    specializationId: 'spec-1',
    title: 'Vector Artwork Specialist',
    outputLabel: 'Precision Vector Master',
    toolName: 'CorelDRAW (80%)',
    grid: [
      'CorelDRAW',
      'Vector Art',
      'CorelDRAW',
      null,
      'Bezier Paths',
      null,
      'Typography',
      'Clean Curves',
      'Typography',
    ],
  },
  {
    specializationId: 'spec-2',
    title: 'Logo Design',
    outputLabel: 'Brand Mark Emblem',
    toolName: 'CorelDRAW (80%)',
    grid: [
      null,
      'CorelDRAW',
      null,
      'Vector Art',
      'Logo Design',
      'Typography',
      null,
      'Branding & Identity',
      null,
    ],
  },
  {
    specializationId: 'spec-3',
    title: 'Branding',
    outputLabel: 'Complete Identity Kit',
    toolName: 'CorelDRAW · Photoshop',
    grid: [
      'Logo Design',
      'Typography',
      'Logo Design',
      'CorelDRAW',
      'Branding & Identity',
      'Photoshop',
      'Banner & Poster',
      'Social Media',
      'Banner & Poster',
    ],
  },
  {
    specializationId: 'spec-4',
    title: 'Print-Ready Vector Work',
    outputLabel: 'Press-Ready CMYK File',
    toolName: 'CorelDRAW (80%)',
    grid: [
      'CorelDRAW',
      'CorelDRAW',
      'CorelDRAW',
      'Banner & Poster',
      'Vector Art',
      'Typography',
      null,
      'Print Setup',
      null,
    ],
  },
  {
    specializationId: 'spec-5',
    title: 'Laser Cutting Design',
    outputLabel: 'CNC Closed-Path File',
    toolName: 'CorelDRAW (80%)',
    grid: [
      'Vector Art',
      'CorelDRAW',
      'Vector Art',
      'Laser Cutting',
      'Closed Paths',
      'Laser Cutting',
      'Vector Art',
      'CorelDRAW',
      'Vector Art',
    ],
  },
];

export function getCraftingRecipeForSpec(specId: string): CraftingRecipeItem {
  return CRAFTING_RECIPES.find((r) => r.specializationId === specId) ?? CRAFTING_RECIPES[0];
}

/**
 * Lightweight procedural Web Audio synthesizer for crisp Minecraft-inspired UI & block chimes.
 * Safe no-op if audio is disabled or AudioContext is unavailable.
 */
let sharedAudioCtx: AudioContext | null = null;

function getAudioContext(): AudioContext | null {
  if (typeof window === 'undefined') return null;
  const Ctor =
    window.AudioContext ||
    (window as unknown as { webkitAudioContext?: typeof AudioContext }).webkitAudioContext;
  if (!Ctor) return null;
  if (!sharedAudioCtx) {
    sharedAudioCtx = new Ctor();
  }
  if (sharedAudioCtx.state === 'suspended') {
    sharedAudioCtx.resume().catch(() => {});
  }
  return sharedAudioCtx;
}

export function playBlockSound(kind: 'place' | 'break' | 'xp' | 'click', enabled: boolean): void {
  if (!enabled) return;
  const ctx = getAudioContext();
  if (!ctx) return;
  const now = ctx.currentTime;
  const osc = ctx.createOscillator();
  const gain = ctx.createGain();

  if (kind === 'place') {
    osc.type = 'square';
    osc.frequency.setValueAtTime(190, now);
    osc.frequency.exponentialRampToValueAtTime(115, now + 0.08);
    gain.gain.setValueAtTime(0.08, now);
    gain.gain.exponentialRampToValueAtTime(0.001, now + 0.09);
  } else if (kind === 'break') {
    osc.type = 'sawtooth';
    osc.frequency.setValueAtTime(150, now);
    osc.frequency.exponentialRampToValueAtTime(70, now + 0.11);
    gain.gain.setValueAtTime(0.09, now);
    gain.gain.exponentialRampToValueAtTime(0.001, now + 0.12);
  } else if (kind === 'xp') {
    osc.type = 'triangle';
    osc.frequency.setValueAtTime(587.33, now);
    osc.frequency.setValueAtTime(880, now + 0.06);
    gain.gain.setValueAtTime(0.08, now);
    gain.gain.exponentialRampToValueAtTime(0.001, now + 0.18);
  } else {
    osc.type = 'square';
    osc.frequency.setValueAtTime(420, now);
    gain.gain.setValueAtTime(0.04, now);
    gain.gain.exponentialRampToValueAtTime(0.001, now + 0.05);
  }

  osc.connect(gain);
  gain.connect(ctx.destination);
  osc.start(now);
  osc.stop(now + 0.2);
}
