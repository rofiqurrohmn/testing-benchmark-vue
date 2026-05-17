import { createRouter, createWebHistory } from 'vue-router';

const router = createRouter({
  history: createWebHistory(),
  routes: [
    {
      path: '/',
      redirect: '/dashboard',
    },
    {
      path: '/dashboard',
      name: 'dashboard',
      component: () => import('@/pages/DashboardPage.vue'),
    },
    {
      path: '/forms',
      name: 'forms',
      component: () => import('@/pages/FormsPage.vue'),
    },
    {
      path: '/components',
      name: 'components',
      component: () => import('@/pages/ComponentsPage.vue'),
    },
    {
      path: '/data',
      name: 'data',
      component: () => import('@/pages/DataPage.vue'),
    },
    {
      path: '/map',
      name: 'map',
      component: () => import('@/pages/MapPage.vue'),
    },
  ],
});

export default router;
