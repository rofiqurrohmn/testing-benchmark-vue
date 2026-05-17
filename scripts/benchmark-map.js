#!/usr/bin/env node
// Measures map rendering, mode switching, panning FPS, and filter reactivity
import puppeteer from 'puppeteer';
import { writeFileSync, mkdirSync } from 'fs';

const RESULTS_DIR = 'results/raw';
mkdirSync(RESULTS_DIR, { recursive: true });

const SIZES = ['small', 'medium', 'large'];
const MODES = ['raw', 'cluster', 'heatmap', 'hybrid'];

const EIGHT_DIRECTIONS = [
  { x: 0, y: -100 },   // UP
  { x: 100, y: -100 }, // UP-RIGHT
  { x: 100, y: 0 },    // RIGHT
  { x: 100, y: 100 },  // DOWN-RIGHT
  { x: 0, y: 100 },    // DOWN
  { x: -100, y: 100 }, // DOWN-LEFT
  { x: -100, y: 0 },   // LEFT
  { x: -100, y: -100 },// UP-LEFT
];

async function panMap(page, direction) {
  const mapEl = await page.$('[data-test="leaflet-map"]');
  if (!mapEl) return;
  const box = await mapEl.boundingBox();
  if (!box) return;
  const cx = box.x + box.width / 2;
  const cy = box.y + box.height / 2;
  await page.mouse.move(cx, cy);
  await page.mouse.down();
  await page.mouse.move(cx + direction.x, cy + direction.y, { steps: 10 });
  await page.mouse.up();
}

function parseFPSFromTrace(traceBuffer) {
  const trace = JSON.parse(traceBuffer.toString());
  const frames = trace.traceEvents.filter(e => e.name === 'DrawFrame');
  if (frames.length < 2) return { average: 0, min: 0, longTasks: 0 };

  const durations = [];
  for (let i = 1; i < frames.length; i++) {
    durations.push((frames[i].ts - frames[i - 1].ts) / 1000); // ms
  }

  const fps = durations.map(d => 1000 / d);
  const average = Math.round(fps.reduce((a, b) => a + b, 0) / fps.length);
  const min = Math.round(Math.min(...fps));

  const longTasks = trace.traceEvents.filter(
    e => e.name === 'RunTask' && e.dur && e.dur > 50000
  ).length;

  return { average, min, longTasks };
}

async function measureMapPerformance(page, datasetSize, mode) {
  // Reset map mode ready flag
  await page.evaluate(() => { window.__mapModeReady = false; window.__filterApplied = false; });

  // Select dataset size
  await page.click(`[data-test="select-dataset"]`);
  await page.waitForTimeout(300);
  // Click the option (implementation may vary)
  await page.evaluate((size) => {
    const el = document.querySelector(`[data-test="select-dataset"]`);
    if (el) el.value = size;
    el?.dispatchEvent(new Event('change'));
  }, datasetSize);
  await page.waitForTimeout(2000);

  // Measure mode switch
  const switchStart = Date.now();
  await page.click(`[data-test="btn-mode-${mode}"]`);
  await page.waitForFunction(() => window.__mapModeReady === true, { timeout: 30000 });
  const switchEnd = Date.now();

  // Measure FPS during pan
  await page.tracing.start({ categories: ['devtools.timeline'] });
  for (const dir of EIGHT_DIRECTIONS) {
    await panMap(page, dir);
    await page.waitForTimeout(500);
  }
  const traceBuffer = await page.tracing.stop();
  const fps = parseFPSFromTrace(traceBuffer);

  // Measure filter reactivity
  await page.evaluate(() => { window.__filterApplied = false; });
  const filterStart = Date.now();
  await page.click('[data-test="filter-category-drone"]');
  await page.waitForFunction(() => window.__filterApplied === true, { timeout: 10000 });
  const filterEnd = Date.now();

  // Reset filter
  await page.click('[data-test="filter-category-drone"]');
  await page.waitForTimeout(300);

  return {
    dataset_size: datasetSize,
    mode,
    mode_switch_ms: switchEnd - switchStart,
    pan_avg_fps: fps.average,
    pan_min_fps: fps.min,
    long_tasks: fps.longTasks,
    filter_ms: filterEnd - filterStart,
  };
}

async function runForStack(url, label) {
  const browser = await puppeteer.launch({ headless: 'new', args: ['--no-sandbox'] });
  const page = await browser.newPage();
  await page.goto(url + '/map', { waitUntil: 'networkidle0', timeout: 30000 });
  await page.waitForTimeout(2000);

  const results = [];
  for (const size of SIZES) {
    for (const mode of MODES) {
      console.log(`  ${label}: ${size} / ${mode}`);
      const result = await measureMapPerformance(page, size, mode);
      results.push(result);
    }
  }

  await browser.close();
  return { label, results };
}

async function main() {
  console.log('=== Map Performance Benchmark ===');

  const resultA = await runForStack('http://localhost:4001', 'stack-a');
  const resultB = await runForStack('http://localhost:4002', 'stack-b');

  writeFileSync(
    `${RESULTS_DIR}/map-benchmark.json`,
    JSON.stringify([resultA, resultB], null, 2)
  );

  console.log('Map benchmark complete.');
}

main().catch(console.error);
