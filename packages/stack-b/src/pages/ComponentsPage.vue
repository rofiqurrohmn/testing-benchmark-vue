<script setup lang="ts">
import { ref, onMounted } from 'vue'
import { useQuasar } from 'quasar'

const $q = useQuasar()

// Dialog state
const dialogOpen = ref(false)

// Tabs state
const activeTab = ref('overview')

// Accordion mode
const singleOpenMode = ref(true)

// Progress bar
const progress = ref(0)

// Accordion items
const accordionItems = [
  { label: 'Section 1', content: 'Content for section 1. This is the first accordion panel with some descriptive text.' },
  { label: 'Section 2', content: 'Content for section 2. This panel contains different information.' },
  { label: 'Section 3', content: 'Content for section 3. Another panel with its own unique content.' },
  { label: 'Section 4', content: 'Content for section 4. More details can be found here.' },
  { label: 'Section 5', content: 'Content for section 5. The final panel in this accordion group.' },
]

// Toast notifications
function showNotify(type: 'positive' | 'negative' | 'warning' | 'info') {
  const messages: Record<string, string> = {
    positive: 'Success! Operation completed.',
    negative: 'Error! Something went wrong.',
    warning: 'Warning! Please review this.',
    info: 'Info: Here is some information.',
  }

  $q.notify({
    type,
    message: messages[type],
    position: 'top-right',
    timeout: 3000,
  })
}

onMounted(() => {
  // Animate progress bar
  setTimeout(() => {
    progress.value = 0.75
  }, 100)
})
</script>

<template>
  <q-page padding>
    <!-- Buttons Section -->
    <div class="q-mb-lg">
      <div class="text-h6 q-mb-md">Buttons</div>
      <div class="row q-gutter-sm">
        <q-btn color="primary" label="Primary" data-test="btn-primary" />
        <q-btn color="secondary" label="Secondary" data-test="btn-secondary" />
        <q-btn outline color="primary" label="Outline" data-test="btn-outline" />
        <q-btn flat label="Ghost" data-test="btn-ghost" />
        <q-btn color="negative" label="Destructive" data-test="btn-destructive" />
      </div>
    </div>

    <!-- Badges Section -->
    <div class="q-mb-lg">
      <div class="text-h6 q-mb-md">Badges</div>
      <div class="row q-gutter-sm items-center">
        <q-badge data-test="badge-default" label="Default" />
        <q-badge color="positive" data-test="badge-success" label="Success" />
        <q-badge color="warning" data-test="badge-warning" label="Warning" />
        <q-badge color="negative" data-test="badge-error" label="Error" />
        <q-badge color="info" data-test="badge-info" label="Info" />
      </div>
    </div>

    <!-- Avatar Section -->
    <div class="q-mb-lg">
      <div class="text-h6 q-mb-md">Avatar</div>
      <div class="row q-gutter-sm items-center">
        <q-avatar data-test="avatar-image">
          <img src="https://cdn.quasar.dev/img/avatar.png" alt="Avatar" />
        </q-avatar>
        <q-avatar
          color="primary"
          text-color="white"
          data-test="avatar-fallback"
        >
          AB
        </q-avatar>
      </div>
    </div>

    <!-- Modal / Dialog Section -->
    <div class="q-mb-lg">
      <div class="text-h6 q-mb-md">Dialog</div>
      <q-btn
        color="primary"
        label="Open Dialog"
        data-test="btn-open-modal"
        @click="dialogOpen = true"
      />
      <q-dialog v-model="dialogOpen" data-test="modal-dialog">
        <q-card style="min-width: 350px">
          <q-card-section>
            <div class="text-h6">Dialog Title</div>
          </q-card-section>
          <q-card-section>
            This is the dialog content. You can place any information here.
          </q-card-section>
          <q-card-actions align="right">
            <q-btn
              flat
              label="Close"
              color="primary"
              data-test="btn-close-modal"
              @click="dialogOpen = false"
            />
          </q-card-actions>
        </q-card>
      </q-dialog>
    </div>

    <!-- Toast / Notification Section -->
    <div class="q-mb-lg">
      <div class="text-h6 q-mb-md">Notifications</div>
      <div class="row q-gutter-sm">
        <q-btn
          color="positive"
          label="Success"
          data-test="btn-toast-success"
          @click="showNotify('positive')"
        />
        <q-btn
          color="negative"
          label="Error"
          data-test="btn-toast-error"
          @click="showNotify('negative')"
        />
        <q-btn
          color="warning"
          label="Warning"
          data-test="btn-toast-warning"
          @click="showNotify('warning')"
        />
        <q-btn
          color="info"
          label="Info"
          data-test="btn-toast-info"
          @click="showNotify('info')"
        />
      </div>
    </div>

    <!-- Tabs Section -->
    <div class="q-mb-lg">
      <div class="text-h6 q-mb-md">Tabs</div>
      <q-tabs v-model="activeTab" align="left" class="text-primary">
        <q-tab name="overview" label="Overview" data-test="tab-overview" />
        <q-tab name="details" label="Details" data-test="tab-details" />
        <q-tab name="settings" label="Settings" data-test="tab-settings" />
      </q-tabs>
      <q-tab-panels v-model="activeTab" animated data-test="tab-content">
        <q-tab-panel name="overview">
          <div>This is the overview panel content.</div>
        </q-tab-panel>
        <q-tab-panel name="details">
          <div>This is the details panel content.</div>
        </q-tab-panel>
        <q-tab-panel name="settings">
          <div>This is the settings panel content.</div>
        </q-tab-panel>
      </q-tab-panels>
    </div>

    <!-- Accordion Section -->
    <div class="q-mb-lg">
      <div class="text-h6 q-mb-md">Accordion</div>
      <q-toggle
        v-model="singleOpenMode"
        label="Single open mode"
        data-test="accordion-mode-toggle"
        class="q-mb-sm"
      />
      <q-list bordered>
        <q-expansion-item
          v-for="(item, index) in accordionItems"
          :key="index"
          :label="item.label"
          :group="singleOpenMode ? 'accordion' : undefined"
          :data-test="`accordion-item-${index}`"
        >
          <q-card>
            <q-card-section>
              {{ item.content }}
            </q-card-section>
          </q-card>
        </q-expansion-item>
      </q-list>
    </div>

    <!-- Tooltip Section -->
    <div class="q-mb-lg">
      <div class="text-h6 q-mb-md">Tooltip</div>
      <q-btn color="primary" label="Hover me" data-test="tooltip-trigger">
        <q-tooltip>This is a tooltip message</q-tooltip>
      </q-btn>
    </div>

    <!-- Progress Bar Section -->
    <div class="q-mb-lg">
      <div class="text-h6 q-mb-md">Progress Bar</div>
      <div class="row items-center q-gutter-sm">
        <div class="col">
          <q-linear-progress
            :value="progress"
            color="primary"
            data-test="progress-bar"
            style="height: 20px"
            stripe
            animated
          />
        </div>
        <div class="col-auto">
          {{ Math.round(progress * 100) }}%
        </div>
      </div>
    </div>

    <!-- Skeleton Loader Section -->
    <div class="q-mb-lg">
      <div class="text-h6 q-mb-md">Skeleton Loader</div>
      <div class="row q-gutter-md">
        <div class="col-12 col-md-4" data-test="skeleton-card">
          <q-card>
            <q-skeleton type="rect" height="150px" />
            <q-card-section>
              <q-skeleton type="text" />
              <q-skeleton type="text" width="60%" />
            </q-card-section>
          </q-card>
        </div>
        <div class="col-12 col-md-4" data-test="skeleton-text">
          <q-skeleton type="text" width="100%" class="q-mb-sm" />
          <q-skeleton type="text" width="80%" class="q-mb-sm" />
          <q-skeleton type="text" width="60%" />
        </div>
      </div>
    </div>
  </q-page>
</template>
