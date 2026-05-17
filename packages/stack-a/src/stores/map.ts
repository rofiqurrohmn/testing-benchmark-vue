import { defineStore } from 'pinia';
import { ref, computed } from 'vue';
import type { GeoPoint, DatasetSize, MapMode } from 'shared';
import { generateGeoPoints, generateAdditionalPoints, DATASET_SIZES } from 'shared';

export const useMapStore = defineStore('map', () => {
  const datasetSize = ref<DatasetSize>('small');
  const mode = ref<MapMode>('raw');
  const points = ref<GeoPoint[]>([]);
  const categoryFilters = ref<string[]>([]);
  const statusFilters = ref<string[]>([]);
  const lastRenderTime = ref(0);
  const currentZoom = ref(7);

  const filteredPoints = computed(() => {
    let result = points.value;
    if (categoryFilters.value.length > 0) {
      result = result.filter((p) => categoryFilters.value.includes(p.category));
    }
    if (statusFilters.value.length > 0) {
      result = result.filter((p) => statusFilters.value.includes(p.status));
    }
    return result;
  });

  function loadDataset(size: DatasetSize) {
    datasetSize.value = size;
    points.value = generateGeoPoints(DATASET_SIZES[size]);
    categoryFilters.value = [];
    statusFilters.value = [];
  }

  function addPoints(count = 100) {
    const additional = generateAdditionalPoints(points.value.length, count);
    points.value = [...points.value, ...additional];
  }

  function removePoints(count = 100) {
    points.value = points.value.slice(0, Math.max(0, points.value.length - count));
  }

  function resetDataset() {
    loadDataset(datasetSize.value);
  }

  function setMode(newMode: MapMode) {
    mode.value = newMode;
  }

  function toggleCategoryFilter(category: string) {
    const idx = categoryFilters.value.indexOf(category);
    if (idx >= 0) {
      categoryFilters.value.splice(idx, 1);
    } else {
      categoryFilters.value.push(category);
    }
  }

  function toggleStatusFilter(status: string) {
    const idx = statusFilters.value.indexOf(status);
    if (idx >= 0) {
      statusFilters.value.splice(idx, 1);
    } else {
      statusFilters.value.push(status);
    }
  }

  // Initialize with small dataset
  loadDataset('small');

  return {
    datasetSize,
    mode,
    points,
    categoryFilters,
    statusFilters,
    lastRenderTime,
    currentZoom,
    filteredPoints,
    loadDataset,
    addPoints,
    removePoints,
    resetDataset,
    setMode,
    toggleCategoryFilter,
    toggleStatusFilter,
  };
});
