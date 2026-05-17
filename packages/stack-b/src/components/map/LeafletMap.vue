<script setup lang="ts">
import { ref, watch, onMounted, onBeforeUnmount } from 'vue';
import L from 'leaflet';
import 'leaflet/dist/leaflet.css';
import 'leaflet.markercluster/dist/MarkerCluster.css';
import 'leaflet.markercluster/dist/MarkerCluster.Default.css';
import 'leaflet.markercluster';
import 'leaflet.heat';
import type { GeoPoint, MapMode } from 'shared';

const props = defineProps<{
  mode: MapMode;
  points: GeoPoint[];
}>();

const emit = defineEmits<{
  modeReady: [];
  renderTime: [ms: number];
}>();

const mapRef = ref<HTMLDivElement | null>(null);

let map: L.Map;
let markersLayer: L.LayerGroup | null = null;
let clusterGroup: L.MarkerClusterGroup | null = null;
let heatLayer: L.HeatLayer | null = null;

const CATEGORY_COLORS: Record<string, string> = {
  drone: '#2196F3',
  controller: '#4CAF50',
  station: '#FF9800',
  incident: '#F44336',
};

function clearAllLayers() {
  if (markersLayer) {
    map.removeLayer(markersLayer);
    markersLayer = null;
  }
  if (clusterGroup) {
    map.removeLayer(clusterGroup);
    clusterGroup = null;
  }
  if (heatLayer) {
    map.removeLayer(heatLayer);
    heatLayer = null;
  }
}

function renderRaw(points: GeoPoint[]) {
  markersLayer = L.layerGroup();
  for (const point of points) {
    const marker = L.circleMarker([point.lat, point.lng], {
      radius: 6,
      color: CATEGORY_COLORS[point.category] || '#999',
      fillColor: CATEGORY_COLORS[point.category] || '#999',
      fillOpacity: 0.7,
      weight: 1,
    });
    marker.bindPopup(`<b>${point.label}</b><br>${point.category} (${point.status})`);
    markersLayer.addLayer(marker);
  }
  map.addLayer(markersLayer);
}

function renderCluster(points: GeoPoint[]) {
  clusterGroup = L.markerClusterGroup();
  for (const point of points) {
    const marker = L.marker([point.lat, point.lng], {
      icon: L.divIcon({
        className: `marker-${point.category}`,
        html: `<div style="width:12px;height:12px;border-radius:50%;background:${CATEGORY_COLORS[point.category]}"></div>`,
        iconSize: [12, 12],
      }),
    });
    marker.bindPopup(`<b>${point.label}</b><br>${point.category} (${point.status})`);
    clusterGroup.addLayer(marker);
  }
  map.addLayer(clusterGroup);
}

function renderHeatmap(points: GeoPoint[]) {
  const heatData: [number, number, number][] = points.map((p) => [
    p.lat,
    p.lng,
    p.value / 100,
  ]);
  heatLayer = L.heatLayer(heatData, {
    radius: 25,
    blur: 15,
    maxZoom: 17,
    gradient: {
      0.0: 'blue',
      0.5: 'yellow',
      1.0: 'red',
    },
  });
  map.addLayer(heatLayer);
}

function renderHybrid(points: GeoPoint[]) {
  renderCluster(points);
  const heatData: [number, number, number][] = points.map((p) => [
    p.lat,
    p.lng,
    p.value / 100,
  ]);
  heatLayer = L.heatLayer(heatData, {
    radius: 25,
    blur: 15,
    maxZoom: 17,
    gradient: {
      0.0: 'blue',
      0.5: 'yellow',
      1.0: 'red',
    },
  });
  map.addLayer(heatLayer);
}

function render(mode: MapMode, points: GeoPoint[]) {
  const start = performance.now();
  clearAllLayers();

  switch (mode) {
    case 'raw':
      renderRaw(points);
      break;
    case 'cluster':
      renderCluster(points);
      break;
    case 'heatmap':
      renderHeatmap(points);
      break;
    case 'hybrid':
      renderHybrid(points);
      break;
  }

  const elapsed = performance.now() - start;
  emit('renderTime', elapsed);
  emit('modeReady');
}

watch(
  () => [props.mode, props.points] as const,
  ([newMode, newPoints]) => {
    if (map) {
      render(newMode, newPoints);
    }
  },
  { deep: true },
);

onMounted(() => {
  if (mapRef.value) {
    map = L.map(mapRef.value).setView([-7.5, 110.0], 7);
    L.tileLayer('https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png', {
      attribution: '&copy; OpenStreetMap contributors',
      maxZoom: 19,
    }).addTo(map);

    render(props.mode, props.points);
  }
});

onBeforeUnmount(() => {
  if (map) {
    map.remove();
  }
});
</script>

<template>
  <div
    ref="mapRef"
    data-test="leaflet-map"
    style="height: 600px; width: 100%"
  />
</template>

<style>
.marker-drone {
  background: transparent;
}
.marker-controller {
  background: transparent;
}
.marker-station {
  background: transparent;
}
.marker-incident {
  background: transparent;
}
</style>
