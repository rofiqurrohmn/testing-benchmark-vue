<script setup lang="ts">
import { onMounted, onUnmounted, watch } from 'vue'
import L from 'leaflet'
import 'leaflet/dist/leaflet.css'
import 'leaflet.markercluster'
import 'leaflet.markercluster/dist/MarkerCluster.css'
import 'leaflet.markercluster/dist/MarkerCluster.Default.css'
import 'leaflet.heat'
import type { GeoPoint, MapMode } from 'shared'

const props = defineProps<{
  mode: MapMode
  points: GeoPoint[]
}>()

const emit = defineEmits<{
  modeReady: []
  renderTime: [ms: number]
}>()

// Fix default marker icon paths
delete (L.Icon.Default.prototype as any)._getIconUrl
L.Icon.Default.mergeOptions({
  iconRetinaUrl: new URL('leaflet/dist/images/marker-icon-2x.png', import.meta.url).href,
  iconUrl: new URL('leaflet/dist/images/marker-icon.png', import.meta.url).href,
  shadowUrl: new URL('leaflet/dist/images/marker-shadow.png', import.meta.url).href,
})

const CATEGORY_COLORS: Record<string, string> = {
  drone: '#3b82f6',
  controller: '#22c55e',
  station: '#f97316',
  incident: '#ef4444',
}

// Plain variables — NOT wrapped in Vue reactivity
let map: L.Map | null = null
let currentLayer: L.LayerGroup | L.MarkerClusterGroup | null = null
let heatLayer: any = null

function clearLayers() {
  if (currentLayer) {
    map?.removeLayer(currentLayer)
    currentLayer = null
  }
  if (heatLayer) {
    map?.removeLayer(heatLayer)
    heatLayer = null
  }
}

function renderRaw(points: GeoPoint[]) {
  if (!map) return
  const group = L.layerGroup()

  for (const p of points) {
    const marker = L.circleMarker([p.lat, p.lng], {
      radius: 6,
      color: CATEGORY_COLORS[p.category] ?? '#6b7280',
      fillColor: CATEGORY_COLORS[p.category] ?? '#6b7280',
      fillOpacity: 0.7,
      weight: 1,
    })
    marker.bindPopup(`<b>${p.label}</b><br>Category: ${p.category}<br>Status: ${p.status}`)
    group.addLayer(marker)
  }

  group.addTo(map)
  currentLayer = group
}

function renderCluster(points: GeoPoint[]) {
  if (!map) return
  const cluster = (L as any).markerClusterGroup()

  for (const p of points) {
    const marker = L.circleMarker([p.lat, p.lng], {
      radius: 6,
      color: CATEGORY_COLORS[p.category] ?? '#6b7280',
      fillColor: CATEGORY_COLORS[p.category] ?? '#6b7280',
      fillOpacity: 0.7,
      weight: 1,
    })
    marker.bindPopup(`<b>${p.label}</b><br>Category: ${p.category}<br>Status: ${p.status}`)
    cluster.addLayer(marker)
  }

  map.addLayer(cluster)
  currentLayer = cluster
}

function renderHeatmap(points: GeoPoint[]) {
  if (!map) return
  const heatData = points.map((p) => [p.lat, p.lng, p.value / 100] as [number, number, number])

  heatLayer = (L as any).heatLayer(heatData, {
    radius: 25,
    blur: 15,
    maxZoom: 17,
    gradient: { 0.0: 'blue', 0.5: 'yellow', 1.0: 'red' },
  })

  heatLayer.addTo(map)
}

function renderHybrid(points: GeoPoint[]) {
  if (!map) return
  renderCluster(points)
  renderHeatmap(points)
}

function renderMode(mode: MapMode, points: GeoPoint[]) {
  clearLayers()

  const start = performance.now()

  switch (mode) {
    case 'raw':
      renderRaw(points)
      break
    case 'cluster':
      renderCluster(points)
      break
    case 'heatmap':
      renderHeatmap(points)
      break
    case 'hybrid':
      renderHybrid(points)
      break
  }

  const elapsed = performance.now() - start
  emit('renderTime', elapsed)
  emit('modeReady')
}

onMounted(() => {
  map = L.map('leaflet-map-el', {
    center: [-7.5, 110.0],
    zoom: 7,
  })

  L.tileLayer('https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png', {
    attribution: '&copy; OpenStreetMap contributors',
    maxZoom: 19,
  }).addTo(map)

  renderMode(props.mode, props.points)
})

onUnmounted(() => {
  clearLayers()
  if (map) {
    map.remove()
    map = null
  }
})

watch(
  () => props.mode,
  (newMode) => {
    renderMode(newMode, props.points)
  }
)

watch(
  () => props.points,
  (newPoints) => {
    renderMode(props.mode, newPoints)
  }
)
</script>

<template>
  <div id="leaflet-map-el" data-test="leaflet-map" class="h-[600px] w-full"></div>
</template>

<style>
/* Ensure leaflet container has proper z-index */
#leaflet-map-el {
  z-index: 0;
}
</style>
