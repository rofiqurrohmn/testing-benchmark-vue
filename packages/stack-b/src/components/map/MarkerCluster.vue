<script setup lang="ts">
import L from 'leaflet';
import 'leaflet.markercluster';
import type { GeoPoint } from 'shared';

let clusterGroup: L.MarkerClusterGroup | null = null;

function setup(map: L.Map, points: GeoPoint[]) {
  clear(map);
  clusterGroup = L.markerClusterGroup();

  for (const point of points) {
    const marker = L.marker([point.lat, point.lng], {
      icon: L.divIcon({
        className: `marker-${point.category}`,
        iconSize: [12, 12],
      }),
    });
    marker.bindPopup(`<b>${point.label}</b><br>${point.category} (${point.status})`);
    clusterGroup.addLayer(marker);
  }

  map.addLayer(clusterGroup);
}

function clear(map: L.Map) {
  if (clusterGroup) {
    map.removeLayer(clusterGroup);
    clusterGroup = null;
  }
}

defineExpose({ setup, clear });
</script>

<template>
  <slot />
</template>
