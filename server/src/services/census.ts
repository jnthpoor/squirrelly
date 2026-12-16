import { faker } from '@faker-js/faker';

// 2018 Central Park Squirrel Census, published on NYC Open Data.
const CENSUS_URL = 'https://data.cityofnewyork.us/resource/vfnx-vebw.json?$limit=5000';
const CACHE_TTL_MS = 6 * 60 * 60 * 1000;

export interface CensusSquirrel {
  squirrelUUID: string;
  squirrelName: string;
  primaryFurColor: string;
  highlightFurColor: string | null;
  age: string;
  actions: string[];
  sounds: string[];
  tailSignals: string[];
  humanReactions: string[];
  location: string;
  specificLocation: string | null;
  otherActivities: string | null;
  hectare: string;
  shift: string;
  date: string | null;
  x: number | null;
  y: number | null;
}

let cache: { at: number; squirrels: CensusSquirrel[]; byId: Map<string, CensusSquirrel> } | null = null;
let inFlight: Promise<CensusSquirrel[]> | null = null;

const isTrue = (value: unknown): boolean => value === true || value === 'true';

const flags = (row: Record<string, unknown>, labels: Record<string, string>): string[] =>
  Object.entries(labels)
    .filter(([key]) => isTrue(row[key]))
    .map(([, label]) => label);

// The dataset stores dates as MMDDYYYY. Return ISO (YYYY-MM-DD) or null.
const toIsoDate = (raw: unknown): string | null => {
  if (typeof raw !== 'string' || !/^\d{8}$/.test(raw)) return null;
  return `${raw.slice(4)}-${raw.slice(0, 2)}-${raw.slice(2, 4)}`;
};

const hash = (text: string): number => {
  let h = 2166136261;
  for (let i = 0; i < text.length; i++) {
    h ^= text.charCodeAt(i);
    h = Math.imul(h, 16777619);
  }
  return h >>> 0;
};

// The census does not name squirrels. We do, and the same squirrel always
// gets the same name because the name is seeded from its census ID.
const nameFor = (id: string): string => {
  faker.seed(hash(id));
  return faker.person.firstName();
};

const text = (value: unknown): string | null =>
  typeof value === 'string' && value.trim() ? value.trim() : null;

const toSquirrel = (row: Record<string, unknown>): CensusSquirrel => {
  const id = String(row.unique_squirrel_id);
  const age = text(row.age);
  const x = Number(row.x);
  const y = Number(row.y);

  return {
    squirrelUUID: id,
    squirrelName: nameFor(id),
    primaryFurColor: text(row.primary_fur_color) ?? 'Unknown',
    highlightFurColor: text(row.highlight_fur_color),
    age: age && age !== '?' ? age : 'Unknown',
    actions: flags(row, {
      running: 'running',
      chasing: 'chasing',
      climbing: 'climbing',
      eating: 'eating',
      foraging: 'foraging',
    }),
    sounds: flags(row, { kuks: 'kuks', quaas: 'quaas', moans: 'moans' }),
    tailSignals: flags(row, { tail_flags: 'tail flags', tail_twitches: 'tail twitches' }),
    humanReactions: flags(row, {
      approaches: 'approaches',
      indifferent: 'indifferent',
      runs_from: 'runs from',
    }),
    location: text(row.location) ?? 'Unknown',
    specificLocation: text(row.specific_location),
    otherActivities: text(row.other_activities),
    hectare: text(row.hectare) ?? 'Unknown',
    shift: text(row.shift) ?? 'Unknown',
    date: toIsoDate(row.date),
    x: Number.isFinite(x) ? x : null,
    y: Number.isFinite(y) ? y : null,
  };
};

const load = async (): Promise<CensusSquirrel[]> => {
  const headers: Record<string, string> = {};
  // Optional. The API works without a token, at a lower rate limit.
  if (process.env.NYC_APP_TOKEN) headers['X-App-Token'] = process.env.NYC_APP_TOKEN;

  const response = await fetch(CENSUS_URL, { headers });
  if (!response.ok) {
    throw new Error(`NYC Open Data responded with ${response.status}`);
  }

  const rows = (await response.json()) as Record<string, unknown>[];
  const byId = new Map<string, CensusSquirrel>();
  for (const row of rows) {
    if (!row.unique_squirrel_id) continue;
    const squirrel = toSquirrel(row);
    // A handful of IDs appear twice in the source data. Keep the first.
    if (!byId.has(squirrel.squirrelUUID)) byId.set(squirrel.squirrelUUID, squirrel);
  }

  const squirrels = [...byId.values()];
  cache = { at: Date.now(), squirrels, byId };
  return squirrels;
};

export const getAllSquirrels = async (): Promise<CensusSquirrel[]> => {
  if (cache && Date.now() - cache.at < CACHE_TTL_MS) return cache.squirrels;

  inFlight ??= load().finally(() => {
    inFlight = null;
  });

  try {
    return await inFlight;
  } catch (error) {
    // If a refresh fails, keep serving the last good copy.
    if (cache) {
      console.error('Census refresh failed, serving cached data:', error);
      return cache.squirrels;
    }
    throw error;
  }
};

export const getSquirrelById = async (id: string): Promise<CensusSquirrel | null> => {
  await getAllSquirrels();
  return cache?.byId.get(id) ?? null;
};
