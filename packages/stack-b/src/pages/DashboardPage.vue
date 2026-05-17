<template>
  <q-page padding>
    <!-- Stats Cards -->
    <div class="row q-col-gutter-md q-mb-lg">
      <div
        v-for="(card, index) in statsCards"
        :key="index"
        class="col-12 col-sm-6 col-md-3"
      >
        <q-card :data-test="`stat-card-${index}`" flat bordered>
          <q-card-section>
            <div class="text-caption text-grey-7">{{ card.title }}</div>
            <div class="text-h4 q-my-sm">{{ formatValue(card.value) }}</div>
            <div class="row items-center no-wrap">
              <q-icon
                :name="card.change >= 0 ? 'arrow_upward' : 'arrow_downward'"
                :color="card.change >= 0 ? 'positive' : 'negative'"
                size="xs"
              />
              <span
                :class="card.change >= 0 ? 'text-positive' : 'text-negative'"
                class="text-body2 q-ml-xs"
              >
                {{ Math.abs(card.change).toFixed(1) }}%
              </span>
            </div>
          </q-card-section>
        </q-card>
      </div>
    </div>

    <!-- Charts -->
    <div class="row q-col-gutter-md q-mb-lg">
      <div class="col-12 col-md-8">
        <q-card flat bordered>
          <q-card-section>
            <div class="text-h6 q-mb-md">Revenue Over Time</div>
            <Line :data="lineChartData" :options="lineChartOptions" />
          </q-card-section>
        </q-card>
      </div>
      <div class="col-12 col-md-4">
        <q-card flat bordered>
          <q-card-section>
            <div class="text-h6 q-mb-md">Monthly Sales</div>
            <Bar :data="barChartData" :options="barChartOptions" />
          </q-card-section>
        </q-card>
      </div>
    </div>

    <!-- Data Table -->
    <q-card flat bordered>
      <q-card-section>
        <div class="row items-center q-mb-md">
          <div class="text-h6">Records</div>
          <q-space />
          <q-input
            v-model="filter"
            data-test="filter-input"
            dense
            outlined
            placeholder="Search..."
            class="q-ml-md"
            style="min-width: 250px"
          >
            <template #prepend>
              <q-icon name="search" />
            </template>
            <template #append>
              <q-icon
                v-if="filter"
                name="close"
                class="cursor-pointer"
                @click="filter = ''"
              />
            </template>
          </q-input>
        </div>

        <q-table
          data-test="data-table"
          :rows="tableData"
          :columns="columns"
          :filter="filter"
          :pagination="pagination"
          row-key="id"
          flat
        >
          <template #body="props">
            <q-tr :props="props" :data-test="`table-row-${props.row.id}`">
              <q-td key="id" :props="props">{{ props.row.id }}</q-td>
              <q-td key="name" :props="props">{{ props.row.name }}</q-td>
              <q-td key="status" :props="props">
                <q-badge
                  :color="getStatusColor(props.row.status)"
                  :label="props.row.status"
                />
              </q-td>
              <q-td key="value" :props="props">
                ${{ props.row.value.toLocaleString() }}
              </q-td>
              <q-td key="date" :props="props">{{ props.row.date }}</q-td>
              <q-td key="action" :props="props">
                <q-btn flat dense color="primary" label="View" size="sm" />
              </q-td>
            </q-tr>
          </template>
        </q-table>
      </q-card-section>
    </q-card>
  </q-page>
</template>

<script setup lang="ts">
import { ref, watchEffect } from 'vue'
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
import {
  generateTableData,
  generateLineChartData,
  generateBarChartData,
  generateStatsCards
} from 'shared'
import type { TableRow, StatCard } from 'shared'

ChartJS.register(
  CategoryScale,
  LinearScale,
  PointElement,
  LineElement,
  BarElement,
  Title,
  Tooltip,
  Legend,
  Filler
)

const statsCards: StatCard[] = generateStatsCards()
const tableData: TableRow[] = generateTableData(50)
const lineData = generateLineChartData(100)
const barData = generateBarChartData(12)

const filter = ref('')
const pagination = ref({
  rowsPerPage: 10
})

const columns = [
  { name: 'id', label: 'ID', field: 'id', sortable: true, align: 'left' as const },
  { name: 'name', label: 'Name', field: 'name', sortable: true, align: 'left' as const },
  { name: 'status', label: 'Status', field: 'status', sortable: true, align: 'left' as const },
  { name: 'value', label: 'Value', field: 'value', sortable: true, align: 'left' as const },
  { name: 'date', label: 'Date', field: 'date', sortable: true, align: 'left' as const },
  { name: 'action', label: 'Action', field: 'action', sortable: false, align: 'center' as const }
]

const lineChartData = {
  labels: lineData.labels,
  datasets: [
    {
      label: 'Revenue',
      data: lineData.values,
      borderColor: '#1976d2',
      backgroundColor: 'rgba(25, 118, 210, 0.1)',
      fill: true,
      tension: 0.4,
      pointRadius: 0,
      pointHoverRadius: 4
    }
  ]
}

const lineChartOptions = {
  responsive: true,
  maintainAspectRatio: true,
  animation: {
    duration: 1000,
    easing: 'easeInOutQuart' as const
  },
  plugins: {
    legend: { display: false },
    tooltip: { mode: 'index' as const, intersect: false }
  },
  scales: {
    x: { display: true, grid: { display: false } },
    y: { display: true, beginAtZero: false }
  }
}

const barChartData = {
  labels: barData.labels,
  datasets: [
    {
      label: 'Sales',
      data: barData.values,
      backgroundColor: '#26a69a',
      borderRadius: 4
    }
  ]
}

const barChartOptions = {
  responsive: true,
  maintainAspectRatio: true,
  animation: {
    duration: 800,
    easing: 'easeInOutQuart' as const
  },
  plugins: {
    legend: { display: false }
  },
  scales: {
    x: { display: true, grid: { display: false } },
    y: { display: true, beginAtZero: true }
  }
}

function formatValue(value: number): string {
  if (value >= 1000000) {
    return `${(value / 1000000).toFixed(1)}M`
  }
  if (value >= 1000) {
    return `${(value / 1000).toFixed(1)}K`
  }
  return value.toString()
}

function getStatusColor(status: string): string {
  switch (status.toLowerCase()) {
    case 'active':
      return 'positive'
    case 'inactive':
      return 'grey'
    case 'pending':
      return 'warning'
    case 'error':
      return 'negative'
    default:
      return 'info'
  }
}

watchEffect(() => {
  if (filter.value) {
    (window as Record<string, unknown>).__filterApplied = true
  }
})
</script>
