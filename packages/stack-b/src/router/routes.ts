import type { RouteRecordRaw } from 'vue-router';

const routes: RouteRecordRaw[] = [
  {
    path: '/',
    component: () => import('@/layouts/MainLayout.vue'),
    children: [
      { path: '', redirect: '/dashboard' },
      {
        path: 'dashboard',
        name: 'dashboard',
        component: () => import('@/pages/DashboardPage.vue'),
      },
      {
        path: 'forms',
        name: 'forms',
        component: () => import('@/pages/FormsPage.vue'),
      },
      {
        path: 'components',
        name: 'components',
        component: () => import('@/pages/ComponentsPage.vue'),
      },
      {
        path: 'data',
        name: 'data',
        component: () => import('@/pages/DataPage.vue'),
      },
      {
        path: 'map',
        name: 'map',
        component: () => import('@/pages/MapPage.vue'),
      },
    ],
  },
];

export default routes;
