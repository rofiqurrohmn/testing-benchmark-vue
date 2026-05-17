<script setup lang="ts">
import { ref } from 'vue';
import { useAuthStore } from '@/stores/auth';

const authStore = useAuthStore();
const leftDrawerOpen = ref(true);

function toggleLeftDrawer() {
  leftDrawerOpen.value = !leftDrawerOpen.value;
}

const navItems = [
  { label: 'Dashboard', icon: 'dashboard', to: '/dashboard', testId: 'nav-dashboard' },
  { label: 'Forms', icon: 'edit_note', to: '/forms', testId: 'nav-forms' },
  { label: 'Components', icon: 'widgets', to: '/components', testId: 'nav-components' },
  { label: 'Data', icon: 'table_chart', to: '/data', testId: 'nav-data' },
  { label: 'Map', icon: 'map', to: '/map', testId: 'nav-map' },
];
</script>

<template>
  <q-layout view="lHh Lpr lFf">
    <q-header elevated>
      <q-toolbar>
        <q-btn
          flat
          dense
          round
          icon="menu"
          aria-label="Toggle sidebar"
          data-test="btn-toggle-sidebar"
          @click="toggleLeftDrawer"
        />
        <q-toolbar-title>Stack B Benchmark</q-toolbar-title>
        <q-btn flat round dense>
          <q-badge color="red" floating>{{ authStore.notifications }}</q-badge>
          <q-icon name="notifications" />
        </q-btn>
        <q-avatar size="32px">
          <img :src="authStore.user.avatar" :alt="authStore.user.name" />
        </q-avatar>
      </q-toolbar>
    </q-header>

    <q-drawer v-model="leftDrawerOpen" show-if-above bordered>
      <q-list>
        <q-item
          v-for="item in navItems"
          :key="item.to"
          :to="item.to"
          clickable
          v-ripple
          :data-test="item.testId"
        >
          <q-item-section avatar>
            <q-icon :name="item.icon" />
          </q-item-section>
          <q-item-section>{{ item.label }}</q-item-section>
        </q-item>
      </q-list>
    </q-drawer>

    <q-page-container>
      <router-view />
    </q-page-container>
  </q-layout>
</template>
