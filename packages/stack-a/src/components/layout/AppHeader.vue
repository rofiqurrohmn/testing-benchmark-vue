<template>
  <header class="flex h-14 items-center justify-between border-b border-gray-200 bg-white px-6">
    <button
      class="rounded p-1 hover:bg-gray-100 lg:hidden"
      @click="$emit('toggleSidebar')"
    >
      <svg class="h-5 w-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
        <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M4 6h16M4 12h16M4 18h16" />
      </svg>
    </button>

    <div class="flex-1" />

    <div class="flex items-center gap-4">
      <!-- Notification badge -->
      <button class="relative rounded-full p-2 hover:bg-gray-100">
        <svg class="h-5 w-5 text-gray-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
          <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M15 17h5l-1.405-1.405A2.032 2.032 0 0118 14.158V11a6.002 6.002 0 00-4-5.659V5a2 2 0 10-4 0v.341C7.67 6.165 6 8.388 6 11v3.159c0 .538-.214 1.055-.595 1.436L4 17h5m6 0v1a3 3 0 11-6 0v-1m6 0H9" />
        </svg>
        <span
          v-if="auth.notifications > 0"
          class="absolute -right-0.5 -top-0.5 flex h-4 w-4 items-center justify-center rounded-full bg-red-500 text-[10px] font-bold text-white"
        >
          {{ auth.notifications }}
        </span>
      </button>

      <!-- User avatar -->
      <div class="flex items-center gap-2">
        <img
          :src="auth.user.avatar"
          :alt="auth.user.name"
          class="h-8 w-8 rounded-full"
        />
        <span class="hidden text-sm font-medium text-gray-700 sm:block">{{ auth.user.name }}</span>
      </div>
    </div>
  </header>
</template>

<script setup lang="ts">
import { useAuthStore } from '@/stores/auth';

defineEmits<{ toggleSidebar: [] }>();

const auth = useAuthStore();
</script>
