import { seededRandom, pickRandom, randomInRange, padId } from './utils';

export interface GeoPoint {
  id: number;
  lat: number;
  lng: number;
  label: string;
  category: 'drone' | 'controller' | 'station' | 'incident';
  value: number;
  timestamp: string;
  status: 'active' | 'inactive' | 'warning';
  metadata: {
    altitude?: number;
    speed?: number;
    battery?: number;
  };
}

export const DATASET_SIZES = {
  small: 1_000,
  medium: 5_000,
  large: 10_000,
  stress: 50_000,
} as const;

export type DatasetSize = keyof typeof DATASET_SIZES;

const CATEGORIES = ['drone', 'controller', 'station', 'incident'] as const;
const STATUSES = ['active', 'inactive', 'warning'] as const;

// Area: Indonesia (Jawa-Bali)
const LAT_MIN = -8.5;
const LAT_MAX = -6.0;
const LNG_MIN = 105.0;
const LNG_MAX = 115.5;

const SEED = 42;

/**
 * Generate deterministic geo points for map benchmarking.
 * Same seed always produces same data.
 */
export function generateGeoPoints(count: number): GeoPoint[] {
  const rng = seededRandom(SEED);
  const points: GeoPoint[] = [];

  for (let i = 0; i < count; i++) {
    const category = pickRandom(CATEGORIES, rng);
    const status = pickRandom(STATUSES, rng);
    const lat = randomInRange(LAT_MIN, LAT_MAX, rng);
    const lng = randomInRange(LNG_MIN, LNG_MAX, rng);
    const value = Math.round(randomInRange(1, 100, rng));

    // Generate timestamp within a 24-hour window (2026-05-15)
    const hour = Math.floor(rng() * 24);
    const minute = Math.floor(rng() * 60);
    const timestamp = `2026-05-15T${String(hour).padStart(2, '0')}:${String(minute).padStart(2, '0')}:00Z`;

    const point: GeoPoint = {
      id: i + 1,
      lat,
      lng,
      label: `${category.charAt(0).toUpperCase() + category.slice(1)}-${padId(i + 1)}`,
      category,
      value,
      timestamp,
      status,
      metadata: {},
    };

    // Add metadata based on category
    if (category === 'drone') {
      point.metadata.altitude = Math.round(randomInRange(50, 500, rng));
      point.metadata.speed = Math.round(randomInRange(0, 80, rng));
      point.metadata.battery = Math.round(randomInRange(10, 100, rng));
    } else if (category === 'controller') {
      point.metadata.battery = Math.round(randomInRange(20, 100, rng));
    } else if (category === 'station') {
      point.metadata.altitude = Math.round(randomInRange(0, 50, rng));
    }

    points.push(point);
  }

  return points;
}

/**
 * Generate additional random points (for "Add 100" button).
 * Uses a different seed offset to avoid duplicates.
 */
export function generateAdditionalPoints(existingCount: number, additionalCount: number): GeoPoint[] {
  const rng = seededRandom(SEED + existingCount);
  const points: GeoPoint[] = [];

  for (let i = 0; i < additionalCount; i++) {
    const id = existingCount + i + 1;
    const category = pickRandom(CATEGORIES, rng);
    const status = pickRandom(STATUSES, rng);

    points.push({
      id,
      lat: randomInRange(LAT_MIN, LAT_MAX, rng),
      lng: randomInRange(LNG_MIN, LNG_MAX, rng),
      label: `${category.charAt(0).toUpperCase() + category.slice(1)}-${padId(id)}`,
      category,
      value: Math.round(randomInRange(1, 100, rng)),
      timestamp: `2026-05-15T${String(Math.floor(rng() * 24)).padStart(2, '0')}:${String(Math.floor(rng() * 60)).padStart(2, '0')}:00Z`,
      status,
      metadata: {},
    });
  }

  return points;
}
