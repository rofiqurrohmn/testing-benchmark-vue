import { seededRandom, pickRandom, padId } from './utils';

export interface TableRow {
  id: number;
  name: string;
  email: string;
  status: 'active' | 'inactive' | 'pending';
  value: number;
  date: string;
  department: string;
}

export interface InfiniteScrollItem {
  id: number;
  avatar: string;
  name: string;
  description: string;
  tags: string[];
}

export interface VirtualScrollItem {
  id: number;
  name: string;
  value: number;
  status: 'success' | 'warning' | 'error' | 'info';
}

const FIRST_NAMES = ['Andi', 'Budi', 'Citra', 'Dewi', 'Eko', 'Fitri', 'Gunawan', 'Hana', 'Irfan', 'Joko', 'Kartika', 'Lukman', 'Maya', 'Nadia', 'Oscar', 'Putri', 'Reza', 'Sari', 'Tono', 'Umar'];
const LAST_NAMES = ['Pratama', 'Wijaya', 'Susanto', 'Hidayat', 'Kurniawan', 'Saputra', 'Nugroho', 'Wibowo', 'Santoso', 'Purnama', 'Setiawan', 'Rahayu', 'Permana', 'Utami', 'Handoko'];
const DEPARTMENTS = ['Engineering', 'Marketing', 'Sales', 'HR', 'Finance', 'Operations', 'Design', 'Product'];
const STATUSES_TABLE = ['active', 'inactive', 'pending'] as const;
const STATUSES_VIRTUAL = ['success', 'warning', 'error', 'info'] as const;
const TAGS = ['vue', 'react', 'typescript', 'javascript', 'python', 'rust', 'go', 'docker', 'kubernetes', 'aws', 'gcp', 'frontend', 'backend', 'devops', 'mobile'];

const SEED = 123;

/**
 * Generate table data for Dashboard page (50 rows).
 */
export function generateTableData(count = 50): TableRow[] {
  const rng = seededRandom(SEED);
  const rows: TableRow[] = [];

  for (let i = 0; i < count; i++) {
    const firstName = pickRandom(FIRST_NAMES, rng);
    const lastName = pickRandom(LAST_NAMES, rng);
    const name = `${firstName} ${lastName}`;

    rows.push({
      id: i + 1,
      name,
      email: `${firstName.toLowerCase()}.${lastName.toLowerCase()}@example.com`,
      status: pickRandom(STATUSES_TABLE, rng),
      value: Math.round(rng() * 10000),
      date: `2026-${String(Math.floor(rng() * 12) + 1).padStart(2, '0')}-${String(Math.floor(rng() * 28) + 1).padStart(2, '0')}`,
      department: pickRandom(DEPARTMENTS, rng),
    });
  }

  return rows;
}

/**
 * Generate infinite scroll items (200 initial + loadable in batches of 50).
 */
export function generateInfiniteScrollData(count = 500): InfiniteScrollItem[] {
  const rng = seededRandom(SEED + 100);
  const items: InfiniteScrollItem[] = [];

  for (let i = 0; i < count; i++) {
    const firstName = pickRandom(FIRST_NAMES, rng);
    const lastName = pickRandom(LAST_NAMES, rng);
    const tagCount = Math.floor(rng() * 3) + 1;
    const tags: string[] = [];
    for (let t = 0; t < tagCount; t++) {
      const tag = pickRandom(TAGS, rng);
      if (!tags.includes(tag)) tags.push(tag);
    }

    items.push({
      id: i + 1,
      avatar: `https://api.dicebear.com/7.x/initials/svg?seed=${firstName}${lastName}`,
      name: `${firstName} ${lastName}`,
      description: `${pickRandom(DEPARTMENTS, rng)} specialist with ${Math.floor(rng() * 15) + 1} years of experience in ${tags.join(', ')}.`,
      tags,
    });
  }

  return items;
}

/**
 * Generate virtual scroll items (1000 pre-loaded).
 */
export function generateVirtualScrollData(count = 1000): VirtualScrollItem[] {
  const rng = seededRandom(SEED + 200);
  const items: VirtualScrollItem[] = [];

  for (let i = 0; i < count; i++) {
    const firstName = pickRandom(FIRST_NAMES, rng);
    const lastName = pickRandom(LAST_NAMES, rng);

    items.push({
      id: i + 1,
      name: `${firstName} ${lastName}`,
      value: Math.round(rng() * 99999),
      status: pickRandom(STATUSES_VIRTUAL, rng),
    });
  }

  return items;
}

/**
 * Chart data for Dashboard.
 */
export function generateLineChartData(points = 100): { labels: string[]; values: number[] } {
  const rng = seededRandom(SEED + 300);
  const labels: string[] = [];
  const values: number[] = [];

  for (let i = 0; i < points; i++) {
    labels.push(`Day ${i + 1}`);
    values.push(Math.round(rng() * 1000 + 200 + Math.sin(i / 10) * 300));
  }

  return { labels, values };
}

export function generateBarChartData(): { labels: string[]; values: number[] } {
  const rng = seededRandom(SEED + 400);
  const months = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];
  const values = months.map(() => Math.round(rng() * 5000 + 1000));

  return { labels: months, values };
}

/**
 * Stats cards data for Dashboard.
 */
export interface StatCard {
  label: string;
  value: number;
  trend: number; // percentage, positive = up
  prefix?: string;
}

export function generateStatsCards(): StatCard[] {
  return [
    { label: 'Total Users', value: 12847, trend: 12.5 },
    { label: 'Revenue', value: 48250, trend: 8.2, prefix: '$' },
    { label: 'Active Sessions', value: 3421, trend: -2.4 },
    { label: 'Conversion Rate', value: 4.8, trend: 1.1 },
  ];
}
