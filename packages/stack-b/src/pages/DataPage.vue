<script setup lang="ts">
import { ref, computed, onMounted } from 'vue'
import { useVirtualizer } from '@tanstack/vue-virtual'
import { generateInfiniteScrollData, generateVirtualScrollData } from 'shared'
import type { InfiniteScrollItem, VirtualScrollItem } from 'shared'

// Infinite Scroll State
const infiniteItems = ref<InfiniteScrollItem[]>([])
const infiniteLoaded = ref(0)

function loadInitialItems() {
  const data = generateInfiniteScrollData(200, 0)
  infiniteItems.value = data
  infiniteLoaded.value = 200
}

function onLoadMore(index: number, done: (stop?: boolean) => void) {
  const newItems = generateInfiniteScrollData(50, infiniteLoaded.value)
  infiniteItems.value = [...infiniteItems.value, ...newItems]
  infiniteLoaded.value += 50
  done()
}

// Virtual Scroll State
const virtualItems = ref<VirtualScrollItem[]>([])
const virtualContainerRef = ref<HTMLElement | null>(null)

onMounted(() => {
  loadInitialItems()
  virtualItems.value = generateVirtualScrollData(1000)
})

const virtualizer = useVirtualizer({
  count: computed(() => virtualItems.value.length),
  getScrollElement: () => virtualContainerRef.value,
  estimateSize: () => 48,
  overscan: 5,
})

const virtualRows = computed(() => virtualizer.value.getVirtualItems())
const totalVirtualSize = computed(() => virtualizer.value.getTotalSize())

function getInitials(name: string): string {
  return name
    .split(' ')
    .map((w) => w[0])
    .join('')
    .toUpperCase()
    .slice(0, 2)
}

function getAvatarColor(id: number): string {
  const colors = ['red', 'pink', 'purple', 'deep-purple', 'indigo', 'blue', 'cyan', 'teal', 'green', 'orange']
  return colors[id % colors.length]
}

function getStatusColor(status: string): string {
  switch (status) {
    case 'success':
      return 'positive'
    case 'warning':
      return 'warning'
    case 'error':
      return 'negative'
    case 'info':
      return 'info'
    default:
      return 'grey'
  }
}

function formatValue(value: number): string {
  return value.toLocaleString('en-US', { minimumFractionDigits: 2, maximumFractionDigits: 2 })
}
</script>

<template>
  <q-page padding>
    <div class="row q-col-gutter-md">
      <!-- Infinite Scroll Section -->
      <div class="col-12 col-md-6">
        <q-card>
          <q-card-section>
            <div class="text-h6">Infinite Scroll List</div>
            <div class="text-caption text-grey">{{ infiniteItems.length }} items loaded</div>
          </q-card-section>

          <q-separator />

          <q-card-section style="height: 600px; overflow: auto; padding: 0" data-test="infinite-scroll-container">
            <q-infinite-scroll @load="onLoadMore" :offset="250">
              <q-item
                v-for="item in infiniteItems"
                :key="item.id"
                :data-test="`infinite-scroll-item-${item.id}`"
              >
                <q-item-section avatar>
                  <q-avatar :color="getAvatarColor(item.id)" text-color="white" size="40px">
                    {{ getInitials(item.name) }}
                  </q-avatar>
                </q-item-section>

                <q-item-section>
                  <q-item-label>{{ item.name }}</q-item-label>
                  <q-item-label caption>{{ item.description }}</q-item-label>
                </q-item-section>

                <q-item-section side>
                  <div class="row q-gutter-xs">
                    <q-badge
                      v-for="tag in item.tags"
                      :key="tag"
                      outline
                      color="primary"
                      :label="tag"
                    />
                  </div>
                </q-item-section>
              </q-item>

              <template #loading>
                <div class="row justify-center q-my-md" data-test="infinite-scroll-loading">
                  <q-spinner color="primary" size="40px" />
                </div>
              </template>
            </q-infinite-scroll>
          </q-card-section>
        </q-card>
      </div>

      <!-- Virtual Scroll Section -->
      <div class="col-12 col-md-6">
        <q-card>
          <q-card-section>
            <div class="text-h6">Virtual Scroll List</div>
            <div class="text-caption text-grey">
              Showing {{ virtualRows.length }} of {{ virtualItems.length }} items
            </div>
          </q-card-section>

          <q-separator />

          <q-card-section style="height: 600px; overflow: auto; padding: 0" data-test="virtual-scroll-container">
            <div
              ref="virtualContainerRef"
              style="height: 100%; overflow: auto"
            >
              <div :style="{ height: `${totalVirtualSize}px`, width: '100%', position: 'relative' }">
                <div
                  v-for="virtualRow in virtualRows"
                  :key="virtualRow.key"
                  :data-test="`virtual-scroll-item-${virtualItems[virtualRow.index].id}`"
                  :style="{
                    position: 'absolute',
                    top: 0,
                    left: 0,
                    width: '100%',
                    height: '48px',
                    transform: `translateY(${virtualRow.start}px)`,
                  }"
                >
                  <q-item dense style="height: 48px">
                    <q-item-section side>
                      <q-item-label class="text-caption text-grey">
                        #{{ virtualItems[virtualRow.index].id }}
                      </q-item-label>
                    </q-item-section>

                    <q-item-section>
                      <q-item-label>{{ virtualItems[virtualRow.index].name }}</q-item-label>
                    </q-item-section>

                    <q-item-section side>
                      <q-item-label>{{ formatValue(virtualItems[virtualRow.index].value) }}</q-item-label>
                    </q-item-section>

                    <q-item-section side>
                      <q-badge
                        :color="getStatusColor(virtualItems[virtualRow.index].status)"
                        :label="virtualItems[virtualRow.index].status"
                      />
                    </q-item-section>
                  </q-item>
                </div>
              </div>
            </div>
          </q-card-section>
        </q-card>
      </div>
    </div>
  </q-page>
</template>
