<script setup lang="ts">
import { ref, computed, onMounted, onUnmounted, nextTick } from 'vue'
import { generateInfiniteScrollData, generateVirtualScrollData } from 'shared'
import type { InfiniteScrollItem, VirtualScrollItem } from 'shared'
import { useVirtualizer } from '@tanstack/vue-virtual'

// --- Infinite Scroll ---
const INITIAL_LOAD = 200
const BATCH_SIZE = 50

const allInfiniteItems = generateInfiniteScrollData(500)
const infiniteItems = ref<InfiniteScrollItem[]>([])
const isLoadingMore = ref(false)
const infiniteScrollContainer = ref<HTMLElement | null>(null)
const sentinelRef = ref<HTMLElement | null>(null)
let observer: IntersectionObserver | null = null

function loadMore() {
  if (isLoadingMore.value) return
  isLoadingMore.value = true
  setTimeout(() => {
    const nextBatch = allInfiniteItems.slice(infiniteItems.value.length, infiniteItems.value.length + BATCH_SIZE)
    infiniteItems.value = [...infiniteItems.value, ...nextBatch]
    isLoadingMore.value = false
  }, 300)
}

onMounted(() => {
  infiniteItems.value = allInfiniteItems.slice(0, INITIAL_LOAD)

  nextTick(() => {
    if (sentinelRef.value) {
      observer = new IntersectionObserver(
        (entries) => {
          if (entries[0].isIntersecting) {
            loadMore()
          }
        },
        {
          root: infiniteScrollContainer.value,
          threshold: 0.1,
        }
      )
      observer.observe(sentinelRef.value)
    }
  })
})

onUnmounted(() => {
  if (observer) {
    observer.disconnect()
  }
})

function getInitials(name: string): string {
  return name
    .split(' ')
    .map((part) => part[0])
    .join('')
    .toUpperCase()
    .slice(0, 2)
}

// --- Virtual Scroll ---
const virtualItems = ref<VirtualScrollItem[]>(generateVirtualScrollData(1000))
const virtualScrollContainer = ref<HTMLElement | null>(null)

const virtualizer = useVirtualizer(computed(() => ({
  count: virtualItems.value.length,
  getScrollElement: () => virtualScrollContainer.value,
  estimateSize: () => 48,
  overscan: 5,
})))

const virtualRows = computed(() => virtualizer.value.getVirtualItems())
const totalVirtualSize = computed(() => virtualizer.value.getTotalSize())

function getStatusColor(status: string): string {
  switch (status) {
    case 'success':
      return 'bg-green-100 text-green-800'
    case 'warning':
      return 'bg-yellow-100 text-yellow-800'
    case 'error':
      return 'bg-red-100 text-red-800'
    case 'info':
      return 'bg-blue-100 text-blue-800'
    default:
      return 'bg-gray-100 text-gray-800'
  }
}

function formatValue(value: number): string {
  return value.toLocaleString('en-US', { minimumFractionDigits: 2, maximumFractionDigits: 2 })
}
</script>

<template>
  <div class="p-6">
    <h1 class="text-3xl font-bold text-gray-900 mb-6">Data Page</h1>

    <div class="grid grid-cols-1 lg:grid-cols-2 gap-6">
      <!-- Section 1: Infinite Scroll List -->
      <div class="flex flex-col">
        <h2 class="text-xl font-semibold text-gray-800 mb-3">
          Infinite Scroll List ({{ infiniteItems.length }} items loaded)
        </h2>

        <div
          ref="infiniteScrollContainer"
          data-test="infinite-scroll-container"
          class="h-[600px] overflow-y-auto border border-gray-200 rounded-lg bg-white"
        >
          <div
            v-for="item in infiniteItems"
            :key="item.id"
            :data-test="`infinite-scroll-item-${item.id}`"
            class="flex items-center gap-3 p-3 border-b border-gray-100 hover:bg-gray-50"
          >
            <div
              class="w-10 h-10 rounded-full flex items-center justify-center text-white text-sm font-medium shrink-0"
              :style="{ backgroundColor: item.avatar }"
            >
              {{ getInitials(item.name) }}
            </div>
            <div class="flex-1 min-w-0">
              <p class="text-sm font-medium text-gray-900 truncate">{{ item.name }}</p>
              <p class="text-xs text-gray-500 truncate">{{ item.description }}</p>
              <div class="flex flex-wrap gap-1 mt-1">
                <span
                  v-for="tag in item.tags"
                  :key="tag"
                  class="inline-block px-1.5 py-0.5 text-xs bg-indigo-100 text-indigo-700 rounded"
                >
                  {{ tag }}
                </span>
              </div>
            </div>
          </div>

          <div
            v-if="isLoadingMore"
            data-test="infinite-scroll-loading"
            class="flex items-center justify-center p-4"
          >
            <div class="w-6 h-6 border-2 border-indigo-500 border-t-transparent rounded-full animate-spin"></div>
            <span class="ml-2 text-sm text-gray-500">Loading more...</span>
          </div>

          <div
            ref="sentinelRef"
            data-test="infinite-scroll-sentinel"
            class="h-4"
          ></div>
        </div>
      </div>

      <!-- Section 2: Virtual Scroll List -->
      <div class="flex flex-col">
        <h2 class="text-xl font-semibold text-gray-800 mb-1">
          Virtual Scroll List
        </h2>
        <p class="text-sm text-gray-500 mb-3">
          Showing {{ virtualRows.length }} of {{ virtualItems.length }} items
        </p>

        <div
          ref="virtualScrollContainer"
          data-test="virtual-scroll-container"
          class="h-[600px] overflow-y-auto border border-gray-200 rounded-lg bg-white"
        >
          <div
            class="relative w-full"
            :style="{ height: `${totalVirtualSize}px` }"
          >
            <div
              v-for="virtualRow in virtualRows"
              :key="virtualRow.index"
              :data-test="`virtual-scroll-item-${virtualItems[virtualRow.index].id}`"
              class="absolute top-0 left-0 w-full flex items-center px-4 border-b border-gray-100 hover:bg-gray-50"
              :style="{
                height: `${virtualRow.size}px`,
                transform: `translateY(${virtualRow.start}px)`,
              }"
            >
              <span class="w-12 text-xs text-gray-400 font-mono">
                #{{ virtualItems[virtualRow.index].id }}
              </span>
              <span class="flex-1 text-sm font-medium text-gray-900 truncate">
                {{ virtualItems[virtualRow.index].name }}
              </span>
              <span class="w-24 text-sm text-gray-600 text-right mr-3">
                {{ formatValue(virtualItems[virtualRow.index].value) }}
              </span>
              <span
                class="px-2 py-0.5 text-xs font-medium rounded-full"
                :class="getStatusColor(virtualItems[virtualRow.index].status)"
              >
                {{ virtualItems[virtualRow.index].status }}
              </span>
            </div>
          </div>
        </div>
      </div>
    </div>
  </div>
</template>
