<script setup lang="ts">
import { ref, onMounted } from 'vue';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Avatar } from '@/components/ui/avatar';
import { Dialog, DialogTrigger, DialogClose } from '@/components/ui/dialog';
import DialogContent from '@/components/ui/dialog/DialogContent.vue';
import DialogTitle from '@/components/ui/dialog/DialogTitle.vue';
import DialogDescription from '@/components/ui/dialog/DialogDescription.vue';
import { Tabs, TabsList, TabsTrigger, TabsContent } from '@/components/ui/tabs';
import { Accordion, AccordionItem, AccordionTrigger, AccordionContent } from '@/components/ui/accordion';
import { Tooltip, TooltipTrigger, TooltipContent, TooltipProvider } from '@/components/ui/tooltip';
import { Progress } from '@/components/ui/progress';
import { Skeleton } from '@/components/ui/skeleton';
import Toaster from '@/components/ui/toast/Toaster.vue';

// Toast ref
const toasterRef = ref<InstanceType<typeof Toaster> | null>(null);

function showToast(type: 'success' | 'error' | 'warning' | 'info') {
  const messages: Record<typeof type, string> = {
    success: 'Operation completed successfully!',
    error: 'Something went wrong. Please try again.',
    warning: 'Please review before proceeding.',
    info: 'Here is some useful information.',
  };
  toasterRef.value?.addToast(type, messages[type]);
}

// Dialog state
const isDialogOpen = ref(false);

// Progress bar state
const progress = ref(0);

onMounted(() => {
  const interval = setInterval(() => {
    if (progress.value >= 75) {
      clearInterval(interval);
      return;
    }
    progress.value += 1;
  }, 20);
});

// Accordion items data
const accordionItems = [
  { value: 'item-0', title: 'What is Vue 3?', content: 'Vue 3 is a progressive JavaScript framework for building user interfaces. It features the Composition API, improved performance, and better TypeScript support.' },
  { value: 'item-1', title: 'What is Tailwind CSS?', content: 'Tailwind CSS is a utility-first CSS framework that provides low-level utility classes to build custom designs without writing custom CSS.' },
  { value: 'item-2', title: 'What is TypeScript?', content: 'TypeScript is a strongly typed programming language that builds on JavaScript, giving you better tooling at any scale.' },
  { value: 'item-3', title: 'What is Vite?', content: 'Vite is a next-generation frontend build tool that offers a faster and leaner development experience for modern web projects.' },
  { value: 'item-4', title: 'What is Composition API?', content: 'The Composition API is a set of APIs that allows you to author Vue components using imported functions instead of declaring options.' },
];
</script>

<template>
  <div class="min-h-screen bg-gray-50 p-8">
    <h1 class="text-3xl font-bold text-gray-900 mb-8">Components Showcase</h1>

    <div class="space-y-12 max-w-5xl mx-auto">
      <!-- Buttons Section -->
      <section>
        <h2 class="text-2xl font-semibold text-gray-800 mb-4">Buttons</h2>
        <div class="flex flex-wrap gap-3">
          <Button data-test="btn-primary" variant="default">Primary</Button>
          <Button data-test="btn-secondary" variant="secondary">Secondary</Button>
          <Button data-test="btn-outline" variant="outline">Outline</Button>
          <Button data-test="btn-ghost" variant="ghost">Ghost</Button>
          <Button data-test="btn-destructive" variant="destructive">Destructive</Button>
        </div>
      </section>

      <!-- Badges Section -->
      <section>
        <h2 class="text-2xl font-semibold text-gray-800 mb-4">Badges</h2>
        <div class="flex flex-wrap gap-3">
          <Badge data-test="badge-default" variant="default">Default</Badge>
          <Badge data-test="badge-secondary" variant="secondary">Secondary</Badge>
          <Badge data-test="badge-destructive" variant="destructive">Destructive</Badge>
          <Badge data-test="badge-outline" variant="outline">Outline</Badge>
        </div>
      </section>

      <!-- Avatar Section -->
      <section>
        <h2 class="text-2xl font-semibold text-gray-800 mb-4">Avatar</h2>
        <div class="flex items-center gap-4">
          <Avatar
            data-test="avatar-image"
            src="https://api.dicebear.com/7.x/avataaars/svg?seed=benchmark"
            alt="User avatar"
            fallback="BM"
          />
          <Avatar
            data-test="avatar-fallback"
            fallback="JD"
          />
        </div>
      </section>

      <!-- Modal/Dialog Section -->
      <section>
        <h2 class="text-2xl font-semibold text-gray-800 mb-4">Modal / Dialog</h2>
        <Dialog v-model:open="isDialogOpen">
          <DialogTrigger as-child>
            <Button data-test="modal-trigger" variant="outline">Open Dialog</Button>
          </DialogTrigger>
          <DialogContent data-test="modal-content">
            <DialogTitle>Dialog Title</DialogTitle>
            <DialogDescription>
              This is a dialog description. It provides additional context about the dialog content.
            </DialogDescription>
            <div class="flex justify-end gap-2 mt-4">
              <DialogClose as-child>
                <Button variant="outline">Cancel</Button>
              </DialogClose>
              <DialogClose as-child>
                <Button variant="default">Confirm</Button>
              </DialogClose>
            </div>
          </DialogContent>
        </Dialog>
      </section>

      <!-- Toast Section -->
      <section>
        <h2 class="text-2xl font-semibold text-gray-800 mb-4">Toast / Notifications</h2>
        <div class="flex flex-wrap gap-3">
          <Button data-test="toast-success" variant="default" @click="showToast('success')">Success Toast</Button>
          <Button data-test="toast-error" variant="destructive" @click="showToast('error')">Error Toast</Button>
          <Button data-test="toast-warning" variant="outline" @click="showToast('warning')">Warning Toast</Button>
          <Button data-test="toast-info" variant="secondary" @click="showToast('info')">Info Toast</Button>
        </div>
      </section>

      <!-- Tabs Section -->
      <section>
        <h2 class="text-2xl font-semibold text-gray-800 mb-4">Tabs</h2>
        <Tabs default-value="overview">
          <TabsList>
            <TabsTrigger data-test="tab-overview" value="overview">Overview</TabsTrigger>
            <TabsTrigger data-test="tab-details" value="details">Details</TabsTrigger>
            <TabsTrigger data-test="tab-settings" value="settings">Settings</TabsTrigger>
          </TabsList>
          <TabsContent value="overview">
            <div class="mt-4 rounded-lg border p-4">
              <h3 class="font-medium">Overview</h3>
              <p class="text-sm text-gray-600 mt-2">This is the overview tab content. It provides a high-level summary of the information.</p>
            </div>
          </TabsContent>
          <TabsContent value="details">
            <div class="mt-4 rounded-lg border p-4">
              <h3 class="font-medium">Details</h3>
              <p class="text-sm text-gray-600 mt-2">This is the details tab content. It provides in-depth information about the topic.</p>
            </div>
          </TabsContent>
          <TabsContent value="settings">
            <div class="mt-4 rounded-lg border p-4">
              <h3 class="font-medium">Settings</h3>
              <p class="text-sm text-gray-600 mt-2">This is the settings tab content. Configure your preferences here.</p>
            </div>
          </TabsContent>
        </Tabs>
      </section>

      <!-- Accordion Section -->
      <section>
        <h2 class="text-2xl font-semibold text-gray-800 mb-4">Accordion</h2>
        <Accordion type="single" collapsible>
          <AccordionItem
            v-for="(item, index) in accordionItems"
            :key="item.value"
            :value="item.value"
            :data-test="`accordion-item-${index}`"
          >
            <AccordionTrigger>{{ item.title }}</AccordionTrigger>
            <AccordionContent>{{ item.content }}</AccordionContent>
          </AccordionItem>
        </Accordion>
      </section>

      <!-- Tooltip Section -->
      <section>
        <h2 class="text-2xl font-semibold text-gray-800 mb-4">Tooltip</h2>
        <TooltipProvider>
          <Tooltip>
            <TooltipTrigger>
              <Button data-test="tooltip-trigger" variant="outline">Hover me</Button>
            </TooltipTrigger>
            <TooltipContent>
              <p>This is a tooltip with helpful information</p>
            </TooltipContent>
          </Tooltip>
        </TooltipProvider>
      </section>

      <!-- Progress Section -->
      <section>
        <h2 class="text-2xl font-semibold text-gray-800 mb-4">Progress</h2>
        <div class="max-w-md space-y-2">
          <Progress data-test="progress-bar" :model-value="progress" />
          <p class="text-sm text-gray-600">{{ progress }}% complete</p>
        </div>
      </section>

      <!-- Skeleton Section -->
      <section>
        <h2 class="text-2xl font-semibold text-gray-800 mb-4">Skeleton</h2>
        <div data-test="skeleton-card" class="flex items-center space-x-4">
          <Skeleton class="h-12 w-12 rounded-full" />
          <div class="space-y-2">
            <Skeleton class="h-4 w-[250px]" />
            <Skeleton class="h-4 w-[200px]" />
          </div>
        </div>
      </section>
    </div>

    <Toaster ref="toasterRef" />
  </div>
</template>
