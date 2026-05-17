<script setup lang="ts">
import { watch, nextTick } from 'vue'
import { useMapStore } from '@/stores/map'
import type { DatasetSize, MapMode } from 'shared'
import LeafletMap from '@/components/map/LeafletMap.vue'

const mapStore = useMapStore()

const categories = ['drone', 'controller', 'station', 'incident'] as const
const statuses = ['active', 'inactive', 'warning'] as const
const modes: MapMode[] = ['raw', 'cluster', 'heatmap', 'hybrid']
const datasets: DatasetSize[] = ['small', 'medium', 'large', 'stress']

function onDatasetChange(event: Event) {
  const size = (event.target as HTMLSelectElement).value as DatasetSize
  mapStore.loadDataset(size)
}

function onModeSwitch(mode: MapMode) {
  mapStore.setMode(mode)
}

function onModeReady() {
  ;(window as any).__mapModeReady = true
}

function onRenderTime(ms: number) {
  mapStore.lastRenderTime = ms
}

function isCategoryActive(cat: string): boolean {
  return mapStore.categoryFilters.includes(cat)
}

function isStatusActive(status: string): boolean {
  return mapStore.statusFilters.includes(status)
}

function toggleCategory(cat: string) {
  mapStore.toggleCategoryFilter(cat)
  ;(window as any).__filterApplied = true
}

function toggleStatus(status: string) {
  mapStore.toggleStatusFilter(status)
  ;(window as any).__filterApplied = true
}
</script>

<template>
  <div class="flex flex-col gap-4 p-4">
    <h1 class="text-2xl font-bold">Map Benchmark</h1>

    <!-- Controls Panel -->
    <div class="flex flex-wrap items-center gap-4 rounded-lg bg-gray-100 p-4 dark:bg-gray-800">
      <!-- Dataset Size -->
      <div class="flex items-center gap-2">
        <label class="text-sm font-medium">Dataset:</label>
        <select
          data-test="select-dataset"
          :value="mapStore.datasetSize"
          class="rounded border border-gray-300 px-2 py-1 text-sm dark:border-gray-600 dark:bg-gray-700"
          @change="onDatasetChange"
        >
          <option v-for="ds in datasets" :key="ds" :value="ds">
            {{ ds }}
          </option>
        </select>
      </div>

      <!-- Mode Buttons -->
      <div class="flex items-center gap-1">
        <button
          v-for="m in modes"
          :key="m"
          :data-test="`btn-mode-${m}`"
          class="rounded px-3 py-1 text-sm font-medium transition-colors"
          :class="mapStore.mode === m
            ? 'bg-blue-600 text-white'
            : 'bg-white text-gray-700 hover:bg-gray-200 dark:bg-gray-700 dark:text-gray-200'"
          @click="onModeSwitch(m)"
        >
          {{ m }}
        </button>
      </div>

      <!-- Action Buttons -->
      <div class="flex items-center gap-2">
        <button
          data-test="btn-add-points"
          class="rounded bg-green-600 px-3 py-1 text-sm text-white hover:bg-green-700"
          @click="mapStore.addPoints(100)"
        >
          +100
        </button>
        <button
          data-test="btn-remove-points"
          class="rounded bg-red-600 px-3 py-1 text-sm text-white hover:bg-red-700"
          @click="mapStore.removePoints(100)"
        >
          -100
        </button>
        <button
          data-test="btn-reset"
          class="rounded bg-gray-600 px-3 py-1 text-sm text-white hover:bg-gray-700"
          @click="mapStore.resetDataset()"
        >
          Reset
        </button>
      </div>
    </div>

    <!-- Filters -->
    <div class="flex flex-wrap gap-6 rounded-lg bg-gray-50 p-4 dark:bg-gray-800/50">
      <!-- Category Filters -->
      <div>
        <span class="mb-1 block text-xs font-semibold uppercase text-gray-500">Category</span>
        <div class="flex flex-wrap gap-2">
          <label
            v-for="cat in categories"
            :key="cat"
            class="flex items-center gap-1 text-sm"
          >
            <input
              type="checkbox"
              :data-test="`filter-category-${cat}`"
              :checked="isCategoryActive(cat)"
              @change="toggleCategory(cat)"
            />
            {{ cat }}
          </label>
        </div>
      </div>

      <!-- Status Filters -->
      <div>
        <span class="mb-1 block text-xs font-semibold uppercase text-gray-500">Status</span>
        <div class="flex flex-wrap gap-2">
          <label
            v-for="s in statuses"
            :key="s"
            class="flex items-center gap-1 text-sm"
          >
            <input
              type="checkbox"
              :data-test="`filter-status-${s}`"
              :checked="isStatusActive(s)"
              @change="toggleStatus(s)"
            />
            {{ s }}
          </label>
        </div>
      </div>
    </div>

    <!-- Stats -->
    <div class="flex gap-6 text-sm">
      <span>
        Total: <strong data-test="stats-total-points">{{ mapStore.points.length }}</strong>
      </span>
      <span>
        Filtered: <strong data-test="stats-filtered-points">{{ mapStore.filteredPoints.length }}</strong>
      </span>
      <span>
        Render: <strong data-test="stats-render-time">{{ mapStore.lastRenderTime.toFixed(1) }}ms</strong>
      </span>
    </div>

    <!-- Map -->
    <div data-test="map-container" class="overflow-hidden rounded-lg border border-gray-200 dark:border-gray-700">
      <LeafletMap
        :mode="mapStore.mode"
        :points="mapStore.filteredPoints"
        @mode-ready="onModeReady"
        @render-time="onRenderTime"
      />
    </div>
  </div>
</template>
