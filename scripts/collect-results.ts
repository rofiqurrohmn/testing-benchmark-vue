#!/usr/bin/env npx tsx
// Collects all benchmark results and generates a markdown report
import { readFileSync, writeFileSync, mkdirSync, existsSync, readdirSync } from 'fs';
import { join } from 'path';

const RAW_DIR = 'results/raw';
const OUTPUT = 'results/report.md';

mkdirSync('results', { recursive: true });

// --- Helpers ---

function readJSON(path: string): unknown | null {
  try {
    if (!existsSync(path)) return null;
    return JSON.parse(readFileSync(path, 'utf-8'));
  } catch {
    console.warn(`Warning: Could not parse ${path}`);
    return null;
  }
}

function formatBytes(bytes: number): string {
  if (bytes < 1024) return `${bytes} B`;
  if (bytes < 1024 * 1024) return `${(bytes / 1024).toFixed(1)} KB`;
  return `${(bytes / (1024 * 1024)).toFixed(2)} MB`;
}

function pctDiff(a: number, b: number): string {
  if (a === 0 && b === 0) return '0%';
  if (a === 0) return '+∞';
  const diff = ((b - a) / a) * 100;
  const sign = diff > 0 ? '+' : '';
  return `${sign}${diff.toFixed(1)}%`;
}

function winner(aVal: number, bVal: number, lowerIsBetter = true): string {
  if (aVal === bVal) return 'Tie';
  if (lowerIsBetter) return aVal < bVal ? '🅰️ Stack A' : '🅱️ Stack B';
  return aVal > bVal ? '🅰️ Stack A' : '🅱️ Stack B';
}

function mean(arr: number[]): number {
  if (arr.length === 0) return 0;
  return arr.reduce((a, b) => a + b, 0) / arr.length;
}

function stddev(arr: number[]): number {
  if (arr.length < 2) return 0;
  const m = mean(arr);
  return Math.sqrt(arr.reduce((sum, v) => sum + (v - m) ** 2, 0) / (arr.length - 1));
}

// --- Parse Hyperfine Results ---

interface HyperfineResult {
  results: Array<{ mean: number; stddev: number; times: number[] }>;
}

function parseHyperfine(path: string): { mean_s: number; stddev_s: number } | null {
  const data = readJSON(path) as HyperfineResult | null;
  if (!data || !data.results || data.results.length === 0) return null;
  const r = data.results[0];
  return { mean_s: r.mean, stddev_s: r.stddev };
}

// --- Parse Lighthouse Results ---

interface LighthouseResult {
  audits: Record<string, { numericValue?: number }>;
  categories: { performance: { score: number } };
}

function parseLighthouse(prefix: string, runs: number): Record<string, number> | null {
  const metrics: Record<string, number[]> = {
    fcp: [], lcp: [], tbt: [], cls: [], tti: [], si: [], score: [],
  };

  for (let i = 1; i <= runs; i++) {
    const data = readJSON(`${RAW_DIR}/${prefix}-${i}.json`) as LighthouseResult | null;
    if (!data || !data.audits) continue;

    const audits = data.audits;
    if (audits['first-contentful-paint']?.numericValue) metrics.fcp.push(audits['first-contentful-paint'].numericValue);
    if (audits['largest-contentful-paint']?.numericValue) metrics.lcp.push(audits['largest-contentful-paint'].numericValue);
    if (audits['total-blocking-time']?.numericValue) metrics.tbt.push(audits['total-blocking-time'].numericValue);
    if (audits['cumulative-layout-shift']?.numericValue) metrics.cls.push(audits['cumulative-layout-shift'].numericValue);
    if (audits['interactive']?.numericValue) metrics.tti.push(audits['interactive'].numericValue);
    if (audits['speed-index']?.numericValue) metrics.si.push(audits['speed-index'].numericValue);
    if (data.categories?.performance?.score != null) metrics.score.push(data.categories.performance.score * 100);
  }

  if (metrics.score.length === 0) return null;

  return {
    fcp: mean(metrics.fcp),
    lcp: mean(metrics.lcp),
    tbt: mean(metrics.tbt),
    cls: mean(metrics.cls),
    tti: mean(metrics.tti),
    si: mean(metrics.si),
    score: mean(metrics.score),
  };
}

// --- Build Report ---

const lines: string[] = [];

function h1(text: string) { lines.push(`# ${text}\n`); }
function h2(text: string) { lines.push(`## ${text}\n`); }
function h3(text: string) { lines.push(`### ${text}\n`); }
function p(text: string) { lines.push(`${text}\n`); }
function table(headers: string[], rows: string[][]) {
  lines.push(`| ${headers.join(' | ')} |`);
  lines.push(`| ${headers.map(() => '---').join(' | ')} |`);
  for (const row of rows) {
    lines.push(`| ${row.join(' | ')} |`);
  }
  lines.push('');
}

// --- Main ---

h1('Benchmark Report: Stack A vs Stack B');
p(`Generated: ${new Date().toISOString()}\n`);

// Summary table
const summaryRows: string[][] = [];

// Build Times
h2('Build Time');

const buildColdA = parseHyperfine(`${RAW_DIR}/build-cold-a.json`);
const buildColdB = parseHyperfine(`${RAW_DIR}/build-cold-b.json`);
const buildWarmA = parseHyperfine(`${RAW_DIR}/build-warm-a.json`);
const buildWarmB = parseHyperfine(`${RAW_DIR}/build-warm-b.json`);

if (buildColdA && buildColdB && buildWarmA && buildWarmB) {
  table(
    ['Metric', 'Stack A', 'Stack B', 'Diff', 'Winner'],
    [
      [
        'Cold Build',
        `${buildColdA.mean_s.toFixed(2)}s ± ${buildColdA.stddev_s.toFixed(2)}s`,
        `${buildColdB.mean_s.toFixed(2)}s ± ${buildColdB.stddev_s.toFixed(2)}s`,
        pctDiff(buildColdA.mean_s, buildColdB.mean_s),
        winner(buildColdA.mean_s, buildColdB.mean_s),
      ],
      [
        'Warm Build',
        `${buildWarmA.mean_s.toFixed(2)}s ± ${buildWarmA.stddev_s.toFixed(2)}s`,
        `${buildWarmB.mean_s.toFixed(2)}s ± ${buildWarmB.stddev_s.toFixed(2)}s`,
        pctDiff(buildWarmA.mean_s, buildWarmB.mean_s),
        winner(buildWarmA.mean_s, buildWarmB.mean_s),
      ],
    ]
  );
  summaryRows.push(['Build Time (Cold)', winner(buildColdA.mean_s, buildColdB.mean_s)]);
  summaryRows.push(['Build Time (Warm)', winner(buildWarmA.mean_s, buildWarmB.mean_s)]);
} else {
  p('*Build time data not available.*');
}

// Bundle Size
h2('Bundle Size');

interface BundleEntry {
  name: string;
  js_raw: number;
  js_gzip: number;
  js_brotli: number;
  css_raw: number;
  css_gzip: number;
  chunks: number;
  largest_chunk: number;
  total_files: number;
}

const bundleData = readJSON(`${RAW_DIR}/bundle-size.json`) as BundleEntry[] | null;

if (bundleData && bundleData.length === 2) {
  const a = bundleData.find(b => b.name === 'stack-a');
  const b = bundleData.find(b => b.name === 'stack-b');

  if (a && b) {
    table(
      ['Metric', 'Stack A', 'Stack B', 'Diff', 'Winner'],
      [
        ['JS (raw)', formatBytes(a.js_raw), formatBytes(b.js_raw), pctDiff(a.js_raw, b.js_raw), winner(a.js_raw, b.js_raw)],
        ['JS (gzip)', formatBytes(a.js_gzip), formatBytes(b.js_gzip), pctDiff(a.js_gzip, b.js_gzip), winner(a.js_gzip, b.js_gzip)],
        ['JS (brotli)', formatBytes(a.js_brotli), formatBytes(b.js_brotli), pctDiff(a.js_brotli, b.js_brotli), winner(a.js_brotli, b.js_brotli)],
        ['CSS (raw)', formatBytes(a.css_raw), formatBytes(b.css_raw), pctDiff(a.css_raw, b.css_raw), winner(a.css_raw, b.css_raw)],
        ['CSS (gzip)', formatBytes(a.css_gzip), formatBytes(b.css_gzip), pctDiff(a.css_gzip, b.css_gzip), winner(a.css_gzip, b.css_gzip)],
        ['Chunks', String(a.chunks), String(b.chunks), pctDiff(a.chunks, b.chunks), winner(a.chunks, b.chunks)],
        ['Largest Chunk', formatBytes(a.largest_chunk), formatBytes(b.largest_chunk), pctDiff(a.largest_chunk, b.largest_chunk), winner(a.largest_chunk, b.largest_chunk)],
        ['Total Files', String(a.total_files), String(b.total_files), '-', '-'],
      ]
    );
    summaryRows.push(['Bundle Size (JS gzip)', winner(a.js_gzip, b.js_gzip)]);
  }
} else {
  p('*Bundle size data not available.*');
}

// Lighthouse
h2('Lighthouse Performance');

const lhA = parseLighthouse('lh-a', 5);
const lhB = parseLighthouse('lh-b', 5);

if (lhA && lhB) {
  table(
    ['Metric', 'Stack A', 'Stack B', 'Diff', 'Winner'],
    [
      ['Performance Score', `${lhA.score.toFixed(1)}`, `${lhB.score.toFixed(1)}`, pctDiff(lhA.score, lhB.score), winner(lhA.score, lhB.score, false)],
      ['FCP (ms)', `${lhA.fcp.toFixed(0)}`, `${lhB.fcp.toFixed(0)}`, pctDiff(lhA.fcp, lhB.fcp), winner(lhA.fcp, lhB.fcp)],
      ['LCP (ms)', `${lhA.lcp.toFixed(0)}`, `${lhB.lcp.toFixed(0)}`, pctDiff(lhA.lcp, lhB.lcp), winner(lhA.lcp, lhB.lcp)],
      ['TBT (ms)', `${lhA.tbt.toFixed(0)}`, `${lhB.tbt.toFixed(0)}`, pctDiff(lhA.tbt, lhB.tbt), winner(lhA.tbt, lhB.tbt)],
      ['CLS', `${lhA.cls.toFixed(4)}`, `${lhB.cls.toFixed(4)}`, pctDiff(lhA.cls, lhB.cls), winner(lhA.cls, lhB.cls)],
      ['TTI (ms)', `${lhA.tti.toFixed(0)}`, `${lhB.tti.toFixed(0)}`, pctDiff(lhA.tti, lhB.tti), winner(lhA.tti, lhB.tti)],
      ['Speed Index (ms)', `${lhA.si.toFixed(0)}`, `${lhB.si.toFixed(0)}`, pctDiff(lhA.si, lhB.si), winner(lhA.si, lhB.si)],
    ]
  );
  summaryRows.push(['Lighthouse Score', winner(lhA.score, lhB.score, false)]);
} else {
  p('*Lighthouse data not available.*');
}

// Memory
h2('Memory Usage');

interface MemoryEntry {
  label: string;
  heap_idle_mb: number;
  heap_after_interaction_mb: number;
  heap_after_map_mb: number;
  heap_after_gc_mb: number;
}

const memData = readJSON(`${RAW_DIR}/memory-profile.json`) as MemoryEntry[] | null;

if (memData && memData.length === 2) {
  const memA = memData.find(m => m.label === 'stack-a');
  const memB = memData.find(m => m.label === 'stack-b');

  if (memA && memB) {
    table(
      ['Stage', 'Stack A (MB)', 'Stack B (MB)', 'Diff', 'Winner'],
      [
        ['Idle', `${memA.heap_idle_mb}`, `${memB.heap_idle_mb}`, pctDiff(memA.heap_idle_mb, memB.heap_idle_mb), winner(memA.heap_idle_mb, memB.heap_idle_mb)],
        ['After Interaction', `${memA.heap_after_interaction_mb}`, `${memB.heap_after_interaction_mb}`, pctDiff(memA.heap_after_interaction_mb, memB.heap_after_interaction_mb), winner(memA.heap_after_interaction_mb, memB.heap_after_interaction_mb)],
        ['After Map Load', `${memA.heap_after_map_mb}`, `${memB.heap_after_map_mb}`, pctDiff(memA.heap_after_map_mb, memB.heap_after_map_mb), winner(memA.heap_after_map_mb, memB.heap_after_map_mb)],
        ['After GC', `${memA.heap_after_gc_mb}`, `${memB.heap_after_gc_mb}`, pctDiff(memA.heap_after_gc_mb, memB.heap_after_gc_mb), winner(memA.heap_after_gc_mb, memB.heap_after_gc_mb)],
      ]
    );
    summaryRows.push(['Memory (After GC)', winner(memA.heap_after_gc_mb, memB.heap_after_gc_mb)]);
  }
} else {
  p('*Memory data not available.*');
}

// Map Performance
h2('Map Performance');

interface MapResult {
  dataset_size: string;
  mode: string;
  mode_switch_ms: number;
  pan_avg_fps: number;
  pan_min_fps: number;
  long_tasks: number;
  filter_ms: number;
}

interface MapStackResult {
  label: string;
  results: MapResult[];
}

const mapData = readJSON(`${RAW_DIR}/map-benchmark.json`) as MapStackResult[] | null;

if (mapData && mapData.length === 2) {
  const mapA = mapData.find(m => m.label === 'stack-a');
  const mapB = mapData.find(m => m.label === 'stack-b');

  if (mapA && mapB) {
    for (const size of ['small', 'medium', 'large']) {
      h3(`Dataset: ${size}`);
      const rowsForSize: string[][] = [];

      for (const mode of ['raw', 'cluster', 'heatmap', 'hybrid']) {
        const rA = mapA.results.find(r => r.dataset_size === size && r.mode === mode);
        const rB = mapB.results.find(r => r.dataset_size === size && r.mode === mode);
        if (!rA || !rB) continue;

        rowsForSize.push([
          mode,
          `${rA.mode_switch_ms}ms`,
          `${rB.mode_switch_ms}ms`,
          `${rA.pan_avg_fps}`,
          `${rB.pan_avg_fps}`,
          `${rA.filter_ms}ms`,
          `${rB.filter_ms}ms`,
        ]);
      }

      table(
        ['Mode', 'Switch A', 'Switch B', 'FPS A', 'FPS B', 'Filter A', 'Filter B'],
        rowsForSize
      );
    }

    // Overall map winner based on average FPS
    const avgFpsA = mean(mapA.results.map(r => r.pan_avg_fps));
    const avgFpsB = mean(mapB.results.map(r => r.pan_avg_fps));
    summaryRows.push(['Map Performance (Avg FPS)', winner(avgFpsA, avgFpsB, false)]);
  }
} else {
  p('*Map performance data not available.*');
}

// HMR
h2('HMR (Hot Module Replacement)');

interface HMRResult {
  stack_a_hmr_ms: string;
  stack_b_hmr_ms: string;
}

const hmrData = readJSON(`${RAW_DIR}/hmr-results.json`) as HMRResult | null;

if (hmrData) {
  const parseHMRTimes = (raw: string): number[] => {
    return raw.split(/\s+/).map(s => parseInt(s.replace('ms', ''), 10)).filter(n => !isNaN(n));
  };

  const timesA = parseHMRTimes(hmrData.stack_a_hmr_ms);
  const timesB = parseHMRTimes(hmrData.stack_b_hmr_ms);

  if (timesA.length > 0 && timesB.length > 0) {
    const meanA = mean(timesA);
    const meanB = mean(timesB);
    const sdA = stddev(timesA);
    const sdB = stddev(timesB);

    table(
      ['Metric', 'Stack A', 'Stack B', 'Diff', 'Winner'],
      [
        ['Mean HMR', `${meanA.toFixed(0)}ms ± ${sdA.toFixed(0)}ms`, `${meanB.toFixed(0)}ms ± ${sdB.toFixed(0)}ms`, pctDiff(meanA, meanB), winner(meanA, meanB)],
        ['Samples', String(timesA.length), String(timesB.length), '-', '-'],
      ]
    );
    summaryRows.push(['HMR Speed', winner(meanA, meanB)]);
  } else {
    p('*HMR timing data could not be parsed.*');
  }
} else {
  p('*HMR data not available.*');
}

// DX Metrics
h2('Developer Experience (DX)');

interface DXStack {
  node_modules_bytes: number;
  package_count: number;
  config_loc: number;
  source_loc: number;
  typescript_errors: number;
}

interface DXResult {
  stack_a: DXStack;
  stack_b: DXStack;
}

const dxData = readJSON(`${RAW_DIR}/dx-metrics.json`) as DXResult | null;

if (dxData) {
  const a = dxData.stack_a;
  const b = dxData.stack_b;

  table(
    ['Metric', 'Stack A', 'Stack B', 'Diff', 'Winner'],
    [
      ['node_modules size', formatBytes(a.node_modules_bytes), formatBytes(b.node_modules_bytes), pctDiff(a.node_modules_bytes, b.node_modules_bytes), winner(a.node_modules_bytes, b.node_modules_bytes)],
      ['Package count', String(a.package_count), String(b.package_count), pctDiff(a.package_count, b.package_count), winner(a.package_count, b.package_count)],
      ['Config LOC', String(a.config_loc), String(b.config_loc), pctDiff(a.config_loc, b.config_loc), winner(a.config_loc, b.config_loc)],
      ['Source LOC', String(a.source_loc), String(b.source_loc), pctDiff(a.source_loc, b.source_loc), '-'],
      ['TypeScript errors', String(a.typescript_errors), String(b.typescript_errors), pctDiff(a.typescript_errors, b.typescript_errors), winner(a.typescript_errors, b.typescript_errors)],
    ]
  );
  summaryRows.push(['DX (node_modules)', winner(a.node_modules_bytes, b.node_modules_bytes)]);
} else {
  p('*DX metrics not available.*');
}

// Summary at the top (insert after title)
const summarySection: string[] = [];
summarySection.push('## Summary\n');
summarySection.push('| Category | Winner |');
summarySection.push('| --- | --- |');
for (const [cat, win] of summaryRows) {
  summarySection.push(`| ${cat} | ${win} |`);
}
summarySection.push('');

// Insert summary after the generated timestamp line
const titleEnd = lines.findIndex(l => l.startsWith('Generated:'));
if (titleEnd >= 0) {
  lines.splice(titleEnd + 1, 0, '', ...summarySection);
}

// Conclusion
lines.push('## Conclusion\n');
const aWins = summaryRows.filter(([, w]) => w.includes('Stack A')).length;
const bWins = summaryRows.filter(([, w]) => w.includes('Stack B')).length;
const ties = summaryRows.filter(([, w]) => w === 'Tie').length;

lines.push(`Out of ${summaryRows.length} categories measured:\n`);
lines.push(`- **Stack A wins**: ${aWins}`);
lines.push(`- **Stack B wins**: ${bWins}`);
if (ties > 0) lines.push(`- **Ties**: ${ties}`);
lines.push('');

if (aWins > bWins) {
  lines.push('**Stack A** leads in the majority of benchmarks.');
} else if (bWins > aWins) {
  lines.push('**Stack B** leads in the majority of benchmarks.');
} else {
  lines.push('Both stacks perform comparably across the measured categories.');
}
lines.push('');

// Write report
writeFileSync(OUTPUT, lines.join('\n'));
console.log(`Report generated: ${OUTPUT}`);
