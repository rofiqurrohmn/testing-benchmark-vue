<script setup lang="ts">
import { computed, watch } from 'vue';
import { useMapStore } from '@/stores/map';
import type { MapMode, DatasetSize } from 'shared';
import LeafletMap from '@/components/map/LeafletMap.vue';

const store = useMapStore();

const datasetOptions: { label: string; value: DatasetSize }[] = [
  { label: 'Small (1K)', value: 'small' },
  { label: 'Medium (5K)', value: 'medium' },
  { label: 'Large (10K)', value: 'large' },
  { label: 'Stress (50K)', value: 'stress' },
];

const modes: { label: string; value: MapMode }[] = [
  { label: 'Raw', value: 'raw' },
  { label: 'Cluster', value: 'cluster' },
  { label: 'Heatmap', value: 'heatmap' },
  { label: 'Hybrid', value: 'hybrid' },
];

const categories = ['drone', 'controller', 'station', 'incident'] as const;
const statuses = ['active', 'inactive', 'warning'] as const;

const selectedDataset = computed({
  get: () => store.datasetSize,
  set: (val: DatasetSize) => store.loadDataset(val),
});

const totalPoints = computed(() => store.points.length);
const filteredPointsCount = computed(() => store.filteredPoints.length);

function isCategoryActive(category: string): boolean {
  return store.categoryFilters.length === 0 || store.categoryFilters.includes(category);
}

function isStatusActive(status: string): boolean {
  return store.statusFilters.length === 0 || store.statusFilters.includes(status);
}

function toggleCategory(category: string) {
  store.toggleCategoryFilter(category);
  (window as Record<string, unknown>).__filterApplied = true;
}

function toggleStatus(status: string) {
  store.toggleStatusFilter(status);
  (window as Record<string, unknown>).__filterApplied = true;
}

function onRenderTime(ms: number) {
  store.lastRenderTime = ms;
}

function onModeReady() {
  (window as Record<string, unknown>).__mapModeReady = true;
}

watch(
  () => [store.categoryFilters, store.statusFilters],
  () => {
    (window as Record<string, unknown>).__filterApplied = true;
  },
  { deep: true },
);
</script>

<template>
  <q-page padding>
    <div class="row q-col-gutter-md">
      <!-- Controls Panel -->
      <div class="col-12 col-md-3">
        <q-card flat bordered>
          <q-card-section>
            <div class="text-subtitle1 q-mb-sm">Map Controls</div>

            <!-- Dataset Size -->
            <q-select
              v-model="selectedDataset"
              :options="datasetOptions"
              emit-value
              map-options
              label="Dataset Size"
              dense
              outlined
              data-test="select-dataset"
              class="q-mb-md"
            />

            <!-- Mode Toggle -->
            <div class="text-caption q-mb-xs">Mode</div>
            <q-btn-group spread class="q-mb-md">
              <q-btn
                v-for="m in modes"
                :key="m.value"
                :label="m.label"
                :color="store.mode === m.value ? 'primary' : undefined"
                :flat="store.mode !== m.value"
                :data-test="`btn-mode-${m.value}`"
                @click="store.setMode(m.value)"
              />
            </q-btn-group>

            <!-- Actions -->
            <div class="text-caption q-mb-xs">Actions</div>
            <div class="q-gutter-sm q-mb-md">
              <q-btn
                label="Add 100"
                color="positive"
                size="sm"
                outline
                data-test="btn-add-points"
                @click="store.addPoints(100)"
              />
              <q-btn
                label="Remove 100"
                color="negative"
                size="sm"
                outline
                data-test="btn-remove-points"
                @click="store.removePoints(100)"
              />
              <q-btn
                label="Reset"
                color="grey"
                size="sm"
                outline
                data-test="btn-reset"
                @click="store.resetDataset()"
              />
            </div>

            <!-- Category Filters -->
            <div class="text-caption q-mb-xs">Category Filters</div>
            <div class="q-mb-md">
              <q-checkbox
                v-for="cat in categories"
                :key="cat"
                :model-value="isCategoryActive(cat)"
                :label="cat"
                :data-test="`filter-category-${cat}`"
                dense
                class="q-mr-sm"
                @update:model-value="toggleCategory(cat)"
              />
            </div>

            <!-- Status Filters -->
            <div class="text-caption q-mb-xs">Status Filters</div>
            <div class="q-mb-md">
              <q-checkbox
                v-for="s in statuses"
                :key="s"
                :model-value="isStatusActive(s)"
                :label="s"
                :data-test="`filter-status-${s}`"
                dense
                class="q-mr-sm"
                @update:model-value="toggleStatus(s)"
              />
            </div>

            <!-- Stats -->
            <div class="text-caption q-mb-xs">Stats</div>
            <div class="q-gutter-xs">
              <q-chip
                dense
                color="blue-2"
                text-color="blue-9"
                data-test="stats-total-points"
              >
                Total: {{ totalPoints }}
              </q-chip>
              <q-chip
                dense
                color="green-2"
                text-color="green-9"
                data-test="stats-filtered-points"
              >
                Filtered: {{ filteredPointsCount }}
              </q-chip>
              <q-chip
                dense
                color="orange-2"
                text-color="orange-9"
                data-test="stats-render-time"
              >
                Render: {{ store.lastRenderTime.toFixed(1) }}ms
              </q-chip>
            </div>
          </q-card-section>
        </q-card>
      </div>

      <!-- Map Container -->
      <div class="col-12 col-md-9" data-test="map-container">
        <LeafletMap
          :mode="store.mode"
          :points="store.filteredPoints"
          @render-time="onRenderTime"
          @mode-ready="onModeReady"
        />
      </div>
    </div>
  </q-page>
</template>
