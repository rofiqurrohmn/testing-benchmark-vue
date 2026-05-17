<script setup lang="ts">
import L from 'leaflet'
import 'leaflet.markercluster'
import 'leaflet.markercluster/dist/MarkerCluster.css'
import 'leaflet.markercluster/dist/MarkerCluster.Default.css'
import type { GeoPoint } from 'shared'

const CATEGORY_COLORS: Record<string, string> = {
  drone: '#3b82f6',
  controller: '#22c55e',
  station: '#f97316',
  incident: '#ef4444',
}

let clusterGroup: L.MarkerClusterGroup | null = null

function setup(map: L.Map, points: GeoPoint[]) {
  clear(map)
  clusterGroup = (L as any).markerClusterGroup()

  for (const p of points) {
    const marker = L.circleMarker([p.lat, p.lng], {
      radius: 6,
      color: CATEGORY_COLORS[p.category] ?? '#6b7280',
      fillColor: CATEGORY_COLORS[p.category] ?? '#6b7280',
      fillOpacity: 0.7,
      weight: 1,
    })
    marker.bindPopup(`<b>${p.label}</b><br>Category: ${p.category}<br>Status: ${p.status}`)
    clusterGroup!.addLayer(marker)
  }

  map.addLayer(clusterGroup!)
}

function clear(map?: L.Map) {
  if (clusterGroup && map) {
    map.removeLayer(clusterGroup)
  }
  clusterGroup = null
}

defineExpose({ setup, clear })
</script>

<template>
  <slot />
</template>
