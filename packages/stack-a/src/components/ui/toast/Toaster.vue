<script setup lang="ts">
import { ref, reactive } from 'vue';
import { cn } from '@/lib/utils';

export interface ToastItem {
  id: number;
  type: 'success' | 'error' | 'warning' | 'info';
  message: string;
}

const toasts = reactive<ToastItem[]>([]);
let toastId = 0;

function addToast(type: ToastItem['type'], message: string, duration = 3000) {
  const id = ++toastId;
  toasts.push({ id, type, message });
  setTimeout(() => {
    const index = toasts.findIndex((t) => t.id === id);
    if (index !== -1) toasts.splice(index, 1);
  }, duration);
}

function removeToast(id: number) {
  const index = toasts.findIndex((t) => t.id === id);
  if (index !== -1) toasts.splice(index, 1);
}

defineExpose({ addToast, removeToast, toasts });

const typeStyles: Record<ToastItem['type'], string> = {
  success: 'border-green-200 bg-green-50 text-green-900',
  error: 'border-red-200 bg-red-50 text-red-900',
  warning: 'border-yellow-200 bg-yellow-50 text-yellow-900',
  info: 'border-blue-200 bg-blue-50 text-blue-900',
};
</script>

<template>
  <div class="fixed bottom-4 right-4 z-50 flex flex-col gap-2 w-80">
    <TransitionGroup name="toast">
      <div
        v-for="toast in toasts"
        :key="toast.id"
        :data-test="`toast-${toast.type}`"
        :class="cn('flex items-center justify-between rounded-lg border p-4 shadow-lg', typeStyles[toast.type])"
      >
        <span class="text-sm font-medium">{{ toast.message }}</span>
        <button
          class="ml-2 shrink-0 rounded-md p-1 hover:bg-black/5"
          @click="removeToast(toast.id)"
        >
          <svg class="h-4 w-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M6 18L18 6M6 6l12 12" />
          </svg>
        </button>
      </div>
    </TransitionGroup>
  </div>
</template>

<style scoped>
.toast-enter-active,
.toast-leave-active {
  transition: all 0.3s ease;
}
.toast-enter-from {
  opacity: 0;
  transform: translateX(100%);
}
.toast-leave-to {
  opacity: 0;
  transform: translateX(100%);
}
</style>
