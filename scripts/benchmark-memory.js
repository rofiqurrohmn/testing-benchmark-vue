#!/usr/bin/env node
// Measures heap memory at various interaction stages
import puppeteer from 'puppeteer';
import { writeFileSync, mkdirSync } from 'fs';

const RESULTS_DIR = 'results/raw';
mkdirSync(RESULTS_DIR, { recursive: true });

function getHeapMB(metrics) {
  const heap = metrics.metrics.find(m => m.name === 'JSHeapUsedSize');
  return heap ? Math.round(heap.value / 1024 / 1024 * 100) / 100 : 0;
}

async function measureMemory(url, label) {
  const browser = await puppeteer.launch({ headless: 'new', args: ['--no-sandbox'] });
  const page = await browser.newPage();
  const client = await page.createCDPSession();
  await client.send('Performance.enable');

  // Initial load
  await page.goto(url, { waitUntil: 'networkidle0', timeout: 30000 });
  await page.waitForTimeout(1000);
  const idle = await client.send('Performance.getMetrics');

  // Navigate through pages
  await page.click('[data-test="nav-dashboard"]').catch(() => {});
  await page.waitForTimeout(500);
  await page.click('[data-test="nav-forms"]').catch(() => {});
  await page.waitForTimeout(500);
  await page.click('[data-test="nav-components"]').catch(() => {});
  await page.waitForTimeout(500);
  await page.click('[data-test="btn-open-modal"]').catch(() => {});
  await page.waitForTimeout(300);
  await page.keyboard.press('Escape');
  await page.waitForTimeout(300);

  const afterInteraction = await client.send('Performance.getMetrics');

  // Navigate to map with medium dataset
  await page.click('[data-test="nav-map"]').catch(() => {});
  await page.waitForTimeout(2000);
  await page.click('[data-test="select-dataset"]').catch(() => {});
  await page.waitForTimeout(500);

  const afterMapLoad = await client.send('Performance.getMetrics');

  // Force GC and measure again
  await client.send('HeapProfiler.collectGarbage');
  await page.waitForTimeout(1000);
  const afterGC = await client.send('Performance.getMetrics');

  await browser.close();

  return {
    label,
    heap_idle_mb: getHeapMB(idle),
    heap_after_interaction_mb: getHeapMB(afterInteraction),
    heap_after_map_mb: getHeapMB(afterMapLoad),
    heap_after_gc_mb: getHeapMB(afterGC),
  };
}

async function main() {
  console.log('=== Memory Benchmark ===');

  const resultA = await measureMemory('http://localhost:4001', 'stack-a');
  console.log('Stack A:', resultA);

  const resultB = await measureMemory('http://localhost:4002', 'stack-b');
  console.log('Stack B:', resultB);

  writeFileSync(
    `${RESULTS_DIR}/memory-profile.json`,
    JSON.stringify([resultA, resultB], null, 2)
  );

  console.log('Memory benchmark complete.');
}

main().catch(console.error);
