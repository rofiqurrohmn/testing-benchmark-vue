/**
 * Benchmark specification constants.
 * Shared between both stacks and benchmark scripts.
 */

export type MapMode = 'raw' | 'cluster' | 'heatmap' | 'hybrid';

export interface MapBenchmarkMetrics {
  initial_render_ms: number;
  time_to_interactive_ms: number;
  add_100_points_ms: number;
  remove_100_points_ms: number;
  switch_to_cluster_ms: number;
  switch_to_heatmap_ms: number;
  switch_to_hybrid_ms: number;
  pan_8_directions_avg_fps: number;
  zoom_in_out_10x_avg_fps: number;
  long_task_during_pan: number;
  filter_by_category_ms: number;
  filter_by_status_ms: number;
  heap_after_load_mb: number;
  heap_after_interactions_mb: number;
  heap_after_mode_switch_mb: number;
  by_size: Record<
    'small' | 'medium' | 'large',
    {
      initial_render_ms: number;
      heap_mb: number;
      fps_during_pan: number;
    }
  >;
}

export interface BundleMetrics {
  js_raw_bytes: number;
  js_gzip_bytes: number;
  js_brotli_bytes: number;
  css_raw_bytes: number;
  chunk_count: number;
  largest_chunk_bytes: number;
}

export interface BuildMetrics {
  cold_build_ms: number;
  warm_build_ms: number;
  cold_build_stddev: number;
  warm_build_stddev: number;
}

export interface LighthouseMetrics {
  fcp_ms: number;
  lcp_ms: number;
  tbt_ms: number;
  cls: number;
  tti_ms: number;
  si_ms: number;
  performance_score: number;
}

export interface MemoryMetrics {
  heap_idle_mb: number;
  heap_after_interaction_mb: number;
  heap_after_map_mb: number;
  heap_after_map_interact_mb: number;
}

export interface DxMetrics {
  install_time_fresh_s: number;
  node_modules_size_mb: number;
  package_count: number;
  config_file_count: number;
  config_loc: number;
  typescript_errors: number;
}

export interface FullBenchmarkResult {
  metadata: {
    date: string;
    os: string;
    node_version: string;
    pnpm_version: string;
    cpu: string;
    ram: string;
  };
  stack_a: {
    name: string;
    build: BuildMetrics;
    bundle: BundleMetrics;
    lighthouse: LighthouseMetrics;
    memory: MemoryMetrics;
    map: MapBenchmarkMetrics;
    dx: DxMetrics;
  };
  stack_b: {
    name: string;
    build: BuildMetrics;
    bundle: BundleMetrics;
    lighthouse: LighthouseMetrics;
    memory: MemoryMetrics;
    map: MapBenchmarkMetrics;
    dx: DxMetrics;
  };
}

// Constants for benchmark scripts
export const BENCHMARK_CONFIG = {
  build_runs: 5,
  lighthouse_runs: 5,
  map_dataset_sizes: ['small', 'medium', 'large'] as const,
  map_modes: ['raw', 'cluster', 'heatmap', 'hybrid'] as const,
  map_timeout_ms: 30_000,
  pan_directions: ['up', 'up-right', 'right', 'down-right', 'down', 'down-left', 'left', 'up-left'] as const,
  pan_delay_ms: 500,
  zoom_iterations: 10,
  lighthouse_throttle_cpu: 4,
  ports: {
    stack_a_dev: 5173,
    stack_b_dev: 5174,
    stack_a_prod: 4001,
    stack_b_prod: 4002,
  },
} as const;
