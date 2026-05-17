# Vue 3 Stack Benchmark

Perbandingan performa antara **Stack A** (Vite + Tailwind CSS v4 + shadcn-vue) vs **Stack B** (Quasar Framework).

## Struktur Monorepo

```
├── packages/
│   ├── shared/          # Mock data & benchmark interfaces
│   ├── stack-a/         # Vite + Tailwind CSS v4 + shadcn-vue
│   └── stack-b/         # Quasar Framework
├── scripts/             # Benchmark scripts
├── results/             # Output benchmark (auto-generated)
└── .github/workflows/   # CI pipeline
```

## Prerequisites

| Tool | Versi Minimum | Keterangan |
|------|---------------|------------|
| Node.js | 22.x | Runtime |
| pnpm | 9.x | Package manager |
| bash | - | Untuk menjalankan shell scripts (Git Bash / WSL di Windows) |
| hyperfine | - | Build time benchmark |
| Google Chrome | - | Lighthouse & Puppeteer |
| lighthouse | - | `npm i -g lighthouse` |

### Install Prerequisites (opsional, untuk benchmark lengkap)

```bash
# Hyperfine (build time measurement)
# macOS
brew install hyperfine
# Windows (scoop)
scoop install hyperfine
# Linux
cargo install hyperfine

# Lighthouse CLI
npm install -g lighthouse

# Puppeteer (sudah termasuk di devDependencies)
```

## Instalasi

```bash
# Clone repository
git clone <repo-url>
cd benchmark

# Install semua dependencies
pnpm install
```

## Development

```bash
# Jalankan Stack A (Vite + Tailwind + shadcn-vue)
pnpm dev:a
# → http://localhost:5173

# Jalankan Stack B (Quasar)
pnpm dev:b
# → http://localhost:9000
```

## Build

```bash
# Build Stack A
pnpm build:a

# Build Stack B
pnpm build:b

# Build keduanya
pnpm build:a && pnpm build:b
```

## Menjalankan Benchmark

### Semua Benchmark Sekaligus

```bash
# Jalankan semua benchmark secara berurutan dan generate report
pnpm benchmark:all
```

### Benchmark Individual

```bash
# 1. Build Time (cold & warm build via hyperfine)
pnpm benchmark:build

# 2. Bundle Size (JS/CSS raw, gzip, brotli)
pnpm benchmark:bundle

# 3. Lighthouse Performance (5 runs per stack)
#    Membutuhkan kedua stack sudah di-build terlebih dahulu
pnpm benchmark:serve   # Terminal 1: serve kedua stack
pnpm benchmark:lighthouse  # Terminal 2: jalankan lighthouse

# 4. Memory Usage (Puppeteer + Chrome DevTools Protocol)
pnpm benchmark:serve   # Terminal 1
pnpm benchmark:memory  # Terminal 2

# 5. Map Performance (render time, FPS, mode switch)
pnpm benchmark:serve   # Terminal 1
pnpm benchmark:map     # Terminal 2

# 6. HMR Speed
pnpm benchmark:hmr

# 7. DX Metrics (node_modules size, LOC, TypeScript errors)
pnpm benchmark:dx

# 8. Generate Report dari semua hasil
pnpm benchmark:report
```

### Serve Built Stacks

```bash
# Serve kedua stack yang sudah di-build untuk testing manual
pnpm benchmark:serve
# Stack A → http://localhost:4001
# Stack B → http://localhost:4002
```

## Hasil Benchmark

Setelah menjalankan benchmark, hasil tersimpan di:

```
results/
├── build-times.json
├── bundle-sizes.json
├── lighthouse.json
├── memory.json
├── map-performance.json
├── hmr.json
├── dx-metrics.json
└── report.md          ← Ringkasan lengkap
```

Buka `results/report.md` untuk melihat perbandingan lengkap.

## Halaman yang Dibenchmark

Kedua stack mengimplementasikan 5 halaman identik:

| Halaman | Fitur |
|---------|-------|
| Dashboard | Stats cards, Line/Bar chart, sortable/filterable table |
| Forms | Basic form + multi-step form dengan validasi |
| Components | Buttons, badges, modal, toast, tabs, accordion, dll |
| Data | Infinite scroll + virtual scroll |
| Map | Leaflet dengan 4 mode: raw markers, cluster, heatmap, hybrid |

## Catatan Penting

- Leaflet **tidak** dibungkus dalam Vue reactivity (imperative API langsung)
- Versi Leaflet identik di kedua stack: `1.9.4` + markercluster `1.5.3` + heat `0.2.0`
- Tidak ada manual chunk splitting — menggunakan default framework config
- Semua elemen interaktif memiliki atribut `data-test` untuk automation
- Stack B membutuhkan `@quasar/app-vite@2.0.9` (kompatibel dengan Node 22.x)

## Scripts Reference

| Script | Command | Deskripsi |
|--------|---------|-----------|
| `dev:a` | `pnpm dev:a` | Dev server Stack A |
| `dev:b` | `pnpm dev:b` | Dev server Stack B |
| `build:a` | `pnpm build:a` | Production build Stack A |
| `build:b` | `pnpm build:b` | Production build Stack B |
| `benchmark:build` | `pnpm benchmark:build` | Ukur build time |
| `benchmark:bundle` | `pnpm benchmark:bundle` | Ukur bundle size |
| `benchmark:lighthouse` | `pnpm benchmark:lighthouse` | Lighthouse audit |
| `benchmark:memory` | `pnpm benchmark:memory` | Memory profiling |
| `benchmark:map` | `pnpm benchmark:map` | Map rendering perf |
| `benchmark:hmr` | `pnpm benchmark:hmr` | HMR speed |
| `benchmark:dx` | `pnpm benchmark:dx` | Developer experience metrics |
| `benchmark:report` | `pnpm benchmark:report` | Generate report.md |
| `benchmark:serve` | `pnpm benchmark:serve` | Serve built stacks |
| `benchmark:all` | `pnpm benchmark:all` | Jalankan semua benchmark |
