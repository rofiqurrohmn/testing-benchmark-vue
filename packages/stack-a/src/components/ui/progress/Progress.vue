<script setup lang="ts">
import { ProgressRoot, ProgressIndicator, type ProgressRootProps } from 'reka-ui';
import { cn } from '@/lib/utils';
import { type HTMLAttributes, computed } from 'vue';

const props = withDefaults(
  defineProps<ProgressRootProps & {
    class?: HTMLAttributes['class'];
  }>(),
  {
    modelValue: 0,
  }
);
</script>

<template>
  <ProgressRoot
    :model-value="props.modelValue"
    :class="cn('relative h-2 w-full overflow-hidden rounded-full bg-primary/20', props.class)"
  >
    <ProgressIndicator
      class="h-full w-full flex-1 bg-primary transition-all"
      :style="{ transform: `translateX(-${100 - (props.modelValue ?? 0)}%)` }"
    />
  </ProgressRoot>
</template>
