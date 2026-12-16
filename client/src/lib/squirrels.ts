export interface Squirrel {
  squirrelUUID: string;
  squirrelName: string;
  primaryFurColor: string;
  highlightFurColor?: string | null;
  age: string;
  actions: string[];
  sounds?: string[];
  tailSignals?: string[];
  humanReactions?: string[];
  location: string;
  specificLocation?: string | null;
  otherActivities?: string | null;
  hectare: string;
  shift: string;
  date?: string | null;
  x?: number | null;
  y?: number | null;
}

export const FUR_COLORS = ['Gray', 'Cinnamon', 'Black'] as const;
export const ACTIONS = ['running', 'chasing', 'climbing', 'eating', 'foraging'] as const;

const FUR_HEX: Record<string, string> = {
  Gray: 'var(--color-fur-gray)',
  Cinnamon: 'var(--color-fur-cinnamon)',
  Black: 'var(--color-fur-black)',
};

/** Fill color for a fur swatch or map dot. Unknown fur is drawn hollow. */
export const furFill = (fur: string): string => FUR_HEX[fur] ?? 'var(--color-paper)';

const hash = (text: string): number => {
  let h = 2166136261;
  for (let i = 0; i < text.length; i++) {
    h ^= text.charCodeAt(i);
    h = Math.imul(h, 16777619);
  }
  return h >>> 0;
};

// The census has no photographs, so each squirrel gets a stock photo.
// The pick is derived from the squirrel's ID so it never changes.
const STOCK_PHOTOS = [
  'premium_photo-1687880576883-32e4c2cf1702',
  'photo-1533651180995-3b8dcd33e834',
  'photo-1590079015089-875baa76cc8d',
  'photo-1507666405895-422eee7d517f',
  'photo-1537211261771-e525b9e4049b',
  'photo-1542382689-217623cad37c',
  'photo-1509987300714-11c90a6d40e7',
  'photo-1609692418445-6de81a90c24c',
  'photo-1605738848875-31f5e88f9d99',
  'photo-1570499911518-9b95b0660755',
  'photo-1601071841288-b0b7c34b6146',
  'photo-1550700757-67374b7eca7c',
  'photo-1557174359-a0ef04b9c3da',
  'premium_photo-1669725687338-7a68f0d58227',
  'photo-1600672038900-438961f24ed4',
  'photo-1631392218141-63c71bffb74b',
];

export const photoFor = (squirrelUUID: string, width = 600): string => {
  const id = STOCK_PHOTOS[hash(squirrelUUID) % STOCK_PHOTOS.length];
  const host = id.startsWith('premium_') ? 'plus.unsplash.com' : 'images.unsplash.com';
  return `https://${host}/${id}?w=${width}&auto=format&fit=crop&q=60`;
};

const MONTHS = [
  'January', 'February', 'March', 'April', 'May', 'June',
  'July', 'August', 'September', 'October', 'November', 'December',
];

/** "2018-10-14" becomes "October 14, 2018" (or "Oct 14" when short). */
export const formatDate = (iso?: string | null, short = false): string => {
  if (!iso) return 'Date unknown';
  const [year, month, day] = iso.split('-').map(Number);
  const name = MONTHS[month - 1] ?? '';
  return short ? `${name.slice(0, 3)} ${day}` : `${name} ${day}, ${year}`;
};

const list = (items: string[]): string => {
  if (items.length <= 1) return items.join('');
  if (items.length === 2) return items.join(' and ');
  return `${items.slice(0, -1).join(', ')}, and ${items[items.length - 1]}`;
};

/** The census lists highlight colors as "Gray, White". Read them as "gray and white". */
export const highlightText = (raw: string): string =>
  list(raw.split(',').map((part) => part.trim().toLowerCase()).filter(Boolean));

/** A short plain-English summary written only from what the census recorded. */
export const fieldReport = (s: Squirrel): string => {
  const sentences: string[] = [];
  const age = s.age !== 'Unknown' ? `${s.age.toLowerCase()} ` : '';
  const fur = s.primaryFurColor !== 'Unknown' ? `${s.primaryFurColor.toLowerCase()} ` : '';
  const highlights = s.highlightFurColor ? ` with ${highlightText(s.highlightFurColor)} highlights` : '';
  const article = /^[aeiou]/i.test(age || fur || 'squirrel') ? 'an' : 'a';

  sentences.push(
    `${s.squirrelName} is ${article} ${age}${fur}squirrel${highlights}, logged on ${formatDate(s.date)} ` +
      `during the ${s.shift} shift in hectare ${s.hectare}.`
  );

  const where =
    s.location === 'Ground Plane' ? 'on the ground' : s.location === 'Above Ground' ? 'above ground' : '';
  const doing = [...s.actions];
  if (where && doing.length) sentences.push(`Seen ${where}, ${list(doing)}.`);
  else if (where) sentences.push(`Seen ${where}.`);
  else if (doing.length) sentences.push(`Seen ${list(doing)}.`);

  const signals = [...(s.sounds ?? []), ...(s.tailSignals ?? [])];
  if (signals.length) sentences.push(`The sighter also recorded ${list(signals)}.`);

  const reactions = s.humanReactions ?? [];
  if (reactions.includes('approaches')) sentences.push('Approached the human taking notes.');
  else if (reactions.includes('runs from')) sentences.push('Ran from the human taking notes.');
  else if (reactions.includes('indifferent')) sentences.push('Indifferent to the human taking notes.');

  return sentences.join(' ');
};

/*
 * Map projection. Central Park follows the Manhattan street grid, which is
 * turned about 29 degrees from true north. We convert longitude and latitude
 * to meters, then rotate so the park lies flat: 59th Street on the left,
 * 110th Street on the right, Fifth Avenue along the bottom.
 */
const LAT0 = 40.7825;
const LON0 = -73.9655;
const GRID_ANGLE = (28.9 * Math.PI) / 180;
const SIN = Math.sin(GRID_ANGLE);
const COS = Math.cos(GRID_ANGLE);
const METERS_PER_DEG_LAT = 110_540;
const METERS_PER_DEG_LON = 111_320 * Math.cos((LAT0 * Math.PI) / 180);

export const project = (lon: number, lat: number): { px: number; py: number } => {
  const east = (lon - LON0) * METERS_PER_DEG_LON;
  const north = (lat - LAT0) * METERS_PER_DEG_LAT;
  return { px: east * SIN + north * COS, py: east * COS - north * SIN };
};
