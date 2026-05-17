<script setup lang="ts">
import { ref, computed, watchEffect } from 'vue'
import { Line, Bar } from 'vue-chartjs'
import {
  Chart as ChartJS,
  CategoryScale,
  LinearScale,
  PointElement,
  LineElement,
  BarElement,
  Title,
  Tooltip,
  Legend,
  Filler
} from 'chart.js'
import { generateTableData, generateLineChartData, generateBarChartData, generateStatsCards } from 'shared'
import type { TableRow, StatCard } from 'shared'

ChartJS.register(CategoryScale, LinearScale, PointElement, LineElement, BarElement, Title, Tooltip, Legend, Filler)

const statsCards = generateStatsCards()
const rawLineData = generateLineChartData()
const lineChartData = {
  labels: rawLineData.labels,
  datasets: [{
    label: 'Daily Activity',
    data: rawLineData.values,
    borderColor: '#3b82f6',
    backgroundColor: 'rgba(59, 130, 246, 0.1)',
    fill: true,
    tension: 0.4,
  }]
}

const rawBarData = generateBarChartData()
const barChartData = {
  labels: rawBarData.labels,
  datasets: [{
    label: 'Monthly Revenue',
    data: rawBarData.values,
    backgroundColor: '#8b5cf6',
  }]
}
const tableData: TableRow[] = generateTableData(50)

const filterText = ref('')
const sortColumn = ref<keyof TableRow>('id')
const sortDirection = ref<'asc' | 'desc'>('asc')
const currentPage = ref(1)
const rowsPerPage = 10

function handleSort(column: keyof TableRow) {
  if (sortColumn.value === column) {
    sortDirection.value = sortDirection.value === 'asc' ? 'desc' : 'asc'
  } else {
    sortColumn.value = column
    sortDirection.value = 'asc'
  }
}

const filteredData = computed(() => {
  if (!filterText.value) return tableData
  const search = filterText.value.toLowerCase()
  return tableData.filter((row) => {
    return (
      row.name.toLowerCase().includes(search) ||
      row.status.toLowerCase().includes(search) ||
      String(row.value).toLowerCase().includes(search) ||
      row.date.toLowerCase().includes(search)
    )
  })
})

const sortedData = computed(() => {
  const data = [...filteredData.value]
  data.sort((a, b) => {
    const aVal = a[sortColumn.value]
    const bVal = b[sortColumn.value]
    if (aVal < bVal) return sortDirection.value === 'asc' ? -1 : 1
    if (aVal > bVal) return sortDirection.value === 'asc' ? 1 : -1
    return 0
  })
  return data
})

const totalPages = computed(() => Math.ceil(filteredData.value.length / rowsPerPage))

const paginatedData = computed(() => {
  const start = (currentPage.value - 1) * rowsPerPage
  return sortedData.value.slice(start, start + rowsPerPage)
})

const pageNumbers = computed(() => {
  const pages: number[] = []
  for (let i = 1; i <= totalPages.value; i++) {
    pages.push(i)
  }
  return pages
})

function goToPage(page: number) {
  if (page >= 1 && page <= totalPages.value) {
    currentPage.value = page
  }
}

watchEffect(() => {
  if (filterText.value !== undefined) {
    currentPage.value = 1
    ;(window as unknown as Record<string, boolean>).__filterApplied = true
  }
})

function getSortIndicator(column: keyof TableRow): string {
  if (sortColumn.value !== column) return ''
  return sortDirection.value === 'asc' ? ' ▲' : ' ▼'
}

const lineChartOptions = {
  responsive: true,
  maintainAspectRatio: false,
  animation: {
    duration: 1000,
    easing: 'easeInOutQuart' as const
  },
  plugins: {
    legend: { display: true, position: 'top' as const },
    title: { display: true, text: 'Performance Over Time' }
  },
  scales: {
    x: { display: true },
    y: { display: true, beginAtZero: true }
  }
}

const barChartOptions = {
  responsive: true,
  maintainAspectRatio: false,
  animation: {
    duration: 800,
    easing: 'easeInOutQuart' as const
  },
  plugins: {
    legend: { display: true, position: 'top' as const },
    title: { display: true, text: 'Monthly Overview' }
  },
  scales: {
    x: { display: true },
    y: { display: true, beginAtZero: true }
  }
}

const columns: { key: keyof TableRow; label: string }[] = [
  { key: 'id', label: 'ID' },
  { key: 'name', label: 'Name' },
  { key: 'status', label: 'Status' },
  { key: 'value', label: 'Value' },
  { key: 'date', label: 'Date' },
]
</script>

<template>
  <div class="p-6 space-y-6">
    <!-- Stats Cards -->
    <div class="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
      <div
        v-for="(card, index) in statsCards"
        :key="index"
        :data-test="`stat-card-${index}`"
        class="bg-white rounded-lg shadow p-6 flex flex-col gap-2"
      >
        <span class="text-sm font-medium text-gray-500">{{ card.label }}</span>
        <span class="text-2xl font-bold text-gray-900">{{ card.value.toLocaleString() }}</span>
        <span
          class="text-sm font-medium flex items-center gap-1"
          :class="card.trend >= 0 ? 'text-green-600' : 'text-red-600'"
        >
          <span>{{ card.trend >= 0 ? '↑' : '↓' }}</span>
          <span>{{ Math.abs(card.trend) }}%</span>
        </span>
      </div>
    </div>

    <!-- Charts -->
    <div class="grid grid-cols-1 lg:grid-cols-2 gap-6">
      <div class="bg-white rounded-lg shadow p-4 h-80">
        <Line :data="lineChartData" :options="lineChartOptions" />
      </div>
      <div class="bg-white rounded-lg shadow p-4 h-80">
        <Bar :data="barChartData" :options="barChartOptions" />
      </div>
    </div>

    <!-- Data Table -->
    <div class="bg-white rounded-lg shadow p-4 space-y-4">
      <div class="flex items-center gap-4">
        <input
          v-model="filterText"
          data-test="filter-input"
          type="text"
          placeholder="Search by name, status, value, date..."
          class="w-full max-w-md px-4 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent"
        />
      </div>

      <div class="overflow-x-auto">
        <table class="w-full text-sm text-left">
          <thead class="text-xs text-gray-700 uppercase bg-gray-50">
            <tr>
              <th
                v-for="col in columns"
                :key="col.key"
                :data-test="`sort-${col.key}`"
                class="px-4 py-3 cursor-pointer select-none hover:bg-gray-100 transition-colors"
                @click="handleSort(col.key)"
              >
                {{ col.label }}{{ getSortIndicator(col.key) }}
              </th>
            </tr>
          </thead>
          <tbody>
            <tr
              v-for="row in paginatedData"
              :key="row.id"
              :data-test="`table-row-${row.id}`"
              class="border-b hover:bg-gray-50 transition-colors"
            >
              <td class="px-4 py-3">{{ row.id }}</td>
              <td class="px-4 py-3 font-medium text-gray-900">{{ row.name }}</td>
              <td class="px-4 py-3">
                <span
                  class="px-2 py-1 text-xs font-medium rounded-full"
                  :class="{
                    'bg-green-100 text-green-800': row.status === 'active',
                    'bg-yellow-100 text-yellow-800': row.status === 'pending',
                    'bg-red-100 text-red-800': row.status === 'inactive'
                  }"
                >
                  {{ row.status }}
                </span>
              </td>
              <td class="px-4 py-3">{{ row.value }}</td>
              <td class="px-4 py-3">{{ row.date }}</td>
            </tr>
          </tbody>
        </table>
      </div>

      <!-- Pagination -->
      <div class="flex items-center justify-between pt-2">
        <span class="text-sm text-gray-600">
          Showing {{ (currentPage - 1) * rowsPerPage + 1 }} to
          {{ Math.min(currentPage * rowsPerPage, filteredData.length) }} of
          {{ filteredData.length }} entries
        </span>
        <div class="flex items-center gap-1">
          <button
            data-test="pagination-prev"
            :disabled="currentPage === 1"
            class="px-3 py-1 text-sm border rounded hover:bg-gray-100 disabled:opacity-50 disabled:cursor-not-allowed"
            @click="goToPage(currentPage - 1)"
          >
            Prev
          </button>
          <button
            v-for="page in pageNumbers"
            :key="page"
            :data-test="`page-${page}`"
            class="px-3 py-1 text-sm border rounded hover:bg-gray-100"
            :class="{ 'bg-blue-500 text-white hover:bg-blue-600': currentPage === page }"
            @click="goToPage(page)"
          >
            {{ page }}
          </button>
          <button
            data-test="pagination-next"
            :disabled="currentPage === totalPages"
            class="px-3 py-1 text-sm border rounded hover:bg-gray-100 disabled:opacity-50 disabled:cursor-not-allowed"
            @click="goToPage(currentPage + 1)"
          >
            Next
          </button>
        </div>
      </div>
    </div>
  </div>
</template>
