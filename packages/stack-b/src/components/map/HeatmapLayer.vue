<script setup lang="ts">
import L from 'leaflet';
import 'leaflet.heat';
import type { GeoPoint } from 'shared';

let heatLayer: L.HeatLayer | null = null;

function setup(map: L.Map, points: GeoPoint[]) {
  clear(map);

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

function clear(map: L.Map) {
  if (heatLayer) {
    map.removeLayer(heatLayer);
    heatLayer = null;
  }
}

defineExpose({ setup, clear });
</script>

<template>
  <slot />
</template>
